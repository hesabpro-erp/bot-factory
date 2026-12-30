import { adminShell, esc, icon } from './layout.js';
import { money, num, arDate, arWeekday, arDayMonth, todayIso, arClock } from '../format.js';
import { isEn } from '../i18n.js';
import { unit } from '../plural.js';

const GREEN = ['يعمل', 'متصل', 'مغلق', 'مدفوع', 'منشور', 'نشط', 'إيجابي'];
const AMBER = ['مفتوح', 'مستحق', 'مسودة', 'يحتاج ربط', 'محايد', 'محوّل لموظف'];
const RED = ['متوقف', 'متأخر', 'سلبي', 'غير متصل'];
const GREY = ['قيد المراجعة'];

function chip(status) {
  const cls = GREEN.includes(status) ? '' : AMBER.includes(status) ? 'amber' : RED.includes(status) ? 'red' : 'grey';
  return `<span class="chip ${cls}">${esc(status)}</span>`;
}

function kpi(label, value, hint = '') {
  return `<div class="kpi"><div class="l">${esc(label)}</div><div class="v">${esc(value)}</div>${hint ? `<div class="hint">${esc(hint)}</div>` : ''}</div>`;
}

function chart(series, { height = 300 } = {}) {
  const max = Math.max(...series.map((s) => s.value), 1);
  const marks = [0, Math.floor((series.length - 1) / 2), series.length - 1];
  return `<div class="chart" style="height:${height}px">
    ${series
      .map(
        (s) => `<div class="col"><div class="bar bar-main" style="height:${Math.max(6, Math.round((s.value / max) * 100))}%" title="${esc(arDayMonth(s.day))} · ${esc(num(s.value))} محادثة"></div></div>`
      )
      .join('')}
  </div>
  <div class="chart-x mini-axis">${marks.map((i) => `<span>${esc(arDayMonth(series[i].day))}</span>`).join('')}</div>
  <div class="ch-legend"><span><i class="ch-swatch ch-a"></i> محادثات</span></div>`;
}

export function dashboardPage({ user, kpis, series, featured, recent, flash }) {
  const content = `
  <div class="kpi-grid">
    ${kpi('محادثة', num(kpis.conversations), `${num(kpis.open)} مفتوحة دلوقتي`)}
    ${kpi('حل تلقائي', `${num(kpis.resolvedPct)}%`, `${num(kpis.handoffs)} تحويل لموظف`)}
    ${kpi('وقت الرد', `${num(kpis.responseSec)} ث`, `${num(kpis.live)} بوت شغال`)}
  </div>

  <div class="card">
    <div class="card-head"><h3>الأداء خلال 14 يوم</h3><span class="muted">${esc(num(series.reduce((a, s) => a + s.value, 0)))} ${isEn() ? 'conversations in the period' : 'محادثة في الفترة'}</span></div>
    ${chart(series)}
  </div>

  <div class="card">
    <div class="card-head"><h3>آخر النشاط</h3><a class="muted" href="/app/builder">كل البوتات</a></div>
    ${featured
      .map(
        (b) => `<div class="activity-row">
        <div class="name"><span class="cell-icon"><img class="thumb-av" src="${esc(b.photo)}" alt="" loading="lazy" /></span>${esc(b.name)}</div>
        <div class="qty">${esc(num(b.conversations))} محادثة · ${esc(num(b.resolved_pct))}%</div>
        <div><a class="chip" href="/app/builder?id=${b.id}">عرض</a></div>
      </div>`
      )
      .join('')}
  </div>

  <div class="card">
    <div class="card-head"><h3>آخر المحادثات</h3><a class="muted" href="/app/inbox">صندوق الوارد</a></div>
    <div class="table-wrap">
      <table class="data">
        <thead><tr><th>العميل</th><th>البوت</th><th>القناة</th><th>آخر رسالة</th><th>الحالة</th><th>الوقت</th></tr></thead>
        <tbody>
          ${recent
            .map(
              (c) => `<tr>
              <td class="cell-strong">${esc(c.customer_name)}</td>
              <td>${esc(c.bot_name)}</td>
              <td class="cell-muted">${esc(c.channel)}</td>
              <td class="cell-muted">${esc(c.last_message)}</td>
              <td>${chip(c.status)}</td>
              <td class="cell-muted">${esc(arClock(c.started_at))}</td>
            </tr>`
            )
            .join('')}
        </tbody>
      </table>
    </div>
  </div>`;

  return adminShell({ user, title: 'لوحة التحكم', active: '/app', content, flash });
}

