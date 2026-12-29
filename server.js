import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { one, all, run, isSeeded, getSetting, setSetting } from './src/db.js';
import { seed } from './src/seed.js';
import { verifyPassword, signSession, readSession, hashPassword } from './src/auth.js';
import { setLang, langFromRequest, setPath, langCookie } from './src/i18n.js';
import * as q from './src/queries.js';
import { landingPage } from './src/views/landing.js';
import { loginPage } from './src/views/login.js';
import * as admin from './src/views/admin.js';
import { getLang } from './src/i18n.js';
import { agentAppPage, clientAppPage } from './src/views/mobile.js';
import { todayIso } from './src/format.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, 'public');
const PORT = Number(process.env.PORT || 3000);

if (!isSeeded()) {
  seed();
  console.log('seeded demo database');
}

// the demo-data footer line is gone from every surface; clean existing databases too
run("UPDATE settings SET value = 'كل الحقوق محفوظة.' WHERE key = 'footer_note' AND value LIKE '%تجريبية%'"); // footer_note_migrated

const MIME = { '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon' };

function parseCookies(header = '') {
  const out = {};
  for (const part of header.split(';')) {
    const i = part.indexOf('=');
    if (i > -1) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}

function currentUser(req) {
  const s = readSession(parseCookies(req.headers.cookie || '').bf_session);
  if (!s) return null;
  return one('SELECT * FROM users WHERE id = ?', s.uid) || null;
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (c) => { raw += c; if (raw.length > 1e6) req.destroy(); });
    req.on('end', () => resolve(new URLSearchParams(raw)));
    req.on('error', reject);
  });
}

let langCookieHeader = null;

const redirect = (res, loc, headers = {}) => {
  const extra = langCookieHeader ? { 'Set-Cookie': langCookieHeader } : {};
  const merged = { ...extra, ...headers };
  if (extra['Set-Cookie'] && headers['Set-Cookie']) merged['Set-Cookie'] = [extra['Set-Cookie'], headers['Set-Cookie']];
  res.writeHead(302, { Location: loc, ...merged });
  res.end();
};

function errorShell(status, mark) {
  const en = getLang() === 'en';
  const dir = en ? 'ltr' : 'rtl';
  const title = status === 404 ? (en ? 'Page not found' : 'الصفحة غير موجودة') : (en ? 'Something went wrong' : 'خطأ غير متوقع');
  const body = status === 404
    ? (en ? 'This link does not exist or has moved. Start again from the home page.' : 'الرابط ده مش موجود أو اتنقل. ارجع للرئيسية وابدأ من هناك.')
    : (en ? 'That did not go through. Try again, and contact support if it keeps happening.' : 'العملية ما تمتش. جرّب تاني، ولو المشكلة كررت كلّم الدعم.');
  return `<!doctype html><html lang="${en ? 'en' : 'ar'}" dir="${dir}"><head><meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${title}</title>
<style>body{font-family:system-ui,-apple-system,'Segoe UI',sans-serif;background:#f6f8fc;color:#0f172a;display:grid;place-items:center;min-height:100vh;margin:0;padding:24px}
.box{background:#fff;border:1px solid #e3e9f1;border-radius:16px;padding:28px 32px;max-width:460px;text-align:center;box-shadow:0 18px 40px rgba(15,23,42,.08)}
.mark{display:flex;justify-content:center;margin-bottom:14px}
h1{font-size:20px;margin:0 0 8px}p{margin:0;color:#475569;line-height:1.7;font-size:14px}
a{display:inline-block;margin-top:18px;color:#0f766e;font-weight:600;text-decoration:none}</style></head>
<body><div class="box"><div class="mark">${mark}</div><h1>${title}</h1>
<p>${body}</p>
<a href="/">${en ? 'Back to home' : 'رجوع للرئيسية'}</a></div></body></html>`;
}

