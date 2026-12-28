import { doc, publicNav, publicFooter, esc, icon } from './layout.js';
import { num, arDayMonth } from '../format.js';

export function landingPage({ kpis, series, featured, channels }) {
  const body = `${publicNav({ active: 'الرئيسية' })}
<main id="top">
  <section class="hero">
    <div class="hero-inner">
      <div class="hero-copy">
        <h1>بوت يرد على عملائك<br />24 ساعة</h1>
        <p>نظام سهل وسريع على الكمبيوتر والموبايل، بالعربي والإنجليزي.</p>
        <div class="hero-actions">
          <a class="btn btn-cta" href="/login">جرّب دلوقتي</a>
          <a class="btn btn-ghost" href="#bots">شاهد العرض</a>
        </div>
      </div>
      <div class="hero-card">
        <div class="mini-grid">
          <div class="mini-kpi"><div class="v">${num(kpis.conversations)}</div><div class="l">محادثة</div></div>
          <div class="mini-kpi"><div class="v">${num(kpis.resolvedPct)}%</div><div class="l">حل تلقائي</div></div>
          <div class="mini-kpi"><div class="v">${num(kpis.responseSec)} ث</div><div class="l">وقت الرد</div></div>
        </div>
        <div class="aq-bars">
          ${series
            .slice(-12)
            .map((s) => `<span class="${s.alt ? 'alt' : ''}" style="height:${Math.max(12, s.height)}%" title="${esc(arDayMonth(s.day))} · ${esc(num(s.value))} محادثة"></span>`)
            .join('')}
        </div>
      </div>
    </div>
    <div class="hero-phone">
      <div class="phone-mock">
        <div class="phone-screen">
          <div class="phone-head">المحادثات</div>
          <div class="phone-rows">
            ${featured
              .map((b) => `<div class="phone-row"><span>${esc(b.name)}</span><img class="phone-av" src="${esc(b.photo)}" alt="" loading="lazy" /></div>`)
              .join('')}
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="products-strip" id="bots">
    <div class="strip-inner">
      <div class="strip-head"><h2>بوتات شغالة دلوقتي</h2><p>كل بوت بقناته ومعدل حله لأسئلة العملاء.</p></div>
      <div class="strip-cards">
        ${featured
          .map(
            (b) => `<div class="product-card">
          <div class="product-thumb"><img src="${esc(b.photo)}" alt="${esc(b.name)}" loading="lazy" /></div>
          <h4>${esc(b.name)}</h4>
          <div class="sub">${esc(b.channel)} · ${esc(b.purpose)}</div>
          <div class="price">${esc(num(b.conversations))} محادثة · ${esc(num(b.resolved_pct))}%</div>
        </div>`
          )
          .join('')}
      </div>
    </div>
  </section>

  <section class="section" id="conversations" style="padding-top:0">
    <div class="section-head">
      <h2>المحادثات بتيجي من كل قناة</h2>
      <p>واتساب وتليجرام وماسنجر وإنستجرام وويدجت الموقع، كلهم في صندوق واحد.</p>
    </div>
    <div class="cards-3">
      ${channels
        .slice(0, 6)
        .map(
          (c) => `<article class="listing-card">
        <div class="listing-thumb"><img src="${esc(c.photo)}" alt="${esc(c.name)}" loading="lazy" /><span class="tag">${esc(c.kind)}</span></div>
        <div class="listing-body">
          <div class="listing-top"><h3>${esc(c.name)}</h3><span class="chip ${c.status === 'متصل' ? '' : 'amber'}">${esc(c.status)}</span></div>
          <p class="muted">${esc(num(c.events))} حدث متزامن</p>
        </div>
      </article>`
        )
        .join('')}
    </div>
  </section>

  <section class="section" style="padding-top:0">
    <div class="section-head">
      <h2>كل حاجة محتاجها تبني بوت عربي</h2>
      <p>من أول سؤال في قاعدة المعرفة لحد تحويل العميل لموظف بشري.</p>
    </div>
    <div class="feature-grid">
      <div class="feature"><div class="ico">${icon('bot')}</div><h3>باني البوت</h3><p>ابنِ مسار المحادثة خطوة بخطوة، من غير كود، وجرّبه قبل النشر.</p></div>
      <div class="feature"><div class="ico">${icon('book')}</div><h3>قاعدة معرفة</h3><p>ارفع أسئلتك ومقالاتك وملفاتك، والبوت يجاوب منها بالعربي.</p></div>
      <div class="feature"><div class="ico">${icon('inbox')}</div><h3>صندوق وارد</h3><p>كل المحادثات في مكان واحد، وتحويل سلس لموظف لما البوت يحتاج مساعدة.</p></div>
      <div class="feature"><div class="ico">${icon('flow')}</div><h3>مسارات</h3><p>مسارات جاهزة لتتبع الطلب وحجز المواعيد والاسترجاع، بعدد خطوات ونسبة إكمال.</p></div>
      <div class="feature"><div class="ico">${icon('chart')}</div><h3>تحليلات</h3><p>نسبة الحل التلقائي، وقت الرد، وأكتر الأسئلة تكرارًا لكل بوت.</p></div>
      <div class="feature"><div class="ico">${icon('plug')}</div><h3>تكاملات</h3><p>اربط واتساب وتليجرام ومتجرك، وخلّي البيانات تتزامن لوحدها.</p></div>
    </div>
  </section>

  <section class="section" style="padding-top:0">
    <div class="card" style="padding:26px">
      <div class="card-head">
        <h3 style="font-size:20px">المحادثات خلال 14 يوم</h3>
        <span class="muted">${esc(num(series.reduce((a, s) => a + s.value, 0)))} محادثة</span>
      </div>
      <div class="chart" style="height:180px">
        ${series
          .map(
            (s) => `<div class="col"><div class="val">${esc(num(s.value))}</div><div class="bar ${s.alt ? 'bar-alt' : 'bar-main'}" style="height:${Math.max(8, s.height)}%" title="${esc(arDayMonth(s.day))}"></div></div>`
          )
          .join('')}
      </div>
    </div>
  </section>

  <section class="section" id="integrations" style="padding-top:0">
    <div class="section-head"><h2>اربط قنواتك في دقايق</h2><p>كل القنوات بتشتغل على نفس قاعدة المعرفة ونفس المسارات.</p></div>
    <div class="cards-4">
      ${channels
        .slice(0, 4)
        .map(
          (c) => `<div class="mini-card">
        <img src="${esc(c.photo)}" alt="${esc(c.name)}" loading="lazy" />
        <div><strong>${esc(c.name)}</strong><span class="muted">${esc(c.kind)}</span></div>
        <span class="chip ${c.status === 'متصل' ? '' : 'amber'}">${esc(c.status)}</span>
      </div>`
        )
        .join('')}
    </div>
  </section>

  <section class="section" id="pricing" style="padding-top:0">
    <div class="section-head">
      <h2>أسعار على قد حجم المحادثات</h2>
      <p>ابدأ مجانًا 14 يوم، وبعدها اختار الباقة اللي على قد شغلك.</p>
    </div>
    <div class="plans">
      <div class="plan">
        <h3>بداية</h3>
        <div class="price">299 ج<small> / شهريًا</small></div>
        <ul><li>بوت واحد</li><li>قناة واحدة</li><li>500 محادثة شهريًا</li><li>قاعدة معرفة 50 سؤال</li></ul>
        <a class="btn btn-outline" href="/login">ابدأ الآن</a>
      </div>
      <div class="plan highlight">
        <h3>نمو</h3>
        <div class="price">749 ج<small> / شهريًا</small></div>
        <ul><li>5 بوتات</li><li>كل القنوات</li><li>5,000 محادثة شهريًا</li><li>تحويل لموظف وتقارير</li></ul>
        <a class="btn btn-cta" href="/login">ابدأ الآن</a>
      </div>
      <div class="plan">
        <h3>شركة</h3>
        <div class="price">1,490 ج<small> / شهريًا</small></div>
        <ul><li>بوتات غير محدودة</li><li>صلاحيات لكل دور</li><li>محادثات غير محدودة</li><li>دعم أولوية</li></ul>
        <a class="btn btn-outline" href="/login">تواصل معنا</a>
      </div>
    </div>
  </section>

  <section class="section" style="padding-top:0">
    <div class="cta-band">
      <div>
        <h2>جاهز تشغّل بوتك الأول؟</h2>
        <p>ثلاث حسابات تجريبية جاهزة: مديرة المنصة، موظف دعم، وصاحبة متجر.</p>
      </div>
      <a class="btn btn-cta" href="/login">دخول التجربة</a>
    </div>
  </section>
</main>
${publicFooter()}`;

  return doc({
    title: 'Bot Factory · بوت يرد على عملائك 24 ساعة',
    description: 'منصة بناء بوتات محادثة عربية: باني بوت، قاعدة معرفة، صندوق وارد، مسارات، تحليلات وتكاملات مع واتساب وتليجرام ومتجرك.',
    body,
    bodyClass: 'public',
  });
}
