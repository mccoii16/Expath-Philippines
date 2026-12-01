import express from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { validateConsultationInput } from './src/lib/formValidation';
import { getRouteSeoMetadata, PUBLIC_SITEMAP_PATHS } from './src/lib/seo';
import {
  autoSyncInquiryToGoogleSheet,
  getServerAutoSyncStatus,
} from './src/lib/googleSheetsServerSync';
import { sanitizeVisaFinderInquiryMetadata } from './src/lib/visaFinderInquiry';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function injectRouteSeo(html: string, pathname: string, origin: string): string {
  const seo = getRouteSeoMetadata(pathname, origin);
  const canonicalUrl = `${origin}${seo.canonicalPath}`;
  const titleEscaped = escapeHtmlAttr(seo.title);
  const descEscaped = escapeHtmlAttr(seo.description);

  let output = html
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${titleEscaped}</title>`)
    .replace(
      /<meta\s+name="description"[\s\S]*?\/>/,
      `<meta name="description" content="${descEscaped}" />`
    )
    .replace(
      /<meta\s+property="og:title"[\s\S]*?\/>/,
      `<meta property="og:title" content="${titleEscaped}" />`
    )
    .replace(
      /<meta\s+property="og:description"[\s\S]*?\/>/,
      `<meta property="og:description" content="${descEscaped}" />`
    )
    .replace(
      /<meta\s+property="og:type"[\s\S]*?\/>/,
      `<meta property="og:type" content="${seo.ogType}" />`
    )
    .replace(
      /<meta\s+name="twitter:title"[\s\S]*?\/>/,
      `<meta name="twitter:title" content="${titleEscaped}" />`
    )
    .replace(
      /<meta\s+name="twitter:description"[\s\S]*?\/>/,
      `<meta name="twitter:description" content="${descEscaped}" />`
    );

  const extraHead = [
    seo.robots
      ? `<meta name="robots" content="${escapeHtmlAttr(seo.robots)}" />`
      : `<meta name="robots" content="index, follow" />`,
    `<link rel="canonical" href="${escapeHtmlAttr(canonicalUrl)}" />`,
    `<meta property="og:url" content="${escapeHtmlAttr(canonicalUrl)}" />`,
    ...seo.jsonLd.map(
      (schema) =>
        `<script type="application/ld+json" data-expath-ld="true">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>`
    ),
  ].join('\n    ');

  output = output.replace('<!--SEO_HEAD-->', extraHead);
  return output;
}

const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 8;
const rateBuckets = new Map<string, number[]>();
const recentSubmissionHashes = new Map<string, { referenceId: string; ts: number }>();

function checkRateLimit(clientIp: string): boolean {
  const now = Date.now();
  const timestamps = (rateBuckets.get(clientIp) ?? []).filter(
    (ts) => now - ts < RATE_WINDOW_MS
  );
  if (timestamps.length >= RATE_MAX_REQUESTS) {
    rateBuckets.set(clientIp, timestamps);
    return false;
  }
  timestamps.push(now);
  rateBuckets.set(clientIp, timestamps);
  return true;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '100kb' }));

  app.get('/robots.txt', (req, res) => {
    const origin =
      process.env.APP_URL?.replace(/\/$/, '') ||
      `${req.protocol}://${req.get('host')}`;
    res
      .type('text/plain')
      .send(
        `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /admin/\n\nSitemap: ${origin}/sitemap.xml\n`
      );
  });

  app.get('/sitemap.xml', (req, res) => {
    const origin =
      process.env.APP_URL?.replace(/\/$/, '') ||
      `${req.protocol}://${req.get('host')}`;
    const urls = PUBLIC_SITEMAP_PATHS.filter((p) => !p.startsWith('/admin'))
      .map(
        (p) =>
          `  <url>\n    <loc>${escapeHtmlAttr(`${origin}${p}`)}</loc>\n    <changefreq>weekly</changefreq>\n  </url>`
      )
      .join('\n');
    res
      .type('application/xml')
      .send(
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`
      );
  });

  // Consultation validation, anti-spam, rate limiting, and optional webhook forwarding
  app.post('/api/consultations', async (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;

    // Honeypot spam trap
    if (typeof body.companyWebsite === 'string' && body.companyWebsite.trim().length > 0) {
      res.status(400).json({
        ok: false,
        message: 'Unable to process this submission.',
      });
      return;
    }

    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({
        ok: false,
        message:
          'Too many consultation requests from this network in a short time. Please wait a few minutes or email inquiry@expathph.com directly.',
      });
      return;
    }

    const result = validateConsultationInput(body);

    if (!result.valid) {
      res.status(400).json({
        ok: false,
        message: 'Please correct the highlighted fields before submitting.',
        errors: result.errors,
      });
      return;
    }

    // Duplicate submission protection within 2-minute window
    const fingerprint = crypto
      .createHash('sha256')
      .update(
        `${result.sanitized.email.toLowerCase()}|${result.sanitized.service}|${result.sanitized.message}`
      )
      .digest('hex');
    const now = Date.now();
    const prev = recentSubmissionHashes.get(fingerprint);
    if (prev && now - prev.ts < 120_000) {
      res.status(200).json({
        ok: true,
        duplicate: true,
        referenceId: prev.referenceId,
        receivedAt: new Date(prev.ts).toISOString(),
        forwarded: false,
        message:
          'We already received this consultation request moments ago. Our Cebu team will follow up shortly.',
      });
      return;
    }

    const referenceId = `EXP-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const receivedAt = new Date().toISOString();
    recentSubmissionHashes.set(fingerprint, { referenceId, ts: now });

    const leadSource =
      typeof body.leadSource === 'string'
        ? body.leadSource.trim().slice(0, 100)
        : 'Direct Website';
    const submissionPage =
      typeof body.submissionPage === 'string'
        ? body.submissionPage.trim().slice(0, 200)
        : '/contact';
    const visaFinder = sanitizeVisaFinderInquiryMetadata(body.visaFinder);

    // Automatic 24/7 server-side Google Sheets append (non-blocking; Firestore remains primary record)
    const sheetSync = await autoSyncInquiryToGoogleSheet({
      referenceId,
      receivedAt,
      ...result.sanitized,
      leadSource,
      submissionPage,
    });

    // Optional server-side notification webhook (non-blocking so webhook failures never break Firestore logging)
    const webhookUrl = process.env.CONSULTATION_WEBHOOK_URL?.trim();
    let forwarded = false;
    if (webhookUrl) {
      try {
        const upstream = await fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            referenceId,
            receivedAt,
            source: 'expathph-web',
            leadSource,
            submissionPage,
            ...result.sanitized,
            ...(visaFinder ? { visaFinder } : {}),
          }),
        });
        forwarded = upstream.ok;
      } catch {
        forwarded = false;
      }
    }

    res.status(201).json({
      ok: true,
      duplicate: false,
      referenceId,
      receivedAt,
      forwarded,
      sheetAutoSynced: sheetSync.synced,
      message:
        'Your consultation request has been securely logged with Expath Philippines. Our Cebu team will review your inquiry and follow up promptly.',
    });
  });

  app.get('/api/integrations/sheets-status', (_req, res) => {
    const status = getServerAutoSyncStatus();
    res.json({
      ok: true,
      serverAutoSyncConfigured: status.configured,
      method: status.method,
    });
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'expath-philippines' });
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });

    app.use(vite.middlewares);

    app.use('*', async (req, res, next) => {
      try {
        const url = req.originalUrl;
        const pathname = url.split('?')[0];
        const origin =
          process.env.APP_URL?.replace(/\/$/, '') ||
          `${req.protocol}://${req.get('host')}`;
        const rawHtml = fs.readFileSync(
          path.resolve(__dirname, 'index.html'),
          'utf-8'
        );
        const transformed = await vite.transformIndexHtml(url, rawHtml);
        const htmlWithSeo = injectRouteSeo(transformed, pathname, origin);
        if (pathname === '/admin' || pathname.startsWith('/admin/')) {
          res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
        }
        res.status(200).set({ 'Content-Type': 'text/html' }).end(htmlWithSeo);
      } catch (err) {
        vite.ssrFixStacktrace(err as Error);
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir, { index: false }));

    app.use('*', (req, res) => {
      const pathname = req.originalUrl.split('?')[0];
      const origin =
        process.env.APP_URL?.replace(/\/$/, '') ||
        `${req.protocol}://${req.get('host')}`;
      const rawHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf-8');
      const htmlWithSeo = injectRouteSeo(rawHtml, pathname, origin);
      if (pathname === '/admin' || pathname.startsWith('/admin/')) {
        res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
      }
      res.status(200).set({ 'Content-Type': 'text/html' }).end(htmlWithSeo);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Expath Philippines server listening on http://localhost:${PORT}`);
  });
}

startServer();
