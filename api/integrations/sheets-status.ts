import type { IncomingMessage, ServerResponse } from 'http';
import { getServerAutoSyncStatus } from '../../src/lib/googleSheetsServerSync';

interface VercelResponse extends ServerResponse {
  status: (code: number) => VercelResponse;
  json: (payload: unknown) => void;
}

export default function handler(_req: IncomingMessage, res: VercelResponse) {
  const status = getServerAutoSyncStatus();
  res.status(200).json({
    ok: true,
    serverAutoSyncConfigured: status.configured,
    method: status.method,
  });
}
