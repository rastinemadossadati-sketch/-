import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const DIR = path.join(process.cwd(), 'data');
const FILE = path.join(DIR, 'users.json');
export const UP = path.join(DIR, 'uploads');
fs.mkdirSync(UP, { recursive: true });

export const readUsers = () => { try { return JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch { return []; } };
export const writeUsers = (u) => fs.writeFileSync(FILE, JSON.stringify(u, null, 1));

export const ADMIN = {
  u: process.env.ADMIN_USER || 'admin',
  m: process.env.ADMIN_MOBILE || '09120000000',
  p: process.env.ADMIN_PASS || 'admin1234',
};

const SECRET = process.env.SESSION_SECRET || 'dev-secret-change-me';
const sign = (s) => crypto.createHmac('sha256', SECRET).update(s).digest('base64url');
export function makeToken(p) {
  const b = Buffer.from(JSON.stringify({ ...p, exp: Date.now() + 7 * 864e5 })).toString('base64url');
  return b + '.' + sign(b);
}
export function session(req) {
  const c = req.cookies.get('rc');
  if (!c) return null;
  const [b, s] = c.value.split('.');
  if (!s || sign(b) !== s) return null;
  try { const p = JSON.parse(Buffer.from(b, 'base64url')); return p.exp > Date.now() ? p : null; } catch { return null; }
}

export const hash = (n) => { const s = crypto.randomBytes(8).toString('hex'); return s + ':' + crypto.scryptSync(n, s, 32).toString('hex'); };
export const check = (n, h) => {
  const [s, x] = h.split(':');
  const a = Buffer.from(x, 'hex'), b = crypto.scryptSync(n, s, 32);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};
export const en = (s) => String(s)
  .replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
  .replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
  .trim();
