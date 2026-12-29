import { matchRows } from './match.js';
import { englishText } from './i18n.js';
import { all, one, run } from './db.js';
import { isoDate, arWeekday, money, num, todayIso } from './format.js';

export function kpis() {
  const total = one('SELECT count(*) AS n FROM conversations').n;
  const resolved = one("SELECT count(*) AS n FROM conversations WHERE status = 'مغلق'").n;
  const sec = one('SELECT round(avg(response_sec)) AS s FROM bots WHERE status = ?', 'يعمل').s || 3;
  return {
    conversations: total,
    resolvedPct: total ? Math.round((resolved / total) * 100) : 0,
    responseSec: sec,
    bots: one('SELECT count(*) AS n FROM bots').n,
    live: one("SELECT count(*) AS n FROM bots WHERE status = 'يعمل'").n,
    handoffs: one("SELECT count(*) AS n FROM conversations WHERE status = 'محوّل لموظف'").n,
    open: one("SELECT count(*) AS n FROM conversations WHERE status = 'مفتوح'").n,
    kb: one('SELECT count(*) AS n FROM knowledge').n,
    flows: one('SELECT count(*) AS n FROM flows').n,
    clients: one('SELECT count(*) AS n FROM clients').n,
    revenue: one("SELECT coalesce(sum(amount),0) AS v FROM invoices WHERE status = 'مدفوع'").v,
  };
}

export function dailySeries(days = 14) {
  const rows = all('SELECT * FROM daily_stats ORDER BY day');
  const out = rows.slice(-days).map((r, i) => ({
    day: r.day,
    label: arWeekday(r.day).slice(0, 3),
    value: r.conversations,
    resolved: r.resolved,
    alt: i % 2 === 1,
  }));
  const max = Math.max(1, ...out.map((o) => o.value));
  return out.map((o) => ({ ...o, height: Math.round((o.value / max) * 100) }));
}

export function bots() {
  return all(`SELECT b.*, c.company AS client_name FROM bots b JOIN clients c ON c.id = b.client_id
    ORDER BY b.conversations DESC`);
}

export function featuredBots(limit = 4) {
  return all(`SELECT b.*, c.company AS client_name FROM bots b JOIN clients c ON c.id = b.client_id
    WHERE b.name IN ('بوت المتجر','بوت الحجز','دعم أوركيد','مساعد الشحن')
    ORDER BY b.conversations DESC LIMIT ?`, limit);
}

export function botStats() {
  return one(`SELECT count(*) AS total,
    sum(CASE WHEN status = 'يعمل' THEN 1 ELSE 0 END) AS live,
    sum(CASE WHEN status = 'متوقف' THEN 1 ELSE 0 END) AS paused,
    sum(conversations) AS conversations,
    round(avg(resolved_pct)) AS resolved
    FROM bots`);
}

export function conversations({ status = '', channel = '', q = '' } = {}, limit = 30, offset = 0) {
  const where = [];
  const params = [];
  if (status) { where.push('c.status = ?'); params.push(status); }
  if (channel) { where.push('c.channel = ?'); params.push(channel); }
  const rows = all(`SELECT c.*, b.name AS bot_name, a.name AS agent_name
    FROM conversations c JOIN bots b ON b.id = c.bot_id LEFT JOIN agents a ON a.id = c.agent_id
    ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
    ORDER BY c.started_at DESC`, ...params);
  const matched = matchRows(rows, q, (v) => englishText(v));
  const shown = matched.slice(offset, offset + limit);
  shown.total = matched.length;
  return shown;
}

export function conversationStats() {
  return {
    total: one('SELECT count(*) AS n FROM conversations').n,
    open: one("SELECT count(*) AS n FROM conversations WHERE status = 'مفتوح'").n,
    handoff: one("SELECT count(*) AS n FROM conversations WHERE status = 'محوّل لموظف'").n,
    closed: one("SELECT count(*) AS n FROM conversations WHERE status = 'مغلق'").n,
    channels: all('SELECT channel, count(*) AS n FROM conversations GROUP BY channel ORDER BY n DESC'),
  };
}