const ERROR_MARK = `<svg width="44" height="44" viewBox="0 0 40 40" role="img" aria-label="Bot Factory"><rect width="40" height="40" rx="11" fill="#0b4f47"/><rect x="10" y="15" width="20" height="15" rx="4.5" fill="none" stroke="#ffffff" stroke-width="2.4"/><path d="M20 15v-3.6" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/><circle cx="20" cy="10" r="2" fill="#ffffff"/><circle cx="15.5" cy="21.5" r="1.5" fill="#ffffff"/><circle cx="24.5" cy="21.5" r="1.5" fill="#ffffff"/><path d="M16.5 26h7" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round"/></svg>`;

function notFoundPage() {
  return errorShell(404, ERROR_MARK);
}

function errorPage() {
  return errorShell(500, ERROR_MARK);
}


const sendHtml = (res, html, status = 200) => {
  const headers = { 'Content-Type': 'text/html; charset=utf-8' };
  if (langCookieHeader) headers['Set-Cookie'] = langCookieHeader;
  res.writeHead(status, headers);
  res.end(html);
};

function serveStatic(req, res, pathname) {
  const file = path.join(PUBLIC_DIR, pathname.replace(/^\/+/, ''));
  if (!file.startsWith(PUBLIC_DIR) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) return false;
  const body = fs.readFileSync(file);
  res.writeHead(200, {
    'Content-Type': MIME[path.extname(file)] || 'application/octet-stream',
    'Cache-Control': path.extname(file) === '.woff2' ? 'public, max-age=31536000, immutable' : 'public, max-age=60',
    'Content-Length': body.length,
  });
  res.end(body);
  return true;
}

function homeFor(u) {
  if (!u) return '/login';
  if (u.role === 'agent') return '/m/agent';
  if (u.role === 'client') return '/m/client';
  return '/app';
}

const setSession = (u) =>
  `bf_session=${signSession({ uid: u.id, exp: Date.now() + 604800000 })}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800`;

const settings = () => ({
  brand_name: getSetting('brand_name', 'Bot Factory'),
  support_phone: getSetting('support_phone', '0100 662 4488'),
  model: getSetting('model', 'BF-Arabic-1'),
  tone: getSetting('tone', 'ودود ومختصر'),
  fallback: getSetting('fallback', 'تحويل لموظف'),
});