export function builderPage({ user, bots, stats, selected, flows, flash, error = '' }) {
  const b = selected;
  const content = `
  <div class="page-actions">
    <a class="btn btn-sm" href="/app/builder/new">${icon('plus', 16)} إضافة بوت</a>
  </div>
  <div class="kpi-grid four">
    ${kpi('بوتات', num(stats.total), `${num(stats.live)} شغال`)}
    ${kpi('محادثات', num(stats.conversations), 'على كل البوتات')}
    ${kpi('متوسط الحل', `${num(stats.resolved)}%`, 'بدون تدخل بشري')}
    ${kpi('متوقف', num(stats.paused), 'محتاج مراجعة')}
  </div>

  <div class="builder-grid">
    <div class="card">
      <div class="card-head"><h3>البوتات</h3><span class="muted">${esc(num(bots.length))}</span></div>
      <div class="bot-list">
        ${bots
          .slice(0, 12)
          .map(
            (x) => `<a class="bot-item ${b && b.id === x.id ? 'on' : ''}" href="/app/builder?id=${x.id}">
          <img src="${esc(x.photo)}" alt="" loading="lazy" />
          <span class="bi-main"><strong>${esc(x.name)}</strong><span class="muted small">${esc(x.channel)} · ${esc(x.client_name)}</span></span>
          ${chip(x.status)}
          <button class="icon-btn danger bot-del" type="button" data-delete="/app/builder/${x.id}/delete" data-name="${esc(x.name)}" title="حذف البوت">${icon('trash', 15)}</button>
        </a>`
          )
          .join('')}
      </div>
    </div>

    <div class="card">
      <div class="card-head"><h3>${b ? esc(b.name) : 'اختار بوت'}</h3>${b ? chip(b.status) : ''}</div>
      ${
        b
          ? `<div class="builder-body">
        <div class="builder-meta">
          <div><span class="muted small">القناة</span><strong>${esc(b.channel)}</strong></div>
          <div><span class="muted small">الغرض</span><strong>${esc(b.purpose)}</strong></div>
          <div><span class="muted small">اللغة</span><strong>${esc(b.language)}</strong></div>
          <div><span class="muted small">المحادثات</span><strong>${esc(num(b.conversations))}</strong></div>
          <div><span class="muted small">نسبة الحل</span><strong>${esc(num(b.resolved_pct))}%</strong></div>
          <div><span class="muted small">وقت الرد</span><strong>${esc(num(b.response_sec))} ث</strong></div>
        </div>
        <h4 class="sub-h">مسار المحادثة</h4>
        <div class="flow-steps">
          ${(flows.length ? flows : [])
            .map(
              (f, i) => `<div class="flow-step"><span class="n">${i + 1}</span><div><strong>${esc(f.name)}</strong><span class="muted small">${esc(num(f.steps))} خطوة · ${esc(num(f.runs))} تشغيل · ${esc(num(f.completion_pct))}% إكمال</span></div>${chip(f.status)}</div>`
            )
            .join('')}
        </div>
      </div>`
          : '<p class="muted" style="padding:18px">اختار بوت من القائمة لعرض تفاصيله ومساره.</p>'
      }
    </div>
  </div>`;

  return adminShell({ user, title: 'باني البوت', active: '/app/builder', content, flash, error });
}

// One pager for every list: previous, next, the page and the number of pages,
// carrying the filters and the language so page 3 of a filtered list stays filtered.
function pager({ page = 1, pageSize = 20, total = 0, filters = {}, base = '' }) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages <= 1) return '';
  const link = (target) => {
    const qs = new URLSearchParams();
    for (const [key, value] of Object.entries(filters)) if (value) qs.set(key, value);
    if (target > 1) qs.set('page', String(target));
    if (isEn()) qs.set('lang', 'en');
    const q = qs.toString();
    return q ? `${base}?${q}` : base;
  };
  const prev = page > 1
    ? `<a class="btn btn-sm btn-outline" href="${link(page - 1)}">${isEn() ? 'Previous' : 'السابق'}</a>`
    : `<span class="btn btn-sm btn-outline" aria-disabled="true" style="opacity:.45;pointer-events:none">${isEn() ? 'Previous' : 'السابق'}</span>`;
  const next = page < pages
    ? `<a class="btn btn-sm btn-outline" href="${link(page + 1)}">${isEn() ? 'Next' : 'التالي'}</a>`
    : `<span class="btn btn-sm btn-outline" aria-disabled="true" style="opacity:.45;pointer-events:none">${isEn() ? 'Next' : 'التالي'}</span>`;
  const label = isEn() ? `Page ${num(page)} of ${num(pages)}` : `صفحة ${num(page)} من ${num(pages)}`;
  return `<div class="pager" style="display:flex;gap:10px;align-items:center;justify-content:center;padding:14px 0">${prev}<span class="muted">${label}</span>${next}</div>`;
}