export function conversation(id) {
  const c = one(`SELECT c.*, b.name AS bot_name, a.name AS agent_name FROM conversations c
    JOIN bots b ON b.id = c.bot_id LEFT JOIN agents a ON a.id = c.agent_id WHERE c.id = ?`, id);
  if (!c) return null;
  return { ...c, messages: all('SELECT * FROM messages WHERE conversation_id = ? ORDER BY id', id) };
}

export function knowledge({ kind = '', q = '' } = {}, limit = 40, offset = 0) {
  const where = [];
  const params = [];
  if (kind) { where.push('k.kind = ?'); params.push(kind); }
  const rows = all(`SELECT k.*, b.name AS bot_name FROM knowledge k JOIN bots b ON b.id = k.bot_id
    ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY k.hits DESC`, ...params);
  // Match against what the row prints, in either language, and report the true
  // number of matches rather than the number of rows the page has room for.
  const matched = matchRows(rows, q, (v) => englishText(v));
  const shown = matched.slice(offset, offset + limit);
  shown.total = matched.length;
  return shown;
}

export function knowledgeStats() {
  return one(`SELECT count(*) AS total, sum(hits) AS hits,
    sum(CASE WHEN status = 'منشور' THEN 1 ELSE 0 END) AS published,
    sum(CASE WHEN kind = 'سؤال وجواب' THEN 1 ELSE 0 END) AS faq
    FROM knowledge`);
}

export function flows() {
  return all(`SELECT f.*, b.name AS bot_name FROM flows f JOIN bots b ON b.id = f.bot_id ORDER BY f.runs DESC LIMIT 30`);
}

export function flowStats() {
  return one(`SELECT count(*) AS total, sum(runs) AS runs, round(avg(completion_pct)) AS completion,
    sum(CASE WHEN status = 'نشط' THEN 1 ELSE 0 END) AS active FROM flows`);
}

export function integrations() {
  return all('SELECT * FROM integrations ORDER BY events DESC');
}

export function analytics() {
  const channels = all(`SELECT channel, count(*) AS conversations,
    sum(CASE WHEN status = 'مغلق' THEN 1 ELSE 0 END) AS resolved
    FROM conversations GROUP BY channel ORDER BY conversations DESC`);
  const topBots = all(`SELECT b.name, b.conversations, b.resolved_pct, b.response_sec, c.company AS client_name
    FROM bots b JOIN clients c ON c.id = b.client_id ORDER BY b.conversations DESC LIMIT 6`);
  const sentiments = all('SELECT sentiment, count(*) AS n FROM conversations GROUP BY sentiment');
  const handoffByAgent = all(`SELECT a.name, count(c.id) AS n FROM agents a
    LEFT JOIN conversations c ON c.agent_id = a.id GROUP BY a.id ORDER BY n DESC`);
  return { channels, topBots, sentiments, handoffByAgent };
}

export function invoices() {
  return all(`SELECT i.*, c.company AS company FROM invoices i JOIN clients c ON c.id = i.client_id
    ORDER BY i.due_day DESC LIMIT 30`);
}

export function billingStats() {
  return one(`SELECT count(*) AS total, coalesce(sum(CASE WHEN status = 'مدفوع' THEN amount ELSE 0 END),0) AS paid,
    coalesce(sum(CASE WHEN status != 'مدفوع' THEN amount ELSE 0 END),0) AS due FROM invoices`);
}

export function agentPortal(agentId) {
  const agent = one('SELECT * FROM agents WHERE id = ?', agentId);
  const queue = all(`SELECT c.*, b.name AS bot_name FROM conversations c JOIN bots b ON b.id = c.bot_id
    WHERE c.status != 'مغلق' ORDER BY c.started_at DESC LIMIT 12`);
  const mine = all(`SELECT c.*, b.name AS bot_name FROM conversations c JOIN bots b ON b.id = c.bot_id
    WHERE c.agent_id = ? ORDER BY c.started_at DESC LIMIT 6`, agentId);
  const resolved = one('SELECT count(*) AS n FROM conversations WHERE agent_id = ?', agentId).n;
  return { agent, queue, mine, resolved, today: isoDate(new Date()) };
}

