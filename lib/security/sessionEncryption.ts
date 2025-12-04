import { encryptString, decryptString } from './encryption';

const SESSION_PREFIX = 'sess:';

export async function sealSession(
  sessionId: string,
  secret: string,
): Promise<string> {
  return encryptString(SESSION_PREFIX + sessionId, secret);
}

export async function openSession(
  sealed: string,
  secret: string,
): Promise<string> {
  const decoded = await decryptString(sealed, secret);
  if (!decoded.startsWith(SESSION_PREFIX)) {
    throw new Error('Invalid sealed session token');
  }
  return decoded.slice(SESSION_PREFIX.length);
}