function resultCount(rows, page = 1, pageSize = 20) {
  const total = rows.total == null ? rows.length : rows.total;
  const shown = rows.length;
  return isEn() ? `showing ${num(shown)} of ${num(total)}` : `بتعرض ${num(shown)} من ${num(total)}`;
}

function totalTitle(rows, forms) {
  const total = rows.total == null ? rows.length : rows.total;
  const word = unit(total, { ...forms, english: isEn() });
  // The dual already means two, so it stands on its own in Arabic.
  return total === 2 && !isEn() ? word : `${num(total)} ${word}`;
}

export function knowledgePage({ user, rows, stats, kind, q, flash, page = 1, pageSize = 40 }) {
  const content = `
  <div class="kpi-grid four">
    ${kpi('مدخلات', num(stats.total), `${num(stats.published)} منشور`)}
    ${kpi('أسئلة وأجوبة', num(stats.faq), 'جاهزة للرد')}
    ${kpi('مرات الاستخدام', num(stats.hits), 'إجابة من القاعدة')}
    ${kpi('بوتات مرتبطة', num(new Set(rows.map((r) => r.bot_id)).size), 'بتستخدم القاعدة')}
  </div>

  <div class="card">
    <div class="card-head"><h3>قاعدة المعرفة · ${esc(totalTitle(rows, { one: 'مقال', two: 'مقالان', few: 'مقالات', many: 'مقال', enOne: 'article', enMany: 'articles' }))}</h3><span class="muted">${esc(resultCount(rows, page, pageSize))}</span></div>
    <form class="filter-bar" method="get" action="/app/knowledge">
      <input name="q" value="${esc(q)}" placeholder="ابحث في العنوان أو المحتوى" />
      <select name="kind"><option value="">كل الأنواع</option>${['سؤال وجواب', 'مقالة', 'ملف PDF', 'جدول'].map((k) => `<option${kind === k ? ' selected' : ''}>${esc(k)}</option>`).join('')}</select>
      <button class="btn btn-sm" type="submit">تطبيق</button>
    </form>
    <div class="table-wrap">
      <table class="data">
        <thead><tr><th>العنوان</th><th>النوع</th><th>البوت</th><th>المحتوى</th><th>الاستخدام</th><th>آخر تحديث</th><th>الحالة</th></tr></thead>
        <tbody>
          ${rows
            .map(
              (r) => `<tr>
              <td class="cell-strong">${esc(r.title)}</td>
              <td class="cell-muted">${esc(r.kind)}</td>
              <td>${esc(r.bot_name)}</td>
              <td class="cell-muted"><span class="clamp">${esc(r.content)}</span></td>
              <td>${esc(num(r.hits))}</td>
              <td class="cell-muted">${esc(arDate(r.updated_at))}</td>
              <td>${chip(r.status)}</td>
            </tr>`
            )
            .join('')}
        </tbody>
      </table>
    </div>
    ${pager({ page, pageSize, total: rows.total || rows.length, filters: { q, kind }, base: '/app/knowledge' })}
  </div>`;

  return adminShell({ user, title: 'قاعدة المعرفة', active: '/app/knowledge', content, flash });
}

