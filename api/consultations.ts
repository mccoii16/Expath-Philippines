import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { validateConsultationInput } from '../src/lib/formValidation.js';
import { autoSyncInquiryToGoogleSheet } from '../src/lib/googleSheetsServerSync.js';
import { sanitizeVisaFinderInquiryMetadata } from '../src/lib/visaFinderInquiry.js';

interface VercelRequest extends IncomingMessage {
  body?: Record<string, unknown> | string;
}

interface VercelResponse extends ServerResponse {
  status: (code: number) => VercelResponse;
  json: (payload: unknown) => void;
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

function parseRequestBody(raw: unknown): Record<string, unknown> {
  if (!raw) return {};
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
    } catch {
      return {};
    }
  }
  return typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    if (req.method !== 'POST') {
      res.status(405).json({ ok: false, message: 'Method not allowed.' });
      return;
    }

    const body = parseRequestBody(req.body);

    if (typeof body.companyWebsite === 'string' && body.companyWebsite.trim().length > 0) {
      res.status(400).json({ ok: false, message: 'Unable to process this submission.' });
      return;
    }

  const forwardedFor = req.headers['x-forwarded-for'];
  const clientIp =
    (Array.isArray(forwardedFor) ? forwardedFor[0] : forwardedFor?.split(',')[0]?.trim()) ||
    req.socket?.remoteAddress ||
    'unknown';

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
      sheetAutoSynced: false,
      message:
        'We already received this consultation request moments ago. Our Cebu team will follow up shortly.',
    });
    return;
  }

  const referenceId = `EXP-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  const receivedAt = new Date().toISOString();
  recentSubmissionHashes.set(fingerprint, { referenceId, ts: now });

  const leadSource =
    typeof body.leadSource === 'string' ? body.leadSource.trim().slice(0, 100) : 'Direct Website';
  const submissionPage =
    typeof body.submissionPage === 'string' ? body.submissionPage.trim().slice(0, 200) : '/contact';
  const visaFinder = sanitizeVisaFinderInquiryMetadata(body.visaFinder);

  const sheetSync = await autoSyncInquiryToGoogleSheet({
    referenceId,
    receivedAt,
    ...result.sanitized,
    leadSource,
    submissionPage,
  });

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
  } catch {
    res.status(500).json({
      ok: false,
      message:
        'Unable to process your consultation request right now. Please retry or email inquiry@expathph.com directly.',
    });
  }
}
