import { db, createSchema, run, one, setSetting } from './db.js';
import { hashPassword } from './auth.js';
import { isoDate } from './format.js';

let s = 771203;
const rnd = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
const pick = (a) => a[Math.floor(rnd() * a.length)];
const between = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const day = (off) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + off); return isoDate(d); };
const ts = (off, h = 10, m = 0) => { const d = new Date(); d.setHours(h, m, 0, 0); d.setDate(d.getDate() + off); return d.toISOString(); };

const FIRST = ['أحمد', 'محمود', 'مصطفى', 'كريم', 'هشام', 'شريف', 'عمرو', 'طارق', 'وليد', 'سامح', 'منى', 'سارة', 'نورهان', 'دينا', 'هبة', 'رانيا', 'ياسمين', 'مي', 'أمل', 'فاطمة'];
const LAST = ['عبد الرحمن', 'السيد', 'فؤاد', 'شاكر', 'الشرقاوي', 'منصور', 'حسنين', 'الجندي', 'رمضان', 'الشامي', 'بدوي', 'قنديل', 'سليمان'];
const person = () => `${pick(FIRST)} ${pick(LAST)}`;
const phone = () => `01${pick(['0', '1', '2'])} ${between(200, 999)} ${between(1000, 9999)}`;
const PEOPLE = ['/img/p-1.jpg', '/img/p-2.jpg', '/img/p-3.jpg', '/img/p-4.jpg', '/img/p-5.jpg', '/img/p-6.jpg', '/img/p-7.jpg', '/img/p-8.jpg', '/img/p-9.jpg'];

const CHANNELS = ['واتساب', 'تليجرام', 'ماسنجر', 'إنستجرام', 'الموقع', 'سلاك'];
const PURPOSES = ['متجر إلكتروني', 'حجز مواعيد', 'دعم فني', 'استفسارات الشحن', 'خدمة عملاء', 'تسجيل شكاوى'];