export function inboxPage({ user, rows, stats, status, q, thread, flash, sent, page = 1, pageSize = 30 }) {
  const content = `
  <div class="kpi-grid four">
    ${kpi('محادثات', num(stats.total), 'كل القنوات')}
    ${kpi('مفتوحة', num(stats.open), 'محتاجة رد')}
    ${kpi('محوّلة لموظف', num(stats.handoff), 'من البوت')}
    ${kpi('مغلقة', num(stats.closed), 'تم حلها')}
  </div>

  <div class="inbox-grid">
    <div class="card">
      <div class="card-head"><h3>المحادثات · ${esc(totalTitle(rows, { one: 'محادثة', two: 'محادثتان', few: 'محادثات', many: 'محادثة', enOne: 'conversation', enMany: 'conversations' }))}</h3><span class="muted">${esc(resultCount(rows, page, pageSize))}</span></div>
      <form class="filter-bar" method="get" action="/app/inbox">
        <input name="q" value="${esc(q)}" placeholder="ابحث بالاسم أو الرسالة" />
        <select name="status"><option value="">كل الحالات</option>${['مفتوح', 'محوّل لموظف', 'مغلق'].map((s) => `<option${status === s ? ' selected' : ''}>${esc(s)}</option>`).join('')}</select>
        <button class="btn btn-sm" type="submit">تطبيق</button>
      </form>
      <div class="conv-list">
        ${rows
          .map(
            (c) => `<a class="conv-item ${thread && thread.id === c.id ? 'on' : ''}" href="/app/inbox?id=${c.id}${status ? '&status=' + encodeURIComponent(status) : ''}">
          <img src="${esc(c.customer_photo)}" alt="" loading="lazy" />
          <span class="ci-main"><strong>${esc(c.customer_name)}</strong><span class="muted small">${esc(c.last_message)}</span></span>
          <span class="ci-side">${chip(c.status)}<span class="muted small">${esc(arClock(c.started_at))}</span></span>
        </a>`
          )
          .join('')}
      </div>
      ${pager({ page, pageSize, total: rows.total || rows.length, filters: { q, status }, base: '/app/inbox' })}
    </div>

    <div class="card">
      ${
        thread
          ? `<div class="card-head"><h3>${esc(thread.customer_name)}</h3><span class="muted">${esc(thread.bot_name)} · ${esc(thread.channel)}</span></div>
        <div class="thread">
          ${thread.messages
            .map(
              (m) => `<div class="msg ${m.role === 'عميل' ? 'in' : m.role === 'بوت' ? 'bot' : 'out'}">
            <div class="bubble">${esc(m.body)}</div>
            <span class="muted small">${esc(m.role)} · ${esc(arClock(m.ts))}</span>
          </div>`
            )
            .join('')}
        </div>
        <form class="reply-form" method="post" action="/app/inbox/reply">
          <input type="hidden" name="conversation_id" value="${thread.id}" />
          <input name="body" placeholder="اكتب ردك للعميل…" required />
          <button class="btn btn-sm" type="submit">إرسال</button>
        </form>`
          : `<p class="muted" style="padding:18px">اختار محادثة من القائمة لعرض الرسائل والرد عليها.</p>`
      }
    </div>
  </div>`;

  return adminShell({ user, title: 'صندوق الوارد', active: '/app/inbox', content, flash: sent ? 'تم إرسال الرد' : flash });
}

export function flowsPage({ user, rows, stats, flash }) {
  const content = `
  <div class="kpi-grid four">
    ${kpi('مسارات', num(stats.total), `${num(stats.active)} نشط`)}
    ${kpi('تشغيلات', num(stats.runs), 'من كل المسارات')}
    ${kpi('متوسط الإكمال', `${num(stats.completion)}%`, 'للمسار الواحد')}
    ${kpi('بوتات مرتبطة', num(new Set(rows.map((r) => r.bot_id)).size), 'بتستخدم المسارات')}
  </div>

  <div class="cards-3">
    ${rows
      .map(
        (f) => `<article class="flow-card">
      <div class="flow-top"><strong>${esc(f.name)}</strong>${chip(f.status)}</div>
      <div class="muted small">${esc(f.bot_name)} · ${esc(arDate(f.updated_at))}</div>
      <div class="flow-bar"><span style="width:${f.completion_pct}%"></span></div>
      <div class="flow-foot"><span>${esc(num(f.steps))} خطوة</span><span>${esc(num(f.runs))} تشغيل</span><span>${esc(num(f.completion_pct))}%</span></div>
    </article>`
      )
      .join('')}
  </div>`;

  return adminShell({ user, title: 'المسارات', active: '/app/flows', content, flash });
}

