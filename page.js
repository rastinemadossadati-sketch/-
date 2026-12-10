'use client';
import { useState, useEffect } from 'react';

const post = (url, body) => fetch(url, { method: 'POST', ...(body instanceof FormData ? { body } : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }) });

export default function Home() {
  const [me, setMe] = useState(undefined);
  const [tab, setTab] = useState('reg');
  const [msg, setMsg] = useState({ t: '', c: '' });
  const [busy, setBusy] = useState(false);
  const [vid, setVid] = useState(null);

  const load = async () => setMe(await (await fetch('/api/me')).json());
  useEffect(() => { load(); }, []);

  async function register(e) {
    e.preventDefault();
    const form = e.target;
    setBusy(true); setMsg({ t: 'در حال ثبت…', c: '' });
    const r = await post('/api/register', new FormData(form));
    const d = await r.json();
    setBusy(false);
    if (r.ok) { form.reset(); setTab('log'); setMsg({ t: 'ثبت‌نام انجام شد. حالا وارد شوید.', c: 'ok' }); }
    else setMsg({ t: d.error, c: 'err' });
  }

  async function login(e) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    const r = await post('/api/login', f);
    if (r.ok) { setMsg({ t: '', c: '' }); load(); }
    else setMsg({ t: (await r.json()).error, c: 'err' });
  }

  async function logout() { await fetch('/api/login', { method: 'DELETE' }); setVid(null); setMe({ role: null }); }
  async function toggle(id) { await fetch('/api/admin/' + id, { method: 'PATCH' }); load(); }
  async function remove(id) { if (confirm('این ثبت‌نام برای همیشه حذف شود؟')) { await fetch('/api/admin/' + id, { method: 'DELETE' }); load(); } }

  if (me === undefined) return <div className="wrap"><h1>قرارداد اتاق</h1></div>;

  const Msg = () => <div className={'msg ' + msg.c} role="status">{msg.t}</div>;

  if (me.role === 'user') {
    const ok = me.me.st === 'approved';
    return (
      <div className="wrap">
        <h1>قرارداد اتاق</h1>
        <div className="box">
          <h2>خوش آمدید، {me.me.u}</h2>
          <div className="row">
            <img src={`/api/file/${me.me.id}/photo`} alt="عکس شما" />
            <div>
              <p>موبایل: {me.me.m}</p>
              <p><span className={'tag' + (ok ? ' ok' : '')}>{ok ? 'تایید شده' : 'در انتظار بررسی مدیر'}</span></p>
            </div>
          </div>
          <div className="acts"><button onClick={logout}>خروج</button></div>
        </div>
      </div>
    );
  }

  if (me.role === 'admin') {
    return (
      <div className="wrap">
        <h1>قرارداد اتاق</h1>
        <div className="box"><h2>پنل مدیریت</h2><div className="acts"><button onClick={logout}>خروج</button></div></div>
        {!me.users.length && <div className="box">هنوز کسی ثبت‌نام نکرده است.</div>}
        {me.users.map((x) => {
          const ok = x.st === 'approved';
          return (
            <div className="box" key={x.id}>
              <div className="row">
                <img src={`/api/file/${x.id}/photo`} alt={'عکس ' + x.u} />
                <div>
                  <p>{x.u}</p>
                  <p>موبایل: {x.m}</p>
                  <p>کد ملی: {x.n}</p>
                  <p><span className={'tag' + (ok ? ' ok' : '')}>{ok ? 'تایید شده' : 'در انتظار'}</span></p>
                </div>
              </div>
              <div className="acts">
                <button onClick={() => toggle(x.id)}>{ok ? 'لغو تایید' : 'تایید'}</button>
                <button onClick={() => setVid(vid === x.id ? null : x.id)}>مشاهده فیلم</button>
                <button className="del" onClick={() => remove(x.id)}>حذف</button>
              </div>
              {vid === x.id && <video controls src={`/api/file/${x.id}/video`} />}
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="wrap">
      <h1>قرارداد اتاق</h1>
      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={tab === 'reg'} onClick={() => { setTab('reg'); setMsg({ t: '', c: '' }); }}>ثبت‌نام</button>
        <button role="tab" aria-selected={tab === 'log'} onClick={() => { setTab('log'); setMsg({ t: '', c: '' }); }}>ورود</button>
      </div>
      {tab === 'reg' ? (
        <form className="box" onSubmit={register}>
          <h2>ثبت‌نام</h2>
          <label>نام کاربری<input name="u" autoComplete="username" required /></label>
          <label>شماره موبایل<input name="m" inputMode="tel" placeholder="۰۹۱۲۳۴۵۶۷۸۹" required /></label>
          <label>کد ملی<input name="n" inputMode="numeric" maxLength={10} required /></label>
          <label>عکس شما<input name="photo" type="file" accept="image/*" required /></label>
          <label>فیلم شما<input name="video" type="file" accept="video/*" required /></label>
          <button className="main" disabled={busy}>ثبت‌نام</button>
          <Msg />
        </form>
      ) : (
        <form className="box" onSubmit={login}>
          <h2>ورود</h2>
          <label>نام کاربری<input name="u" autoComplete="username" required /></label>
          <label>شماره موبایل<input name="m" inputMode="tel" required /></label>
          <label>رمز عبور (کد ملی)<input name="p" type="password" inputMode="numeric" autoComplete="current-password" required /></label>
          <button className="main">ورود</button>
          <Msg />
        </form>
      )}
    </div>
  );
}
