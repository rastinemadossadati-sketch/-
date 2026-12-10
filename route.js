import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { readUsers, writeUsers, session, UP } from '../../../../lib/db';

const deny = () => NextResponse.json({ error: 'دسترسی ندارید.' }, { status: 403 });
const isAdmin = (req) => { const s = session(req); return s && s.r === 'admin'; };

export async function PATCH(req, { params }) {
  if (!isAdmin(req)) return deny();
  const all = readUsers();
  all.forEach((x) => { if (x.id === params.id) x.st = x.st === 'approved' ? 'pending' : 'approved'; });
  writeUsers(all);
  return NextResponse.json({ ok: true });
}

export async function DELETE(req, { params }) {
  if (!isAdmin(req)) return deny();
  writeUsers(readUsers().filter((x) => x.id !== params.id));
  for (const k of ['photo', 'video']) { try { fs.unlinkSync(path.join(UP, params.id + '.' + k)); } catch {} }
  return NextResponse.json({ ok: true });
}