export function aiPage({ user, settings, bots, flash }) {
  const content = `
  <div class="grid-2">
    <div class="card">
      <div class="card-head"><h3>إعدادات الذكاء</h3></div>
      <form class="form-stack" method="post" action="/app/ai">
        <label>الموديل<input name="model" value="${esc(settings.model)}" /></label>
        <label>أسلوب الرد<input name="tone" value="${esc(settings.tone)}" /></label>
        <label>لو البوت معرفش يجاوب<select name="fallback"><option${settings.fallback === 'تحويل لموظف' ? ' selected' : ''}>تحويل لموظف</option><option${settings.fallback === 'تسجيل تذكرة' ? ' selected' : ''}>تسجيل تذكرة</option><option${settings.fallback === 'رسالة اعتذار' ? ' selected' : ''}>رسالة اعتذار</option></select></label>
        <label>اللغة الأساسية<input name="language" value="العربية" /></label>
        <button class="btn" type="submit">حفظ الإعدادات</button>
      </form>
    </div>
    <div class="card">
      <div class="card-head"><h3>البوتات وإعداداتها</h3></div>
      <div class="table-wrap">
        <table class="data">
          <thead><tr><th>البوت</th><th>القناة</th><th>اللغة</th><th>الحالة</th></tr></thead>
          <tbody>
            ${bots
              .slice(0, 10)
              .map(
                (b) => `<tr><td class="cell-strong">${esc(b.name)}</td><td class="cell-muted">${esc(b.channel)}</td><td>${esc(b.language)}</td><td>${chip(b.status)}</td></tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>
    </div>
  </div>`;

  return adminShell({ user, title: 'إعدادات الذكاء', active: '/app/ai', content, flash });
}

export function analyticsPage({ user, data, kpis, series, flash }) {
  const maxCh = Math.max(...data.channels.map((c) => c.conversations), 1);
  const content = `
  <div class="kpi-grid four">
    ${kpi('محادثات', num(kpis.conversations), 'في كل القنوات')}
    ${kpi('حل تلقائي', `${num(kpis.resolvedPct)}%`, `${num(kpis.handoffs)} تحويل`)}
    ${kpi('وقت الرد', `${num(kpis.responseSec)} ث`, 'متوسط البوتات')}
    ${kpi('قاعدة المعرفة', num(kpis.kb), 'مدخل معرفة')}
  </div>

  <div class="card">
    <div class="card-head"><h3>المحادثات يوم بيوم</h3><span class="muted">آخر 14 يوم</span></div>
    ${chart(series, { height: 240 })}
  </div>

  <div class="grid-2">
    <div class="card">
      <div class="card-head"><h3>المحادثات لكل قناة</h3></div>
      <div class="agent-bars">
        ${data.channels
          .map(
            (c) => `<div class="agent-bar">
          <span class="nm">${esc(c.channel)}</span>
          <span class="track"><span class="fill" style="width:${Math.round((c.conversations / maxCh) * 100)}%"></span></span>
          <span class="vl">${esc(num(c.conversations))}</span>
          <span class="dl">${esc(num(c.resolved))} محلولة</span>
        </div>`
          )
          .join('')}
      </div>
    </div>
    <div class="card">
      <div class="card-head"><h3>أكتر البوتات استخدامًا</h3></div>
      <div class="table-wrap">
        <table class="data">
          <thead><tr><th>البوت</th><th>العميل</th><th>محادثات</th><th>حل</th><th>رد</th></tr></thead>
          <tbody>
            ${data.topBots
              .map(
                (b) => `<tr><td class="cell-strong">${esc(b.name)}</td><td class="cell-muted">${esc(b.client_name)}</td><td>${esc(num(b.conversations))}</td><td>${esc(num(b.resolved_pct))}%</td><td>${esc(num(b.response_sec))} ث</td></tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>
    </div>
  </div>

  <div class="grid-2">
    <div class="card">
      <div class="card-head"><h3>مشاعر العملاء</h3></div>
      <div class="agent-bars">
        ${data.sentiments
          .map(
            (s) => `<div class="agent-bar">
          <span class="nm">${esc(s.sentiment)}</span>
          <span class="track"><span class="fill alt" style="width:${Math.round((s.n / Math.max(...data.sentiments.map((x) => x.n))) * 100)}%"></span></span>
          <span class="vl">${esc(num(s.n))}</span>
        </div>`
          )
          .join('')}
      </div>
    </div>
    <div class="card">
      <div class="card-head"><h3>التحويلات لكل موظف</h3></div>
      <div class="agent-bars">
        ${data.handoffByAgent
          .map(
            (a) => `<div class="agent-bar">
          <span class="nm">${esc(a.name)}</span>
          <span class="track"><span class="fill" style="width:${Math.round((a.n / Math.max(...data.handoffByAgent.map((x) => x.n))) * 100)}%"></span></span>
          <span class="vl">${esc(num(a.n))}</span>
        </div>`
          )
          .join('')}
      </div>
    </div>
  </div>`;

  return adminShell({ user, title: 'التحليلات', active: '/app/analytics', content, flash });
}

export function integrationsPage({ user, rows, flash }) {
  const connected = rows.filter((r) => r.status === 'متصل').length;
  const content = `
  <div class="kpi-grid">
    ${kpi('تكاملات', num(rows.length), `${num(connected)} متصل`)}
    ${kpi('أحداث متزامنة', num(rows.reduce((a, r) => a + r.events, 0)), 'من كل القنوات')}
    ${kpi('تحتاج ربط', num(rows.filter((r) => r.status !== 'متصل').length), 'محتاجة إعداد')}
  </div>

  <div class="cards-3">
    ${rows
      .map(
        (r) => `<article class="listing-card">
      <div class="listing-thumb"><img src="${esc(r.photo)}" alt="${esc(r.name)}" loading="lazy" /><span class="tag">${esc(r.kind)}</span></div>
      <div class="listing-body">
        <div class="listing-top"><h3>${esc(r.name)}</h3>${chip(r.status)}</div>
        <p class="muted">${esc(num(r.events))} حدث${r.connected_at ? ' · متصل من ' + esc(arDate(r.connected_at)) : ''}</p>
      </div>
    </article>`
      )
      .join('')}
  </div>`;

  return adminShell({ user, title: 'التكاملات', active: '/app/integrations', content, flash });
}

export function billingPage({ user, rows, stats, kpis, flash }) {
  const content = `
  <div class="kpi-grid four">
    ${kpi('محصّل', money(stats.paid), 'من كل الفواتير')}
    ${kpi('مستحق', money(stats.due), 'فواتير مفتوحة')}
    ${kpi('فواتير', num(stats.total), 'على كل العملاء')}
    ${kpi('عملاء', num(kpis.clients), 'مشتركين')}
  </div>

  <div class="card">
    <div class="card-head"><h3>فواتير الاشتراك</h3><span class="muted">آخر ${esc(num(rows.length))} فاتورة</span></div>
    <div class="table-wrap">
      <table class="data">
        <thead><tr><th>الفاتورة</th><th>العميل</th><th>الباقة</th><th>المبلغ</th><th>الاستحقاق</th><th>الدفع</th><th>الحالة</th></tr></thead>
        <tbody>
          ${rows
            .map(
              (i) => `<tr>
              <td class="cell-strong">${esc(i.ref)}</td>
              <td>${esc(i.company)}</td>
              <td class="cell-muted">${esc(i.plan)}</td>
              <td class="money cell-strong">${esc(money(i.amount))}</td>
              <td class="cell-muted">${esc(arDate(i.due_day))}</td>
              <td class="cell-muted">${i.paid_day ? esc(arDate(i.paid_day)) : '—'}</td>
              <td>${chip(i.status)}</td>
            </tr>`
            )
            .join('')}
        </tbody>
      </table>
    </div>
  </div>`;

  return adminShell({ user, title: 'الفواتير', active: '/app/billing', content, flash });
}

function roleLabel(role) {
  return role === 'admin' ? 'مدير' : role === 'agent' ? 'مندوب' : 'عميل';
}

export function adminPage({ user, settings, users, flash, error = '' }) {
  const content = `
  <div class="grid-2">
    <div class="card">
      <div class="card-head"><h3>إعدادات المنصة</h3></div>
      <form class="form-stack" method="post" action="/app/admin">
        <label>اسم المنصة<input name="brand_name" value="${esc(settings.brand_name)}" /></label>
        <label>رقم الدعم<input name="support_phone" value="${esc(settings.support_phone)}" dir="ltr" /></label>
        <button class="btn" type="submit">حفظ الإعدادات</button>
      </form>
    </div>
    <div class="card">
      <div class="card-head"><h3>إضافة حساب</h3><span class="muted">يدخل النظام فوراً</span></div>
      <form class="form-stack" method="post" action="/app/admin/users">
        <label>الاسم<input name="name" required placeholder="اسم الموظف" /></label>
        <label>البريد الإلكتروني<input name="email" type="email" required dir="ltr" placeholder="name@botfactory.app" /></label>
        <label>كلمة المرور<input name="password" type="password" required minlength="6" autocomplete="new-password" /></label>
        <div class="form-row">
          <label>الدور<select name="role"><option value="admin">مدير</option><option value="agent">مندوب</option><option value="client">عميل</option></select></label>
          <label>المسمى الوظيفي<input name="job_title" placeholder="موظف دعم" /></label>
        </div>
        <button class="btn" type="submit">إضافة الحساب</button>
      </form>
    </div>
  </div>

  <div class="card">
    <div class="card-head"><h3>حسابات الدخول</h3><span class="muted">${esc(totalTitle({ length: users.length }, { one: 'حساب', two: 'حسابان', few: 'حسابات', many: 'حساب', enOne: 'account', enMany: 'accounts' }))}</span></div>
    <div class="table-wrap">
      <table class="data">
        <thead><tr><th>الاسم</th><th>البريد</th><th>الدور</th><th></th></tr></thead>
        <tbody>
          ${users
            .map(
              (u) => `<tr>
            <td class="cell-strong">${esc(u.name)}</td>
            <td class="cell-muted" dir="ltr">${esc(u.email)}</td>
            <td>${chip(roleLabel(u.role))} <span class="cell-muted">${esc(u.job_title)}</span></td>
            <td class="cell-actions">${
              u.id === user.id
                ? '<span class="cell-muted small">أنت</span>'
                : `<button class="icon-btn danger" type="button" data-delete="/app/admin/users/${u.id}/delete" data-name="${esc(u.name)}" title="حذف الحساب">${icon('trash', 16)}</button>`
            }</td>
          </tr>`
            )
            .join('')}
        </tbody>
      </table>
    </div>
    <p class="muted small" style="margin-top:12px">لا يمكن حذف الحساب المسجل به الآن، ولا آخر مدير في النظام.</p>
  </div>`;

  return adminShell({ user, title: 'الإدارة', active: '/app/admin', content, flash, error });
}

export function botFormPage({ user, opts, values = {}, error = '' }) {
  const v = (k, d = '') => esc(values[k] ?? d);
  const content = `
  <div class="card">
    <div class="card-head"><h3>بوت جديد</h3><a class="muted" href="/app/builder">رجوع للقائمة</a></div>
    ${error ? `<div class="alert alert-error">${esc(error)}</div>` : ''}
    <form class="form-grid" method="post" action="/app/builder">
      <label class="span2">اسم البوت<input name="name" required value="${v('name')}" placeholder="بوت المتجر" /></label>
      <label>الغرض<select name="purpose">${opts.purposes.map((k) => `<option value="${esc(k)}"${values.purpose === k ? ' selected' : ''}>${esc(k)}</option>`).join('')}</select></label>
      <label>القناة<select name="channel">${opts.channels.map((k) => `<option value="${esc(k)}"${values.channel === k ? ' selected' : ''}>${esc(k)}</option>`).join('')}</select></label>
      <label>العميل<select name="client_id" required>${opts.clients.map((c) => `<option value="${c.id}"${String(values.client_id) === String(c.id) ? ' selected' : ''}>${esc(c.company)}</option>`).join('')}</select></label>
      <label>الموظف المسؤول<select name="agent_id" required>${opts.agents.map((a) => `<option value="${a.id}"${String(values.agent_id) === String(a.id) ? ' selected' : ''}>${esc(a.name)}</option>`).join('')}</select></label>
      <label>الحالة<select name="status">${opts.statuses.map((k) => `<option value="${esc(k)}"${values.status === k ? ' selected' : ''}>${esc(k)}</option>`).join('')}</select></label>
      <label>اللغة الأساسية<select name="language">${opts.languages.map((k) => `<option value="${esc(k)}"${values.language === k ? ' selected' : ''}>${esc(k)}</option>`).join('')}</select></label>
      <label class="span2">صورة البوت<select name="photo">${opts.photos.map((k) => `<option value="${esc(k)}"${values.photo === k ? ' selected' : ''}>${esc(k.split('/').pop())}</option>`).join('')}</select></label>
      <label class="span2">ملاحظات<textarea name="note" rows="3">${v('note')}</textarea></label>
      <div class="form-actions span2">
        <a class="btn btn-outline" href="/app/builder">إلغاء</a>
        <button class="btn" type="submit">حفظ البوت</button>
      </div>
    </form>
  </div>`;
  return adminShell({ user, title: 'بوت جديد', active: '/app/builder', content });
}