export function seed() {
  createSchema();
  db.exec(`DELETE FROM messages; DELETE FROM conversations; DELETE FROM knowledge; DELETE FROM flows;
    DELETE FROM bots; DELETE FROM integrations; DELETE FROM invoices; DELETE FROM daily_stats;
    DELETE FROM clients; DELETE FROM agents; DELETE FROM users; DELETE FROM settings;`);

  setSetting('brand_name', 'Bot Factory');
  setSetting('support_phone', '0100 662 4488');
  setSetting('footer_note', 'بيانات تجريبية للعرض.');
  setSetting('model', 'BF-Arabic-1');
  setSetting('tone', 'ودود ومختصر');
  setSetting('fallback', 'تحويل لموظف');

  const clientIds = [];
  const COMPANIES = ['متجر النور', 'أوركيد ستور', 'تكنو زون', 'بيت الشاي', 'صيدلية العائلة', 'فاست لوجيستيكس',
    'مطعم الكبابجي', 'جيم باور', 'أكاديمية سكيلز', 'دار الكتب', 'مزرعة خضراء', 'موبايل ماستر', 'استوديو لايت', 'كيدز وورلد'];
  COMPANIES.forEach((c, i) => {
    const res = run('INSERT INTO clients (name, company, phone, email, photo, plan, since) VALUES (?, ?, ?, ?, ?, ?, ?)',
      person(), c, phone(), `client${i + 1}@botfactory.example`, PEOPLE[i % PEOPLE.length],
      pick(['بداية', 'نمو', 'شركة']), day(-between(60, 800)));
    clientIds.push(Number(res.lastInsertRowid));
  });

  const agentIds = [];
  ['أحمد فتحي', 'منى خالد', 'طارق سليم', 'دينا رمزي', 'حسام الدين', 'سلمى عادل'].forEach((n, i) => {
    const res = run('INSERT INTO agents (name, phone, email, shift, photo, resolved, hired_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
      n, phone(), `agent${i + 1}@botfactory.example`,
      ['صباحي', 'مسائي', 'صباحي', 'ليلي', 'مسائي', 'صباحي'][i], PEOPLE[(i + 3) % PEOPLE.length],
      between(60, 420), day(-between(120, 900)));
    agentIds.push(Number(res.lastInsertRowid));
  });

  // ---- bots: conversations sum to exactly 1,940 ----
  const botDefs = [
    { name: 'بوت المتجر', purpose: 'متجر إلكتروني', channel: 'واتساب', conv: 640, pct: 86, sec: 3, photo: '/img/bot-store.jpg' },
    { name: 'بوت الحجز', purpose: 'حجز مواعيد', channel: 'الموقع', conv: 420, pct: 84, sec: 3, photo: '/img/bot-booking.jpg' },
    { name: 'دعم أوركيد', purpose: 'دعم فني', channel: 'تليجرام', conv: 310, pct: 79, sec: 4, photo: '/img/bot-support.jpg' },
    { name: 'مساعد الشحن', purpose: 'استفسارات الشحن', channel: 'ماسنجر', conv: 245, pct: 88, sec: 2, photo: '/img/bot-shipping.jpg' },
    { name: 'بوت الشكاوى', purpose: 'تسجيل شكاوى', channel: 'إنستجرام', conv: 160, pct: 71, sec: 5, photo: '/img/bot-complaints.jpg' },
    { name: 'مساعد المطعم', purpose: 'حجز مواعيد', channel: 'واتساب', conv: 95, pct: 81, sec: 3, photo: '/img/bot-restaurant.jpg' },
    { name: 'بوت الصيدلية', purpose: 'خدمة عملاء', channel: 'الموقع', conv: 70, pct: 77, sec: 4, photo: '/img/bot-pharmacy.jpg' },
  ];
  const botIds = [];
  botDefs.forEach((b, i) => {
    const res = run(`INSERT INTO bots (name, purpose, channel, status, client_id, agent_id, conversations, resolved_pct, response_sec, photo, language, created_at, note)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      b.name, b.purpose, b.channel, i === 6 ? 'متوقف' : 'يعمل', clientIds[i % clientIds.length],
      agentIds[i % agentIds.length], b.conv, b.pct, b.sec, b.photo, 'العربية', day(-between(20, 300)), '');
    botIds.push(Number(res.lastInsertRowid));
  });
  // extra small bots to reach 1,940
  let used = botDefs.reduce((a, b) => a + b.conv, 0);
  let extra = 0;
  while (used < 1940) {
    const conv = Math.min(1940 - used, between(6, 40));
    const res = run(`INSERT INTO bots (name, purpose, channel, status, client_id, agent_id, conversations, resolved_pct, response_sec, photo, language, created_at, note)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      `بوت ${pick(PURPOSES)} ${extra + 1}`, pick(PURPOSES), pick(CHANNELS), 'يعمل',
      pick(clientIds), pick(agentIds), conv, between(68, 90), between(2, 6),
      pick(['/img/bot-store.jpg', '/img/bot-support.jpg', '/img/bot-shipping.jpg']), 'العربية', day(-between(10, 200)), '');
    botIds.push(Number(res.lastInsertRowid));
    used += conv;
    extra++;
  }

  // ---- conversations: 1,940 rows, 82% resolved by the bot ----
  const TOTAL = 1940;
  const RESOLVED = 1591; // 82.0%
  const convIds = [];
  for (let i = 0; i < TOTAL; i++) {
    const bot = one('SELECT * FROM bots WHERE id = ?', botIds[i % botIds.length]);
    const status = i < RESOLVED ? 'مغلق' : i < RESOLVED + 210 ? 'محوّل لموظف' : 'مفتوح';
    const handled = status === 'مغلق' ? 'البوت' : 'موظف';
    const res = run(`INSERT INTO conversations (bot_id, channel, customer_name, customer_photo, last_message, status, sentiment, messages_count, handled_by, started_at, agent_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      bot.id, bot.channel, person(), PEOPLE[i % PEOPLE.length],
      pick(['عايز أعرف سعر الشحن', 'الطلب وصل امتى؟', 'محتاج أغير العنوان', 'في خصم على المنتج ده؟',
        'عايز أحجز ميعاد', 'المنتج وصل تالف', 'شكرًا للمساعدة', 'ممكن أتكلم مع حد؟',
        'عندكم فرع في أسيوط؟', 'أقدر أرجّع الطلب؟']),
      status, pick(['إيجابي', 'محايد', 'سلبي']), between(2, 14), handled,
      ts(-between(0, 13), between(9, 21), pick([0, 15, 30, 45])), status === 'مغلق' ? null : pick(agentIds));
    convIds.push(Number(res.lastInsertRowid));
  }

  // ---- message threads for the most recent 48 conversations ----
  const recent = db.prepare('SELECT * FROM conversations ORDER BY started_at DESC LIMIT 48').all();
  recent.forEach((c) => {
    const script = [
      ['عميل', 'السلام عليكم، عندي استفسار عن طلبي'],
      ['بوت', 'وعليكم السلام، أنا مساعدك الآلي. ممكن رقم الطلب؟'],
      ['عميل', `الطلب رقم ${between(10000, 99999)}`],
      ['بوت', 'تمام، الطلب في مرحلة التجهيز ومتوقع يوصلك خلال 48 ساعة. تحب أتابعلك تاني؟'],
      ['عميل', 'أيوه لو سمحت'],
      ['بوت', 'سجلت المتابعة، وهتوصلك رسالة أول ما يتشحن. في حاجة تانية؟'],
    ];
    if (c.status !== 'مغلق') {
      script.push(['عميل', 'عايز أتكلم مع موظف']);
      script.push(['موظف', 'أهلاً بيك، أنا ${agentName}. هساعدك في الطلب حالًا.']);
    }
    const agentName = one('SELECT name FROM agents WHERE id = ?', c.agent_id || 1)?.name || 'فريق الدعم';
    script.forEach(([role, body], k) => {
      run('INSERT INTO messages (conversation_id, role, body, ts) VALUES (?, ?, ?, ?)',
        c.id, role, body.replace('${agentName}', agentName), ts(0, 10 + k, k * 4));
    });
  });

  // ---- knowledge base ----
  const KB = ['سياسة الاسترجاع', 'مواعيد الشحن', 'طرق الدفع', 'الضمان والصيانة', 'تغيير العنوان', 'إلغاء الطلب',
    'أوقات العمل', 'الخصومات والعروض', 'الشحن للمحافظات', 'المنتجات المتوفرة', 'الفاتورة الضريبية', 'التواصل مع الدعم'];
  for (let i = 0; i < 128; i++) {
    run('INSERT INTO knowledge (bot_id, title, kind, content, hits, updated_at, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
      pick(botIds), `${pick(KB)} — ${pick(['نسخة عامة', 'تفصيل', 'ملخص', 'استثناءات'])}`,
      pick(['سؤال وجواب', 'مقالة', 'ملف PDF', 'جدول']),
      pick(['الإرجاع متاح خلال 14 يوم من الاستلام بشرط وجود الفاتورة والمنتج بحالته الأصلية.',
        'الشحن بيتم خلال 24 ساعة من تأكيد الطلب، والتوصيل من يومين لخمسة أيام عمل.',
        'الدفع متاح كاش عند الاستلام أو فيزا أو محفظة إلكترونية.',
        'الضمان سنة كاملة على الأجهزة، والصيانة في مركز الخدمة المعتمد.']),
      between(0, 940), day(-between(0, 120)), rnd() < 0.92 ? 'منشور' : 'مسودة');
  }

  // ---- flows ----
  const FLOW_NAMES = ['ترحيب وفتح تذكرة', 'تتبع الطلب', 'حجز موعد', 'استرجاع منتج', 'تسجيل شكوى', 'تحويل لموظف', 'عرض المنتجات', 'تأكيد الدفع'];
  for (let i = 0; i < 28; i++) {
    run('INSERT INTO flows (bot_id, name, steps, runs, completion_pct, status, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
      pick(botIds), `${pick(FLOW_NAMES)} ${i + 1}`, between(3, 12), between(40, 2400), between(54, 96),
      rnd() < 0.85 ? 'نشط' : 'مسودة', day(-between(0, 60)));
  }

  // ---- integrations ----
  const INTEGRATIONS = [
    ['واتساب للأعمال', 'قناة محادثة', 'متصل', '/img/ch-whatsapp.jpg'],
    ['تليجرام', 'قناة محادثة', 'متصل', '/img/ch-telegram.jpg'],
    ['ماسنجر', 'قناة محادثة', 'متصل', '/img/ch-messenger.jpg'],
    ['إنستجرام', 'قناة محادثة', 'يحتاج ربط', '/img/ch-instagram.jpg'],
    ['ويدجت الموقع', 'قناة ويب', 'متصل', '/img/ch-web.jpg'],
    ['سلاك', 'فريق داخلي', 'متصل', '/img/ch-slack.jpg'],
    ['شوبيفاي', 'متجر', 'متصل', '/img/ch-shop.jpg'],
    ['جوجل شيتس', 'بيانات', 'غير متصل', '/img/ch-sheets.jpg'],
  ];
  INTEGRATIONS.forEach(([n, k, st, photo]) => {
    run('INSERT INTO integrations (name, kind, status, events, connected_at, photo) VALUES (?, ?, ?, ?, ?, ?)',
      n, k, st, between(120, 8400), st === 'غير متصل' ? null : day(-between(20, 400)), photo);
  });

  // ---- invoices ----
  for (let i = 0; i < 64; i++) {
    const plan = pick(['بداية', 'نمو', 'شركة']);
    const amount = plan === 'بداية' ? 299 : plan === 'نمو' ? 749 : 1490;
    const paid = rnd() < 0.88;
    run('INSERT INTO invoices (ref, client_id, plan, amount, due_day, paid_day, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
      `BF-${5100 + i}`, pick(clientIds), plan, amount, day(-between(0, 180)), paid ? day(-between(0, 175)) : null,
      paid ? 'مدفوع' : pick(['مستحق', 'متأخر']));
  }

  // ---- daily stats: 14 days summing to 1,940 ----
  const weights = [6, 9, 12, 14, 11, 8, 7, 10, 13, 15, 12, 9, 8, 11];
  const wsum = weights.reduce((a, b) => a + b, 0);
  let assigned = 0;
  weights.forEach((w, i) => {
    const conv = i === weights.length - 1 ? 1940 - assigned : Math.round((w / wsum) * 1940);
    assigned += conv;
    run('INSERT INTO daily_stats (day, conversations, resolved, handoffs) VALUES (?, ?, ?, ?)',
      day(-(13 - i)), conv, Math.round(conv * 0.82), Math.round(conv * 0.11));
  });

  // ---- users ----
  const mk = (name, email, pass, role, job, agentId = null, clientId = null, photo = '') =>
    run('INSERT INTO users (name, email, password_hash, role, job_title, phone, photo, agent_id, client_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      name, email, hashPassword(pass), role, job, phone(), photo, agentId, clientId);

  mk('هدى الشرقاوي', 'admin@botfactory.app', 'admin1234', 'admin', 'مديرة المنصة', null, null, '/img/p-4.jpg');
  mk('أحمد فتحي', 'agent@botfactory.app', 'agent1234', 'agent', 'موظف دعم', agentIds[0], null, '/img/p-1.jpg');
  mk('منى خالد', 'client@botfactory.app', 'client1234', 'client', 'صاحبة متجر', null, clientIds[0], '/img/p-6.jpg');
}

if (import.meta.url === `file://${process.argv[1]}`) {
  seed();
  console.log('seeded', one('SELECT count(*) AS n FROM conversations').n, 'conversations');
}
