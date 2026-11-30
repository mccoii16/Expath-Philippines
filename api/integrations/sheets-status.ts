import type { IncomingMessage, ServerResponse } from 'node:http';
import { getServerAutoSyncStatus } from '../../src/lib/googleSheetsServerSync.js';

interface VercelResponse extends ServerResponse {
  status: (code: number) => VercelResponse;
  json: (payload: unknown) => void;
}

export default function handler(req: IncomingMessage, res: VercelResponse) {
  if (req.method && req.method !== 'GET') {
    res.status(405).json({ ok: false, message: 'Method not allowed.' });
    return;
  }
  try {
    const status = getServerAutoSyncStatus();
    res.status(200).json({
      ok: true,
      serverAutoSyncConfigured: status.configured,
      method: status.method,
    });
  } catch {
    res.status(200).json({
      ok: true,
      serverAutoSyncConfigured: false,
      method: 'none',
    });
  }
}
