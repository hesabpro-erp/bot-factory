import { doc, esc, globeIcon } from './layout.js';
import { num } from '../format.js';

const DEMO = [
  { role: 'مديرة المنصة', name: 'هدى الشرقاوي', email: 'admin@botfactory.app', password: 'admin1234', note: 'لوحة التحكم كاملة' },
  { role: 'موظف دعم', name: 'أحمد فتحي', email: 'agent@botfactory.app', password: 'agent1234', note: 'تطبيق الموظف — صندوق الوارد' },
  { role: 'صاحبة متجر', name: 'منى خالد', email: 'client@botfactory.app', password: 'client1234', note: 'تطبيق العميل — بوتاتي' },
];

export function loginPage({ error = '', kpis, next = '' }) {
  const body = `<div class="auth-wrap">
  <section class="auth-side has-photo">
    <div class="brand" style="color:#fff;margin:0;font-size:24px">Bot Factory</div>
    <h2>بوت يرد على عملائك<br />24 ساعة</h2>
    <p>منصة بناء بوتات محادثة على الكمبيوتر والموبايل، بالعربي والإنجليزي.</p>
    <div class="stats">
      <div><b>${esc(num(kpis.conversations))}</b><span>محادثة</span></div>
      <div><b>${esc(num(kpis.resolvedPct))}%</b><span>حل تلقائي</span></div>
      <div><b>${esc(num(kpis.responseSec))} ث</b><span>وقت الرد</span></div>
    </div>
    <p style="font-size:13px;opacity:.85">${esc(num(kpis.bots))} بوت · ${esc(num(kpis.handoffs))} تحويل لموظف</p>
  </section>
  <section class="auth-main">
    <div class="auth-card">
      <h1>تسجيل الدخول</h1>
      <p class="sub">ادخل بحسابك للوصول للوحة التحكم أو تطبيق الموبايل.</p>
      ${error ? `<div class="alert alert-error">${esc(error)}</div>` : ''}
      <form method="post" action="/login">
        ${next ? `<input type="hidden" name="next" value="${esc(next)}" />` : ''}
        <div class="field">
          <label for="email">البريد الإلكتروني</label>
          <input id="email" name="email" type="email" required autocomplete="username" placeholder="admin@botfactory.app" dir="ltr" />
        </div>
        <div class="field">
          <label for="password">كلمة المرور</label>
          <input id="password" name="password" type="password" required autocomplete="current-password" placeholder="••••••••" dir="ltr" />
        </div>
        <button class="btn btn-block" type="submit">دخول</button>
      </form>
      <div class="demo-accounts">
        <h4>حسابات التجربة — اضغط لتعبئة البيانات</h4>
        ${DEMO.map(
          (d) => `<button class="demo-btn" type="button" data-email="${esc(d.email)}" data-pass="${esc(d.password)}">
          <span><b>${esc(d.role)}</b> · ${esc(d.name)}<br /><span style="font-size:12px;color:#64748b">${esc(d.note)}</span></span>
          <small>${esc(d.email)}</small>
        </button>`
        ).join('\n        ')}
      </div>
      <p style="margin-top:14px;font-size:13px;color:#64748b;text-align:center"><a href="/" style="color:#7c3aed">← رجوع للصفحة الرئيسية</a></p>
    </div>
  </section>
</div>
<script>
  document.querySelectorAll('.demo-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.getElementById('email').value = btn.dataset.email;
      document.getElementById('password').value = btn.dataset.pass;
      document.getElementById('password').focus();
    });
  });
</script>`;

  return doc({
    title: 'تسجيل الدخول · Bot Factory',
    description: 'دخول Bot Factory بحساب مديرة النظام أو المندوب أو العميل.',
    body,
  });
}