async function handleRequest(req, res) {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  let pathname;
  try { pathname = decodeURIComponent(url.pathname); } catch { pathname = url.pathname; }
  const msg = url.searchParams.get('msg') || '';
  const err = url.searchParams.get('err') || '';

  const lang = setLang(langFromRequest(req, url));
  langCookieHeader = url.searchParams.has('lang') ? langCookie(lang) : null;
  const cleanParams = new URLSearchParams(url.search);
  cleanParams.delete('lang');
  const qs = cleanParams.toString();
  setPath(pathname + (qs ? `?${qs}` : ''));

  if (pathname === '/api/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, conversations: one('SELECT count(*) AS n FROM conversations').n }));
    return;
  }

  if (serveStatic(req, res, pathname)) return;

  const user = currentUser(req);

  try {
    if (pathname === '/' && req.method === 'GET') {
      sendHtml(res, landingPage({
        kpis: q.kpis(),
        series: q.dailySeries(14),
        featured: q.featuredBots(4),
        channels: q.integrations(),
      }));
      return;
    }

    if (pathname === '/login' && req.method === 'GET') {
      if (user) return redirect(res, homeFor(user));
      sendHtml(res, loginPage({ kpis: q.kpis(), next: url.searchParams.get('next') || '' }));
      return;
    }

    if (pathname === '/login' && req.method === 'POST') {
      const body = await readBody(req);
      const found = one('SELECT * FROM users WHERE lower(email) = ?', String(body.get('email') || '').trim().toLowerCase());
      if (!found || !verifyPassword(String(body.get('password') || ''), found.password_hash)) {
        sendHtml(res, loginPage({ error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة', kpis: q.kpis() }), 401);
        return;
      }
      redirect(res, body.get('next') || homeFor(found), { 'Set-Cookie': setSession(found) });
      return;
    }

    if (pathname.startsWith('/login/demo/') && req.method === 'GET') {
      const t = one('SELECT * FROM users WHERE role = ?', pathname.split('/').pop());
      if (!t) return redirect(res, '/login');
      redirect(res, homeFor(t), { 'Set-Cookie': setSession(t) });
      return;
    }

    if (pathname === '/logout') {
      redirect(res, '/', { 'Set-Cookie': 'bf_session=; Path=/; HttpOnly; Max-Age=0' });
      return;
    }

    if (pathname.startsWith('/app')) {
      if (!user) return redirect(res, `/login?next=${encodeURIComponent(pathname)}`);
      if (user.role !== 'admin') return redirect(res, homeFor(user));

      const botDel = pathname.match(/^\/app\/builder\/(\d+)\/delete$/);
      if (botDel && req.method === 'POST') {
        const result = q.deleteBot(Number(botDel[1]));
        if (result && result.error) return redirect(res, '/app/builder?err=' + encodeURIComponent(result.error));
        return redirect(res, '/app/builder?msg=' + encodeURIComponent('تم حذف البوت'));
      }

      if (pathname === '/app/builder/new' && req.method === 'GET') {
        sendHtml(res, admin.botFormPage({ user, opts: q.formOptions(), values: {} }));
        return;
      }

      if (pathname === '/app/builder' && req.method === 'POST') {
        const body = await readBody(req);
        const values = Object.fromEntries(body.entries());
        const opts = q.formOptions();
        if (!String(values.name || '').trim() || !values.client_id) {
          return sendHtml(res, admin.botFormPage({ user, opts, values, error: 'اسم البوت والعميل مطلوبين' }), 400);
        }
        q.createBot({
          name: String(values.name).trim(),
          purpose: values.purpose || opts.purposes[0],
          channel: values.channel || opts.channels[0],
          status: values.status || 'يعمل',
          client_id: Number(values.client_id),
          agent_id: Number(values.agent_id || (opts.agents[0] || {}).id || 1),
          language: values.language || 'العربية',
          photo: values.photo || '',
          note: String(values.note || '').trim(),
        });
        return redirect(res, '/app/builder?msg=' + encodeURIComponent('تمت إضافة البوت'));
      }

      if (pathname === '/app/admin/users' && req.method === 'POST') {
        const body = await readBody(req);
        const name = String(body.get('name') || '').trim();
        const email = String(body.get('email') || '').trim().toLowerCase();
        const password = String(body.get('password') || '');
        const role = ['admin', 'agent', 'client'].includes(String(body.get('role'))) ? String(body.get('role')) : 'agent';
        const jobTitle = String(body.get('job_title') || '').trim() || (role === 'admin' ? 'مدير النظام' : role === 'agent' ? 'موظف دعم' : 'عميل');
        let problem = '';
        if (!name || !email) problem = 'الاسم والبريد الإلكتروني مطلوبين';
        else if (password.length < 6) problem = 'كلمة المرور لازم 6 حروف على الأقل';
        else if (one('SELECT id FROM users WHERE lower(email) = ?', email)) problem = 'البريد مستخدم بالفعل';
        if (problem) {
          return sendHtml(res, admin.adminPage({ user, settings: settings(), users: all('SELECT * FROM users ORDER BY id'), error: problem }), 400);
        }
        run(
          "INSERT INTO users (name, email, password_hash, role, job_title, phone, photo, agent_id, client_id) VALUES (?, ?, ?, ?, ?, '', '', NULL, NULL)",
          name, email, hashPassword(password), role, jobTitle
        );
        return redirect(res, '/app/admin?msg=' + encodeURIComponent('تمت إضافة الحساب'));
      }

      const userDel = pathname.match(/^\/app\/admin\/users\/(\d+)\/delete$/);
      if (userDel && req.method === 'POST') {
        const targetId = Number(userDel[1]);
        const target = one('SELECT * FROM users WHERE id = ?', targetId);
        let problem = '';
        if (!target) problem = 'الحساب غير موجود';
        else if (target.id === user.id) problem = 'لا يمكنك حذف حسابك الحالي';
        else if (target.role === 'admin' && q.countAdmins() <= 1) problem = 'لا يمكن حذف آخر مدير في النظام';
        if (problem) return redirect(res, '/app/admin?err=' + encodeURIComponent(problem));
        q.deleteUser(targetId);
        return redirect(res, '/app/admin?msg=' + encodeURIComponent('تم حذف الحساب'));
      }

      if (pathname === '/app') {
        sendHtml(res, admin.dashboardPage({
          user, kpis: q.kpis(), series: q.dailySeries(14), featured: q.featuredBots(4),
          recent: q.conversations({}), flash: msg,
        }));
        return;
      }

      if (pathname === '/app/builder') {
        const id = Number(url.searchParams.get('id') || 0);
        const list = q.bots();
        const selected = id ? list.find((b) => b.id === id) : list[0];
        const flows = selected ? all('SELECT * FROM flows WHERE bot_id = ? ORDER BY runs DESC LIMIT 5', selected.id) : [];
        sendHtml(res, admin.builderPage({ user, bots: list, stats: q.botStats(), selected, flows, flash: msg, error: err }));
        return;
      }

      if (pathname === '/app/knowledge') {
        const kind = url.searchParams.get('kind') || '';
        const qq = url.searchParams.get('q') || '';
        let page = Math.max(1, Number(url.searchParams.get('page') || 1));
        const pageSize = 40;
        let fetched = q.knowledge({ kind, q: qq }, pageSize, (page - 1) * pageSize);
        const lastPage = Math.max(1, Math.ceil((fetched.total || 0) / pageSize));
        if (page > lastPage) {
          page = lastPage;
          fetched = q.knowledge({ kind, q: qq }, pageSize, (page - 1) * pageSize);
        }
        sendHtml(res, admin.knowledgePage({ user, rows: fetched, page, pageSize, stats: q.knowledgeStats(), kind, q: qq, flash: msg }));
        return;
      }

      if (pathname === '/app/inbox') {
        const status = url.searchParams.get('status') || '';
        const qq = url.searchParams.get('q') || '';
        const id = Number(url.searchParams.get('id') || 0);
        let page = Math.max(1, Number(url.searchParams.get('page') || 1));
        const pageSize = 30;
        let rows = q.conversations({ status, q: qq }, pageSize, (page - 1) * pageSize);
        const lastPage = Math.max(1, Math.ceil((rows.total || 0) / pageSize));
        if (page > lastPage) {
          page = lastPage;
          rows = q.conversations({ status, q: qq }, pageSize, (page - 1) * pageSize);
        }
        const threadId = id || (rows[0] ? rows[0].id : 0);
        const thread = threadId ? q.conversation(threadId) : null;
        sendHtml(res, admin.inboxPage({ user, rows, page, pageSize, stats: q.conversationStats(), status, q: qq, thread, flash: msg }));
        return;
      }

      if (pathname === '/app/inbox/reply' && req.method === 'POST') {
        const body = await readBody(req);
        const id = Number(body.get('conversation_id') || 0);
        const text = String(body.get('body') || '').trim();
        if (id && text) {
          run("INSERT INTO messages (conversation_id, role, body, ts) VALUES (?, 'موظف', ?, ?)", id, text, new Date().toISOString());
          run("UPDATE conversations SET status = 'محوّل لموظف', last_message = ?, handled_by = 'موظف' WHERE id = ?", text, id);
        }
        redirect(res, `/app/inbox?id=${id}&msg=` + encodeURIComponent('تم إرسال الرد'));
        return;
      }

      if (pathname === '/app/flows') {
        sendHtml(res, admin.flowsPage({ user, rows: q.flows(), stats: q.flowStats(), flash: msg }));
        return;
      }

      if (pathname === '/app/ai') {
        if (req.method === 'POST') {
          const body = await readBody(req);
          setSetting('model', String(body.get('model') || ''));
          setSetting('tone', String(body.get('tone') || ''));
          setSetting('fallback', String(body.get('fallback') || ''));
          redirect(res, '/app/ai?msg=' + encodeURIComponent('تم حفظ إعدادات الذكاء'));
          return;
        }
        sendHtml(res, admin.aiPage({ user, settings: settings(), bots: q.bots(), flash: msg }));
        return;
      }

      if (pathname === '/app/analytics') {
        sendHtml(res, admin.analyticsPage({ user, data: q.analytics(), kpis: q.kpis(), series: q.dailySeries(14), flash: msg }));
        return;
      }

      if (pathname === '/app/integrations') {
        sendHtml(res, admin.integrationsPage({ user, rows: q.integrations(), flash: msg }));
        return;
      }

      if (pathname === '/app/billing') {
        sendHtml(res, admin.billingPage({ user, rows: q.invoices(), stats: q.billingStats(), kpis: q.kpis(), flash: msg }));
        return;
      }

      if (pathname === '/app/admin' && req.method === 'GET') {
        sendHtml(res, admin.adminPage({ user, settings: settings(), users: all('SELECT * FROM users ORDER BY id'), flash: msg, error: err }));
        return;
      }

      if (pathname === '/app/admin' && req.method === 'POST') {
        const body = await readBody(req);
        setSetting('brand_name', String(body.get('brand_name') || 'Bot Factory'));
        setSetting('support_phone', String(body.get('support_phone') || ''));
        redirect(res, '/app/admin?msg=' + encodeURIComponent('تم حفظ الإعدادات'));
        return;
      }

      return sendHtml(res, notFoundPage(), 404);
    }

    if (pathname.startsWith('/m/agent')) {
      if (!user) return redirect(res, '/login?next=/m/agent');
      if (user.role !== 'agent') return redirect(res, homeFor(user));
      const portal = q.agentPortal(user.agent_id);

      if (pathname === '/m/agent/reply' && req.method === 'POST') {
        const body = await readBody(req);
        const id = Number(body.get('conversation_id') || 0);
        const text = String(body.get('body') || '').trim();
        if (id && text) {
          run("INSERT INTO messages (conversation_id, role, body, ts) VALUES (?, 'موظف', ?, ?)", id, text, new Date().toISOString());
          run("UPDATE conversations SET status = 'محوّل لموظف', last_message = ?, agent_id = ?, handled_by = 'موظف' WHERE id = ?", text, user.agent_id, id);
          redirect(res, '/m/agent?msg=' + encodeURIComponent('تم إرسال الرد'));
          return;
        }
        redirect(res, '/m/agent?err=' + encodeURIComponent('اختار محادثة واكتب رد'));
        return;
      }

      sendHtml(res, agentAppPage({ user, portal, act: url.searchParams.get('act') || '', flash: msg, error: err }));
      return;
    }

    if (pathname.startsWith('/m/client')) {
      if (!user) return redirect(res, '/login?next=/m/client');
      if (user.role !== 'client') return redirect(res, homeFor(user));
      sendHtml(res, clientAppPage({ user, portal: q.clientPortal(user.client_id), act: url.searchParams.get('act') || '', flash: msg, error: err }));
      return;
    }

    sendHtml(res, notFoundPage(), 404);
  } catch (e) {
    console.error('[error]', req.method, req.url, e && e.message);
    if (!res.headersSent) sendHtml(res, errorPage(), 500);
  }
}

const server = http.createServer((req, res) => {
  handleRequest(req, res).catch((e) => {
    console.error('[error]', req.method, req.url, e && e.message);
    if (res.headersSent) { try { res.end(); } catch {} return; }
    sendHtml(res, errorPage(), 500);
  });
});

server.listen(PORT, () => console.log(`Bot Factory on http://localhost:${PORT}`));
