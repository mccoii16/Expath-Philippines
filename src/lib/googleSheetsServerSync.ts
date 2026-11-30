import crypto from 'node:crypto';
import {
  extractSpreadsheetId,
  formatManilaTimestamp,
  sanitizeSheetCell,
  SHEETS_API_BASE,
} from './googleSheetsClient.js';

export interface ServerInquirySyncPayload {
  inquiryId?: string;
  referenceId: string;
  receivedAt: string;
  fullName: string;
  email: string;
  phone: string;
  nationality: string;
  currentLocation: string;
  service: string;
  message: string;
  leadSource?: string;
  submissionPage?: string;
}

export interface ServerAutoSyncStatus {
  configured: boolean;
  method: 'service_account' | 'apps_script' | 'none';
}

export interface ServerAutoSyncResult {
  synced: boolean;
  method: 'service_account' | 'apps_script' | 'none';
  error?: string;
}

const ALLOWED_APPS_SCRIPT_HOSTS = new Set([
  'script.google.com',
  'script.googleusercontent.com',
]);

let cachedServiceToken: { token: string; expiresAtMs: number } | null = null;

/**
 * Validates that a configured Google Apps Script webhook URL uses HTTPS
 * and points strictly to Google's official Apps Script hostnames (SSRF safeguard).
 */
export function isAllowedAppsScriptUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (!ALLOWED_APPS_SCRIPT_HOSTS.has(host)) return false;
    if (!parsed.pathname.startsWith('/macros/')) return false;
    return true;
  } catch {
    return false;
  }
}

export function getServerAutoSyncStatus(
  env: Record<string, string | undefined> = process.env
): ServerAutoSyncStatus {
  const rawSpreadsheetId = env.GOOGLE_SHEETS_SPREADSHEET_ID?.trim() || '';
  const spreadsheetId = extractSpreadsheetId(rawSpreadsheetId);
  const serviceEmail = env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.trim() || '';
  const privateKey = env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY?.trim() || '';

  if (spreadsheetId && serviceEmail && privateKey) {
    return { configured: true, method: 'service_account' };
  }

  const webhookUrl = env.GOOGLE_SHEETS_WEBHOOK_URL?.trim() || '';
  if (isAllowedAppsScriptUrl(webhookUrl)) {
    return { configured: true, method: 'apps_script' };
  }

  return { configured: false, method: 'none' };
}

/**
 * Builds the exact 14-column row matching INQUIRY_HEADERS in googleSheetsClient.ts,
 * with formula-injection neutralization on every user-supplied value.
 */
export function buildServerInquiryRow(
  input: ServerInquirySyncPayload,
  includeSensitiveFields: boolean = true
): string[] {
  return [
    sanitizeSheetCell(input.referenceId),
    formatManilaTimestamp(input.receivedAt),
    sanitizeSheetCell(input.fullName),
    includeSensitiveFields ? sanitizeSheetCell(input.email) : '[Redacted]',
    includeSensitiveFields ? sanitizeSheetCell(input.phone) : '[Redacted]',
    sanitizeSheetCell(input.nationality),
    sanitizeSheetCell(input.currentLocation),
    sanitizeSheetCell(input.service),
    sanitizeSheetCell(input.message),
    'new',
    'Unassigned',
    sanitizeSheetCell(input.leadSource || 'Direct Website'),
    sanitizeSheetCell(input.submissionPage || '/contact'),
    sanitizeSheetCell(input.inquiryId || input.referenceId),
  ];
}

