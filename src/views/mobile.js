import { doc, esc, icon, brandMark, langSwitch } from './layout.js';
import { money, num, arClock, arDate } from '../format.js';

function shell({ title, subtitle, body, tabs, user }) {
  return doc({
    title: `${title} · Bot Factory`,
    description: subtitle,
    body: `<div class="mobile-stage">
  <div class="device">
    <div class="device-screen">
      <header class="m-head">
        <div class="m-brand">${brandMark(30, { tone: 'light' })}<span class="t">Bot Factory</span></div>
        <div class="m-head-row"><div class="s">${esc(subtitle)}</div>${langSwitch({ tone: 'light', compact: true })}</div>
      </header>
      <div class="m-body">${body}</div>
      <nav class="m-tabs">
        ${tabs.map((t) => `<a href="${t.href}" class="${t.on ? 'on' : ''}" title="${esc(t.label)}">${t.icon}</a>`).join('')}
      </nav>
    </div>
  </div>
</div>
<p class="m-note" style="margin-top:14px">${esc(user.name)} · ${esc(user.job_title)} · <a href="/logout" style="color:#7c3aed">خروج</a></p>`,
  });
}

const TABS = (active, home) => [
  { href: home, icon: icon('home', 23), label: 'الرئيسية', on: active === 'home' },
  { href: home, icon: icon('inbox', 23), label: 'الوارد', on: active === 'list' },
  { href: home, icon: icon('bell', 23), label: 'التنبيهات', on: false },
  { href: home, icon: icon('user', 23), label: 'حسابي', on: false },
];

// The shift column stores a bare adjective; a label needs the noun to read as a phrase.
function shiftLabel(value) {
  const v = String(value || '').trim();
  if (v === 'صباحي') return 'الوردية الصباحية';
  if (v === 'مسائي') return 'الوردية المسائية';
  if (v === 'ليلي') return 'الوردية الليلية';
  return `الوردية ${v}`;
}

export function agentAppPage({ user, portal, act = '', flash = '', error = '' }) {
  const note = flash
    ? `<div class="alert alert-ok" style="margin:0">${esc(flash)}</div>`
    : error
    ? `<div class="alert alert-error" style="margin:0">${esc(error)}</div>`
    : '';

  let body = '';
  if (act === 'reply') {
    body = `${note}
      <form class="m-form" method="post" action="/m/agent/reply">
        <div><label>المحادثة</label>
          <select name="conversation_id" required>
            ${portal.queue.map((c) => `<option value="${c.id}">${esc(c.customer_name)} · ${esc(c.bot_name)}</option>`).join('')}
          </select>
        </div>
        <div><label>الرد</label><textarea name="body" rows="3" required placeholder="أهلاً بيك، هساعدك حالًا"></textarea></div>
        <button class="btn btn-cta" type="submit">إرسال الرد</button>
      </form>`;
  } else if (act === 'mine') {
    body = `${note}
      <div class="m-title">محادثاتي</div>
      ${portal.mine
        .map((c) => `<div class="m-row"><span>${esc(c.customer_name)}</span><span>${esc(c.status)}</span></div>`)
        .join('')}
      <a class="btn btn-cta m-btn" href="/m/agent">رجوع</a>`;
  } else {
    body = `${note}
      <div class="m-title">النهارده</div>
      <div class="m-row"><span>في الانتظار</span><span>${esc(num(portal.queue.length))}</span></div>
      <div class="m-row"><span>محادثاتي</span><span>${esc(num(portal.mine.length))}</span></div>
      <div class="m-row"><span>تم حلها</span><span>${esc(num(portal.resolved))}</span></div>
      <div class="m-row"><span>${esc(shiftLabel(portal.agent.shift))}</span><span class="ltr" dir="ltr">${esc(portal.agent.shift === 'ليلي' ? '12:00 – 8:00' : portal.agent.shift === 'مسائي' ? '4:00 – 12:00' : '8:00 – 4:00')}</span></div>
      <a class="btn btn-cta m-btn" href="/m/agent?act=reply">رد على محادثة</a>
      <a class="btn btn-outline m-btn" href="/m/agent?act=mine">محادثاتي</a>
      <div class="m-title">آخر المحادثات</div>
      ${portal.queue
        .slice(0, 6)
        .map((c) => `<div class="m-row"><span>${esc(c.customer_name)}</span><span>${esc(c.channel)} · ${esc(arClock(c.started_at))}</span></div>`)
        .join('')}`;
  }

  return shell({ title: 'تطبيق الموظف', subtitle: 'موظف الدعم', body, tabs: TABS(act ? 'list' : 'home', '/m/agent'), user });
}

export function clientAppPage({ user, portal, act = '', flash = '', error = '' }) {
  const note = flash
    ? `<div class="alert alert-ok" style="margin:0">${esc(flash)}</div>`
    : error
    ? `<div class="alert alert-error" style="margin:0">${esc(error)}</div>`
    : '';

  let body = '';
  if (act === 'kb') {
    body = `${note}
      <div class="m-title">قاعدة المعرفة</div>
      <div class="m-row"><span>مدخلات منشورة</span><span>${esc(num(portal.kb))}</span></div>
      ${portal.bots
        .map((b) => `<div class="m-row"><span>${esc(b.name)}</span><span>${esc(num(b.conversations))} محادثة</span></div>`)
        .join('')}
      <a class="btn btn-cta m-btn" href="/m/client">رجوع</a>`;
  } else {
    body = `${note}
      <div class="m-title">${esc(portal.client.company)}</div>
      <div class="m-row"><span>بوتاتي</span><span>${esc(num(portal.bots.length))}</span></div>
      <div class="m-row"><span>محادثات الشهر</span><span>${esc(num(portal.totals.conv))}</span></div>
      <div class="m-row"><span>نسبة الحل</span><span>${esc(num(portal.totals.pct || 0))}%</span></div>
      <div class="m-row"><span>${portal.invoice ? 'فاتورة ' + portal.invoice.ref : 'الفواتير'}</span><span>${portal.invoice ? esc(money(portal.invoice.amount)) + ' · ' + esc(portal.invoice.status) : '—'}</span></div>
      <a class="btn btn-cta m-btn" href="/m/client?act=kb">قاعدة المعرفة</a>
      <div class="m-title">آخر المحادثات</div>
      ${portal.convs
        .slice(0, 6)
        .map((c) => `<div class="m-row"><span>${esc(c.customer_name)}</span><span>${esc(c.status)}</span></div>`)
        .join('')}
      <div class="m-title">بوتاتي</div>
      ${portal.bots
        .map((b) => `<div class="m-row"><span>${esc(b.name)}</span><span>${esc(b.status)} · ${esc(num(b.resolved_pct))}%</span></div>`)
        .join('')}`;
  }

  return shell({ title: 'تطبيق العميل', subtitle: 'صاحب البوت', body, tabs: TABS(act ? 'list' : 'home', '/m/client'), user });
}