export function clientPortal(clientId) {
  const client = one('SELECT * FROM clients WHERE id = ?', clientId);
  const bots = all('SELECT * FROM bots WHERE client_id = ? ORDER BY conversations DESC', clientId);
  const convs = all(`SELECT c.*, b.name AS bot_name FROM conversations c JOIN bots b ON b.id = c.bot_id
    WHERE b.client_id = ? ORDER BY c.started_at DESC LIMIT 8`, clientId);
  const kb = one('SELECT count(*) AS n FROM knowledge k JOIN bots b ON b.id = k.bot_id WHERE b.client_id = ?', clientId).n;
  const invoice = one('SELECT * FROM invoices WHERE client_id = ? ORDER BY due_day DESC LIMIT 1', clientId);
  const totals = one(`SELECT coalesce(sum(b.conversations),0) AS conv, round(avg(b.resolved_pct)) AS pct
    FROM bots b WHERE b.client_id = ?`, clientId);
  return { client, bots, convs, kb, invoice, totals, today: isoDate(new Date()) };
}

export { arWeekday, money, num };

// ---------------------------------------------------------------- CRUD
export function formOptions() {
  return {
    clients: all('SELECT id, company FROM clients ORDER BY company'),
    agents: all('SELECT id, name FROM agents ORDER BY name'),
    purposes: ['متجر إلكتروني', 'حجز مواعيد', 'دعم فني', 'استفسارات الشحن', 'تسجيل شكاوى', 'خدمة عملاء'],
    channels: ['واتساب', 'تليجرام', 'ماسنجر', 'إنستجرام', 'الموقع'],
    statuses: ['يعمل', 'متوقف', 'قيد المراجعة'],
    languages: ['العربية', 'English'],
    photos: ['/img/bot-store.jpg', '/img/bot-booking.jpg', '/img/bot-support.jpg', '/img/bot-shipping.jpg', '/img/bot-complaints.jpg', '/img/bot-restaurant.jpg', '/img/bot-pharmacy.jpg', '/img/hero-bot.jpg'],
  };
}

export function createBot(d) {
  const seq = one('SELECT count(*) AS n FROM bots').n;
  const photo = d.photo || `/img/${['bot-store', 'bot-booking', 'bot-support', 'bot-shipping', 'bot-complaints', 'bot-restaurant', 'bot-pharmacy', 'hero-bot'][seq % 8]}.jpg`;
  run(
    `INSERT INTO bots (name, purpose, channel, status, client_id, agent_id, conversations, resolved_pct, response_sec, photo, language, created_at, note)
     VALUES (?, ?, ?, ?, ?, ?, 0, 0, 0, ?, ?, ?, ?)`,
    d.name,
    d.purpose,
    d.channel,
    d.status,
    d.client_id,
    d.agent_id,
    photo,
    d.language || 'العربية',
    todayIso(),
    d.note || ''
  );
  return one('SELECT * FROM bots WHERE name = ? ORDER BY id DESC LIMIT 1', d.name);
}

export function deleteBot(id) {
  const bot = one('SELECT * FROM bots WHERE id = ?', id);
  if (!bot) return { error: 'البوت غير موجود' };
  const conversations = one('SELECT count(*) AS n FROM conversations WHERE bot_id = ?', id).n;
  const knowledge = one('SELECT count(*) AS n FROM knowledge WHERE bot_id = ?', id).n;
  const flows = one('SELECT count(*) AS n FROM flows WHERE bot_id = ?', id).n;
  if (conversations) {
    const parts = [`${conversations} محادثة`];
    if (knowledge) parts.push(`${knowledge} مقال معرفة`);
    if (flows) parts.push(`${flows} مسار`);
    return { error: `البوت «${bot.name}» عليه ${parts.join(' و')} مسجلة، أوقفه بدل حذفه` };
  }
  try {
    run('DELETE FROM knowledge WHERE bot_id = ?', id);
    run('DELETE FROM flows WHERE bot_id = ?', id);
    run('DELETE FROM bots WHERE id = ?', id);
    return { ok: true, name: bot.name };
  } catch (e) {
    return { error: `مش قادر أحذف «${bot.name}» لأنه مرتبط بسجلات تانية، أوقفه بدل حذفه` };
  }
}

export function deleteUser(id) {
  run('DELETE FROM users WHERE id = ?', id);
  return { ok: true };
}

export function countAdmins() {
  return one("SELECT count(*) AS n FROM users WHERE role = 'admin'").n;
}