function base64UrlEncode(input: string | Buffer): string {
  const buf = typeof input === 'string' ? Buffer.from(input, 'utf8') : input;
  return buf
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

async function getGoogleServiceAccountAccessToken(
  serviceEmail: string,
  rawPrivateKey: string
): Promise<string> {
  const now = Date.now();
  if (cachedServiceToken && cachedServiceToken.expiresAtMs - 120_000 > now) {
    return cachedServiceToken.token;
  }

  const normalizedKey = rawPrivateKey.replace(/\\n/g, '\n');
  const iat = Math.floor(now / 1000);
  const exp = iat + 3600;

  const header = base64UrlEncode(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claimSet = base64UrlEncode(
    JSON.stringify({
      iss: serviceEmail,
      scope: 'https://www.googleapis.com/auth/spreadsheets',
      aud: 'https://oauth2.googleapis.com/token',
      exp,
      iat,
    })
  );

  const unsignedJwt = `${header}.${claimSet}`;
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(unsignedJwt);
  signer.end();
  const signature = base64UrlEncode(signer.sign(normalizedKey));
  const assertion = `${unsignedJwt}.${signature}`;

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }).toString(),
  });

  if (!tokenRes.ok) {
    const errText = await tokenRes.text().catch(() => '');
    throw new Error(
      `Google Service Account token request failed (HTTP ${tokenRes.status}): ${errText.slice(0, 200)}`
    );
  }

  const tokenData = (await tokenRes.json()) as {
    access_token?: string;
    expires_in?: number;
  };
  if (!tokenData.access_token) {
    throw new Error('Google OAuth token response did not include access_token.');
  }

  cachedServiceToken = {
    token: tokenData.access_token,
    expiresAtMs: now + (tokenData.expires_in ?? 3600) * 1000,
  };
  return tokenData.access_token;
}

/**
 * Automatically appends a newly submitted consultation inquiry to the
 * Inquiries tab of the configured Google Spreadsheet (24/7 server-side).
 * Never throws so public consultation submissions are never interrupted.
 */
export async function autoSyncInquiryToGoogleSheet(
  input: ServerInquirySyncPayload,
  env: Record<string, string | undefined> = process.env
): Promise<ServerAutoSyncResult> {
  const status = getServerAutoSyncStatus(env);
  if (!status.configured) {
    return { synced: false, method: 'none' };
  }

  const includeSensitive = env.GOOGLE_SHEETS_INCLUDE_SENSITIVE !== 'false';
  const row = buildServerInquiryRow(input, includeSensitive);

  if (status.method === 'service_account') {
    try {
      const spreadsheetId = extractSpreadsheetId(
        env.GOOGLE_SHEETS_SPREADSHEET_ID || ''
      );
      if (!spreadsheetId) {
        return {
          synced: false,
          method: 'service_account',
          error: 'Invalid GOOGLE_SHEETS_SPREADSHEET_ID.',
        };
      }
      const accessToken = await getGoogleServiceAccountAccessToken(
        env.GOOGLE_SERVICE_ACCOUNT_EMAIL!.trim(),
        env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY!.trim()
      );

      const range = encodeURIComponent("'Inquiries'!A4:N");
      const url = `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}/values/${range}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`;

      const res = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          majorDimension: 'ROWS',
          values: [row],
        }),
      });

      if (!res.ok) {
        const errBody = await res.text().catch(() => '');
        return {
          synced: false,
          method: 'service_account',
          error: `Sheets API HTTP ${res.status}: ${errBody.slice(0, 200)}`,
        };
      }

      return { synced: true, method: 'service_account' };
    } catch (err) {
      return {
        synced: false,
        method: 'service_account',
        error: err instanceof Error ? err.message : 'Service account sync failed.',
      };
    }
  }

  if (status.method === 'apps_script') {
    const webhookUrl = env.GOOGLE_SHEETS_WEBHOOK_URL!.trim();
    if (!isAllowedAppsScriptUrl(webhookUrl)) {
      return {
        synced: false,
        method: 'apps_script',
        error: 'Blocked non-Apps-Script webhook URL.',
      };
    }
    try {
      const res = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        redirect: 'follow',
        body: JSON.stringify({
          secret: env.GOOGLE_SHEETS_WEBHOOK_SECRET?.trim() || '',
          tabName: 'Inquiries',
          row,
          referenceId: input.referenceId,
        }),
      });
      if (!res.ok) {
        return {
          synced: false,
          method: 'apps_script',
          error: `Apps Script HTTP ${res.status}`,
        };
      }
      return { synced: true, method: 'apps_script' };
    } catch (err) {
      return {
        synced: false,
        method: 'apps_script',
        error: err instanceof Error ? err.message : 'Apps Script webhook failed.',
      };
    }
  }

  return { synced: false, method: 'none' };
}
