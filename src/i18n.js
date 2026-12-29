// Single source of truth for language: one dictionary module, one template set.
// Arabic is the source language used in the templates; DICT.en maps every visible
// string to English. Nothing in the views is duplicated per language.

const LANGS = ['ar', 'en'];
let LANG = 'ar';
let PATH = '/';

export function setLang(value) {
  LANG = LANGS.includes(String(value || '').toLowerCase()) ? String(value).toLowerCase() : 'ar';
  return LANG;
}
export function getLang() {
  return LANG;
}
export function isEn() {
  return LANG === 'en';
}
export function setPath(p) {
  PATH = p || '/';
}
export function path() {
  return PATH;
}

// lang from cookie, then ?lang=, then default ar
export function langFromRequest(req, url) {
  const cookies = parseCookies(req.headers.cookie || '');
  const q = url ? url.searchParams.get('lang') : null;
  if (q && LANGS.includes(q.toLowerCase())) return q.toLowerCase();
  if (cookies.lang && LANGS.includes(cookies.lang.toLowerCase())) return cookies.lang.toLowerCase();
  return 'ar';
}

export function parseCookies(header) {
  const out = {};
  for (const part of String(header || '').split(';')) {
    const i = part.indexOf('=');
    if (i > -1) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}

export function langCookie(lang) {
  return `lang=${lang}; Path=/; Max-Age=${60 * 60 * 24 * 365}; SameSite=Lax`;
}

// Link that flips the language and keeps the visitor on the same page.
export function switchUrl(lang) {
  const base = PATH || '/';
  const sep = base.includes('?') ? '&' : '?';
  return `${base}${sep}lang=${lang}`;
}

export const DICT = {
  "العربية": "العربية",
  ar: {},
  en: {
  "يناير": "January",
  "فبراير": "February",
  "مارس": "March",
  "أبريل": "April",
  "مايو": "May",
  "يونيو": "June",
  "يوليو": "July",
  "أغسطس": "August",
  "سبتمبر": "September",
  "أكتوبر": "October",
  "نوفمبر": "November",
  "ديسمبر": "December",
  "الأحد": "Sunday",
  "الاثنين": "Monday",
  "الثلاثاء": "Tuesday",
  "الأربعاء": "Wednesday",
  "الخميس": "Thursday",
  "الجمعة": "Friday",
  "السبت": "Saturday",
  "ص": "AM",
  "م": "m²",
  "شهر": "month",
  "شهور": "months",
  "شهريًا": "monthly",
  "الرئيسية": "Home",
  "لوحة التحكم": "Dashboard",
  "تسجيل الدخول": "Sign in",
  "تسجيل الخروج": "Sign out",
  "خروج": "Sign out",
  "دخول": "Sign in",
  "الإدارة": "Admin",
  "التقارير": "Reports",
  "البحث": "Search",
  "الإعدادات": "Settings",
  "حسابي": "Account",
  "التنبيهات": "Alerts",
  "الكل": "All",
  "رجوع": "Back",
  "حفظ": "Save",
  "حفظ الإعدادات": "Save settings",
  "إلغاء": "Cancel",
  "حذف": "Delete",
  "إضافة": "Add",
  "تعديل": "Edit",
  "جديد": "New",
  "إضافة جديد": "Add new",
  "الاسم": "Name",
  "البريد": "Email",
  "البريد الإلكتروني": "Email",
  "كلمة المرور": "Password",
  "الهاتف": "Phone",
  "الدور": "Role",
  "الحالة": "Status",
  "التاريخ": "Date",
  "النوع": "Type",
  "السعر": "Price",
  "التكلفة": "Cost",
  "الملاحظات": "Notes",
  "ملاحظات": "Notes",
  "الوصف": "Description",
  "الدعم": "Support",
  "المنصة": "Platform",
  "المكتب": "Office",
  "المدينة": "City",
  "العنوان": "Title",
  "مدفوع": "Paid",
  "ساري": "Active",
  "منجز": "Done",
  "نشط": "Active",
  "متاحة": "Available",
  "تم": "Done",
  "مستحق": "Due",
  "قيد التجديد": "Renewing",
  "مجدول": "Scheduled",
  "محجوزة": "Reserved",
  "جاري": "In progress",
  "تم التواصل": "Contacted",
  "متأخر": "Overdue",
  "ملغي": "Cancelled",
  "مفقود": "Lost",
  "منتهي": "Expired",
  "منتهية": "Ended",
  "عاجل": "Urgent",
  "مستعجل": "Urgent",
  "تحت الصيانة": "Under maintenance",
  "مفتوح": "Open",
  "عادي": "Normal",
  "مهم": "High",
  "مؤجرة": "Rented",
  "معاينة": {
  "plain": "Viewing",
  "one": "viewing",
  "other": "viewings"
  },
  "عقد": "Contract",
  "جاري التنفيذ": "In progress",
  "منجز ": "Done",
  "تطبيق": "App",
  "ابحث": "Search",
  "كل الأنواع": "All types",
  "كل الحالات": "All statuses",
  "كل المدن": "All cities",
  "نتيجة": {
  "one": "result",
  "other": "results"
  },
  "صف": {
  "one": "row",
  "other": "rows"
  },
  "وحدة": {
  "plain": "Units",
  "one": "unit",
  "other": "units"
  },
  "موعد": {
  "one": "appointment",
  "other": "appointments"
  },
  "غرف": "rooms",
  "حمام": "bath",
  "م²": "m²",
  "م ·": "m² ·",
  "م في": "m² in",
  "معاينات": "Viewings",
  "عملاء": "Clients",
  "عملاء محتملون": "Leads",
  "مندوب": "Agent",
  "المندوب": "Agent",
  "عميل": "Client",
  "العميل": "Client",
  "مستأجر": "Tenant",
  "المستأجر": "Tenant",
  "ملاك": "Owners",
  "الملاك": "Owners",
  "الوظيفة": "Job",
  "الأولوية": "Priority",
  "الفريق": "Team",
  "الكود": "Code",
  "كود": "Code",
  "الوحدة": "Unit",
  "الوحدات": "Units",
  "العقود": "Contracts",
  "العقد": "Contract",
  "المستأجرون": "Tenants",
  "العقارات": "Listings",
  "المواعيد": "Appointments",
  "الصيانة": "Maintenance",
  "العمولة": "Commission",
  "العملاء المحتملون": "Leads",
  "المرحلة": "Stage",
  "المصدر": "Source",
  "الميزانية": "Budget",
  "الاهتمام": "Interest",
  "الساعة": "Time",
  "اليوم": "Day",
  "الطلب": "Order",
  "الإيجار": "Rent",
  "إيجار": "Rent",
  "بيع": "Sale",
  "للإيجار": "For rent",
  "للبيع": "For sale",
  "الأسعار": "Pricing",
  "الصفحة غير موجودة": "Page not found",
  "حدث خطأ غير متوقع": "Something went wrong",
  "البيانات": "Data",
  "الاسم الكامل": "Full name",
  "الكل ": "All ",
  "عربي": "العربية",
  "حسابات التجربة": "Demo accounts",
  "حسابات الدخول": "Sign-in accounts",
  "اضغط لتعبئة البيانات": "Click to fill the form",
  "رجوع للصفحة الرئيسية": "Back to the home page",
  "تأكيد الحذف": "Confirm delete",
  "هل أنت متأكد من": "Are you sure you want to delete",
  "هل أنت متأكد من حذف": "Are you sure you want to delete",
  "؟": "?",
  "هذا الإجراء لا يمكن التراجع عنه.": "This action cannot be undone.",
  "تأكيد": "Confirm",
  "أنت": "You",
  "حساب": {
  "plain": "Accounts",
  "one": "account",
  "other": "accounts"
  },
  "المسمى الوظيفي": "Job title",
  "يدخل النظام فوراً": "Signs in immediately",
  "إضافة حساب": "Add account",
  "إضافة الحساب": "Add account",
  "حذف الحساب": "Delete account",
  "لا يمكنك حذف حسابك الحالي": "You cannot delete the account you are signed in with",
  "لا يمكن حذف آخر مدير في النظام": "The last remaining administrator cannot be deleted",
  "لا يمكن حذف الحساب المسجل به الآن، ولا آخر مدير في النظام.": "You cannot delete the account you are signed in with, or the last administrator.",
  "البريد مستخدم بالفعل": "That email is already in use",
  "كلمة المرور قصيرة": "Password is too short",
  "الاسم والبريد الإلكتروني مطلوبين": "Name and email are required",
  "كلمة المرور لازم 6 حروف على الأقل": "Password must be at least 6 characters",
  "تمت إضافة الحساب": "Account added",
  "تم حذف الحساب": "Account deleted",
  "الحساب غير موجود": "Account not found",
  "اسم الموظف": "Staff name",
  "اسم الموظف ": "Staff name",
  "مدير": "Admin",
  "أنت ": "You",
  "الحساب": "Account",
  "لا يمكن": "You cannot",
  "رجوع للقائمة": "Back to list",
  "للقائمة": "to the list",
  "صورة": "Image",
  "جدول": "Table",
  "تحدث معنا": "Talk to us",
  "رقم": "number",
  "الشهر": "month",
  "في": "in",
  "من": "from",
  "عرض": "View",
  "حلها": "Resolved",
  "الموظف المسؤول": "Assigned agent",
  "دلوقتي": "now",
  "منذ": "since",
  "تم حلها": "Resolved",
  "الوردية الصباحية": "Morning shift",
  "الوردية المسائية": "Evening shift",
  "الوردية الليلية": "Night shift",
  "هدى الشرقاوي": "Hoda El Sharkawy",
  "أحمد فتحي": "Ahmed Fathy",
  "منى خالد": "Mona Khaled",
  "سلمى عادل": "Salma Adel",
  "أحمد": "Ahmed",
  "أمل": "Amal",
  "سارة": "Sara",
  "رانيا": "Rania",
  "دينا": "Dina",
  "دينا رمزي": "Dina Ramzy",
  "سامح": "Sameh",
  "سليمان": "Soliman",
  "شريف": "Sherif",
  "طارق": "Tarek",
  "طارق سليم": "Tarek Selim",
  "عبد الرحمن": "Abdelrahman",
  "عمرو": "Amr",
  "فؤاد": "Fouad",
  "فاطمة": "Fatma",
  "كريم": "Karim",
  "محمود": "Mahmoud",
  "مصطفى": "Mostafa",
  "منصور": "Mansour",
  "منى": "Mona",
  "مي": "Mai",
  "نورهان": "Nourhan",
  "هبة": "Heba",
  "هشام": "Hisham",
  "وليد": "Walid",
  "ياسمين": "Yasmine",
  "حسام الدين": "Hossam El Din",
  "حسنين": "Hassanein",
  "رمضان": "Ramadan",
  "شاكر": "Shaker",
  "السيد": "El Sayed",
  "الشامي": "El Shamy",
  "الجندي": "El Gendy",
  "قنديل": "Kandil",
  "بدوي": "Badawy",
  "الشرقاوي": "El Sharkawy",
  "أوركيد ستور": "Orchid Store",
  "أكاديمية سكيلز": "Skills Academy",
  "تكنو زون": "Techno Zone",
  "بيت الشاي": "Tea House",
  "دار الكتب": "Dar El Kotob",
  "فاست لوجيستيكس": "Fast Logistics",
  "كيدز وورلد": "Kids World",
  "متجر النور": "El Nour Store",
  "مزرعة خضراء": "Green Farm",
  "مطعم الكبابجي": "El Kababgy Restaurant",
  "صيدلية العائلة": "Family Pharmacy",
  "جيم باور": "Gym Power",
  "موبايل ماستر": "Mobile Master",
  "استوديو لايت": "Light Studio",
  "بوت المتجر": "Store bot",
  "بوت الحجز": "Booking bot",
  "بوت الشكاوى": "Complaints bot",
  "بوت الصيدلية": "Pharmacy bot",
  "مساعد الشحن": "Shipping assistant",
  "مساعد المطعم": "Restaurant assistant",
  "واتساب": "WhatsApp",
  "واتساب للأعمال": "WhatsApp Business",
  "تليجرام": "Telegram",
  "ماسنجر": "Messenger",
  "إنستجرام": "Instagram",
  "ويدجت الموقع": "Website widget",
  "قناة ويب": "Web channel",
  "سلاك": "Slack",
  "جوجل شيتس": "Google Sheets",
  "شوبيفاي": "Shopify",
  "متصل": "Connected",
  "غير متصل": "Disconnected",
  "تحتاج ربط": "Needs setup",
  "يحتاج ربط": "Needs setup",
  "شغال": "live",
  "يعمل": "Live",
  "متوقف": "Paused",
  "قيد المراجعة": "In review",
  "مسودة": "Draft",
  "منشور": "Published",
  "مغلق": "Closed",
  "مفتوحة": "Open",
  "مغلقة": "Closed",
  "محوّل لموظف": "Handed off",
  "محوّلة لموظف": "Handed off",
  "محلولة": "Resolved",
  "في الانتظار": "Waiting",
  "محتاجة رد": "Needs reply",
  "محتاجة إعداد": "Needs setup",
  "محتاج مراجعة": "Needs review",
  "جاهزة للرد": "Ready",
  "مشتركين": "Subscribers",
  "سؤال وجواب": "Q&A",
  "أسئلة وأجوبة": "Q&A",
  "مقالة": "Article",
  "ملف PDF": "PDF file",
  "ملخص": "Summary",
  "فريق داخلي": "In-house team",
  "فريق الدعم": "Support team",
  "صباحي": "Morning",
  "مسائي": "Evening",
  "ليلي": "Night",
  "العربية": "Arabic",
  "إيجابي": "Positive",
  "سلبي": "Negative",
  "محايد": "Neutral",
  "تحويل لموظف": "handed off to an agent",
  "حل تلقائي": "Auto-resolved",
  "بدون تدخل بشري": "No human handoff",
  "ودود ومختصر": "Friendly and brief",
  "خدمة عملاء": "Customer service",
  "باني البوت": "Bot builder",
  "قاعدة المعرفة": "Knowledge base",
  "قاعدة معرفة": "Knowledge base",
  "صندوق الوارد": "Inbox",
  "صندوق وارد": "Inbox",
  "الوارد": "Inbox",
  "المسارات": "Flows",
  "مسارات": "Flows",
  "إعدادات الذكاء": "AI settings",
  "التحليلات": "Analytics",
  "تحليلات": "Analytics",
  "التكاملات": "Integrations",
  "تكاملات": "Integrations",
  "الفواتير": "Invoices",
  "فواتير": "Invoices",
  "فواتير الاشتراك": "Subscription invoices",
  "البوتات": "Bots",
  "بوتات": "Bots",
  "البوتات وإعداداتها": "Bots and settings",
  "بوتاتي": "My bots",
  "المحادثات": "Conversations",
  "محادثات": "Conversations",
  "محادثاتي": "My conversations",
  "المحادثة": "Conversation",
  "بوت": {
  "plain": "Bots",
  "one": "bot",
  "other": "bots"
  },
  "بوت ·": "bot ·",
  "البوت": "Bot",
  "بوت واحد": "One bot",
  "بوت شغال": "Live bot",
  "بوتات مرتبطة": "Connected bots",
  "بوتات غير محدودة": "Unlimited bots",
  "آخر": "Last",
  "آخر 14 يوم": "Last 14 days",
  "كل الحقوق محفوظة.": "All rights reserved.",
  "محادثة في الفترة": "conversations in the period",
  "محادثات": "Conversations",
  "آخر المحادثات": "Recent conversations",
  "آخر النشاط": "Recent activity",
  "آخر تحديث": "Last updated",
  "آخر رسالة": "Last message",
  "أحداث متزامنة": "synced events",
  "حدث متزامن": "synced event",
  "أكتر البوتات استخدامًا": "Most used bots",
  "الأداء خلال 14 يوم": "Last 14 days",
  "المحادثات خلال 14 يوم": "Conversations in 14 days",
  "المحادثات لكل قناة": "Conversations by channel",
  "المحادثات يوم بيوم": "Conversations day by day",
  "المحادثات بتيجي من كل قناة": "Conversations arrive from every channel",
  "كل بوت بقناته ومعدل حله لأسئلة العملاء.": "Every bot with its channel and how often it answers customers on its own.",
  "بوتات شغالة دلوقتي": "Bots running now",
  "اختيار بوت": "Pick a bot",
  "اختار بوت": "Pick a bot",
  "اختار بوت من القائمة لعرض تفاصيله ومساره.": "Pick a bot from the list to see its details and flow.",
  "اختار محادثة من القائمة لعرض الرسائل والرد عليها.": "Pick a conversation to read the messages and reply.",
  "اختار محادثة واكتب رد": "Pick a conversation and write a reply",
  "اكتب ردك للعميل": "Write your reply to the customer",
  "إرسال الرد": "Send reply",
  "إرسال": "Send",
  "الرد": "Reply",
  "رد": "Reply",
  "رد على محادثة": "Reply to a conversation",
  "تم إرسال الرد": "Reply sent",
  "من البوت": "From the bot",
  "موظف": "Agent",
  "موظف دعم": "Support agent",
  "موظف الدعم": "Support agent",
  "الموديل": "Model",
  "أسلوب الرد": "Reply style",
  "اللغة الأساسية": "Primary language",
  "لو البوت معرفش يجاوب": "If the bot cannot answer",
  "باني بوت": "Bot builder",
  "ابنِ مسار المحادثة خطوة بخطوة، من غير كود، وجرّبه قبل النشر.": "Build the conversation flow step by step, without code, and test it before publishing.",
  "مسارات جاهزة لتتبع الطلب وحجز المواعيد والاسترجاع، بعدد خطوات ونسبة إكمال.": "Ready-made flows for order tracking, booking and returns, with step counts and completion rates.",
  "خطوة": "Step",
  "خطوة ·": "step ·",
  "بداية": "Start",
  "تشغيل": "Run",
  "تشغيل ·": "runs ·",
  "تشغيلات": "Runs",
  "مرات الاستخدام": "Runs",
  "متوسط الإكمال": "Avg. completion",
  "من كل المسارات": "Across all flows",
  "للمسار الواحد": "per flow",
  "إكمال": "completion",
  "ترحيب وفتح تذكرة": "Greeting and ticket opening",
  "تتبع الطلب": "Order tracking",
  "تسجيل شكاوى": "Log a complaint",
  "تسجيل شكوى": "Log a complaint",
  "حجز موعد": "Book an appointment",
  "حجز مواعيد": "Appointment booking",
  "استرجاع منتج": "Product return",
  "تغيير العنوان": "Change address",
  "عرض المنتجات": "Show products",
  "استفسارات الشحن": "Shipping questions",
  "الاستخدام": "Usage",
  "ابحث في العنوان أو المحتوى": "Search title or content",
  "مدخل معرفة": "Knowledge entry",
  "مدخلات": "Entries",
  "مدخلات منشورة": "Published entries",
  "المحتوى": "Content",
  "الغرض": "Purpose",
  "القناة": "Channel",
  "اللغة": "Language",
  "الباقة": "Plan",
  "المبلغ": "Amount",
  "الاستحقاق": "Due",
  "الدفع": "Payment",
  "الفاتورة": "Invoice",
  "الفاتورة الضريبية": "Tax invoice",
  "طرق الدفع": "Payment methods",
  "فواتير مفتوحة": "Open invoices",
  "محصّل": "Collected",
  "من كل الفواتير": "Of all invoices",
  "نسبة الحل": "Resolution rate",
  "نسبة الحل التلقائي، وقت الرد، وأكتر الأسئلة تكرارًا لكل بوت.": "Auto-resolution rate, response time and the most frequent questions for each bot.",
  "وقت الرد": "Response time",
  "متوسط الحل": "Avg. resolution",
  "متوسط البوتات": "Bots average",
  "مشاعر العملاء": "Customer sentiment",
  "التحويلات لكل موظف": "Handoffs per agent",
  "نمو": "Growth",
  "على كل البوتات": "Across all bots",
  "على كل العملاء": "Across all clients",
  "من كل القنوات": "Across all channels",
  "كل القنوات": "All channels",
  "كل البوتات": "All bots",
  "حدث": "event",
  "حل": "resolved",
  "تحويل": "handoff",
  "ث": "s",
  "ساعة": "hour",
  "بوت يرد على عملائك": "A bot that answers your customers",
  "بوت يرد على عملائك 24 ساعة": "A bot that answers your customers 24/7",
  "24 ساعة": "24/7",
  "منصة بناء بوتات محادثة على الكمبيوتر والموبايل، بالعربي والإنجليزي.": "A chatbot platform for desktop and mobile, in Arabic and English.",
  "منصة بناء بوتات محادثة عربية: باني بوت بالسحب والإفلات، قاعدة معرفة، صندوق وارد للموظفين، مسارات، تحليلات وتكاملات.": "Arabic chatbot platform: drag-and-drop builder, knowledge base, team inbox, flows, analytics and integrations.",
  "منصة بناء بوتات محادثة عربية: باني بوت، قاعدة معرفة، صندوق وارد، مسارات، تحليلات وتكاملات مع واتساب وتليجرام ومتجرك.": "Arabic chatbot platform: builder, knowledge base, inbox, flows, analytics and integrations with WhatsApp, Telegram and your store.",
  "شاهد العرض": "See it working",
  "جاهز تشغّل بوتك الأول؟": "Ready to run your first bot?",
  "ثلاث حسابات تجريبية جاهزة: مديرة المنصة، موظف دعم، وصاحبة متجر.": "Three demo accounts are ready: platform admin, support agent and store owner.",
  "كل حاجة محتاجها تبني بوت عربي": "Everything you need to build an Arabic bot",
  "من أول سؤال في قاعدة المعرفة لحد تحويل العميل لموظف بشري.": "From the first knowledge-base answer to handing the customer to a human agent.",
  "اربط قنواتك في دقايق": "Connect your channels in minutes",
  "اربط واتساب وتليجرام ومتجرك، وخلّي البيانات تتزامن لوحدها.": "Connect WhatsApp, Telegram and your store, and let the data sync itself.",
  "ارفع أسئلتك ومقالاتك وملفاتك، والبوت يجاوب منها بالعربي.": "Upload your questions, articles and files, and the bot answers from them in Arabic.",
  "كل المحادثات في مكان واحد، وتحويل سلس لموظف لما البوت يحتاج مساعدة.": "Every conversation in one place, with a smooth handoff when the bot needs help.",
  "كل القنوات بتشتغل على نفس قاعدة المعرفة ونفس المسارات.": "All channels share the same knowledge base and the same flows.",
  "واتساب وتليجرام وماسنجر وإنستجرام وويدجت الموقع، كلهم في صندوق واحد.": "WhatsApp, Telegram, Messenger, Instagram and the website widget, all in one inbox.",
  "تحويل لموظف وتقارير": "Agent handoff and reports",
  "محادثات غير محدودة": "Unlimited conversations",
  "قاعدة معرفة 50 سؤال": "50-question knowledge base",
  "دعم أولوية": "Priority support",
  "صلاحيات لكل دور": "Role permissions",
  "محادثة شهريًا": "conversation a month",
  "قناة واحدة": "One channel",
  "منصة": "Platform",
  "إعدادات المنصة": "Platform settings",
  "اسم المنصة": "Platform name",
  "حسابات التجربة: admin": "Demo accounts: admin",
  "تم حفظ الإعدادات": "Settings saved",
  "تم حفظ إعدادات الذكاء": "AI settings saved",
  "دخول Bot Factory بحساب مديرة النظام أو المندوب أو العميل.": "Sign in to Bot Factory as the platform admin, a support agent or a store owner.",
  "ادخل بحسابك للوصول للوحة التحكم أو تطبيق الموبايل.": "Sign in to reach the dashboard or the mobile app.",
  "البريد الإلكتروني أو كلمة المرور غير صحيحة": "Wrong email or password",
  "بيانات تجريبية للعرض.": "Demo data for preview.",
  "لوحة التحكم كاملة": "Full dashboard",
  "تطبيق الموظف — صندوق الوارد": "Agent app: the inbox",
  "تطبيق العميل — بوتاتي": "Client app: my bots",
  "مديرة المنصة": "Platform admin",
  "صاحبة متجر": "Store owner",
  "تطبيق الموظف": "Agent app",
  "تطبيق العميل": "Client app",
  "دليل الاستخدام": "User guide",
  "الأسئلة الشائعة": "FAQ",
  "سياسة الإلغاء": "Cancellation policy",
  "سياسة الاسترجاع": "Return policy",
  "تواصل معنا": "Talk to us",
  "التجمع الخامس، القاهرة": "Fifth Settlement, Cairo",
  "الموقع": "Location",
  "الوقت": "Time",
  "النهارده": "Today",
  "الطلب رقم": "Order number",
  "السلام عليكم، عندي استفسار عن طلبي": "Hello, I have a question about my order",
  "أهلاً بيك، أنا": "Welcome, I am",
  "أهلاً بيك، هساعدك حالًا": "Welcome, I will help you right away",
  "هساعدك في الطلب حالًا.": "I will look into the order right away.",
  "ممكن أتكلم مع حد؟": "Can I speak to someone?",
  "وعليكم السلام، أنا مساعدك الآلي. ممكن رقم الطلب؟": "Hello, I am your virtual assistant. Can I have the order number?",
  "عايز أتكلم مع موظف": "I want to talk to an agent",
  "عايز أحجز ميعاد": "I want to book an appointment",
  "عايز أعرف سعر الشحن": "I want to know the shipping cost",
  "محتاج أغير العنوان": "I need to change the address",
  "تمام، الطلب في مرحلة التجهيز ومتوقع يوصلك خلال 48 ساعة. تحب أتابعلك تاني؟": "Your order is being prepared and should reach you within 48 hours. Would you like me to follow up?",
  "سجلت المتابعة، وهتوصلك رسالة أول ما يتشحن. في حاجة تانية؟": "Follow-up logged. You will get a message as soon as it ships. Anything else?",
  "أيوه لو سمحت": "Yes please",
  "شكرًا للمساعدة": "Thanks for the help",
  "الطلب وصل امتى؟": "When will the order arrive?",
  "أقدر أرجّع الطلب؟": "Can I return the order?",
  "في خصم على المنتج ده؟": "Is there a discount on this product?",
  "عندكم فرع في أسيوط؟": "Do you have a branch in Assiut?",
  "المنتج وصل تالف": "The product arrived damaged",
  "تأكيد الدفع": "Confirm payment",
  "إلغاء الطلب": "Cancel the order",
  "إجابة من القاعدة": "Answer from the knowledge base",
  "الإرجاع متاح خلال 14 يوم من الاستلام بشرط وجود الفاتورة والمنتج بحالته الأصلية.": "Returns are accepted within 14 days of delivery, with the invoice and the product in its original condition.",
  "الدفع متاح كاش عند الاستلام أو فيزا أو محفظة إلكترونية.": "Payment is available as cash on delivery, Visa or e-wallet.",
  "الشحن بيتم خلال 24 ساعة من تأكيد الطلب، والتوصيل من يومين لخمسة أيام عمل.": "Shipping happens within 24 hours of order confirmation, with delivery in two to five working days.",
  "الضمان سنة كاملة على الأجهزة، والصيانة في مركز الخدمة المعتمد.": "Devices carry a full one-year warranty, serviced at the authorised centre.",
  "الشحن للمحافظات": "Shipping to governorates",
  "الخصومات والعروض": "Discounts and offers",
  "الضمان والصيانة": "Warranty and service",
  "المنتجات المتوفرة": "Available products",
  "أوقات العمل": "Working hours",
  "استثناءات": "Exceptions",
  "رسالة اعتذار": "Apology message",
  "تسجيل تذكرة": "Log a ticket",
  "بيانات": "Details",
  "تفصيل": "Detail",
  "دعم فني": "Technical support",
  "دعم أوركيد": "Orchid support",
  "شركة": "Company",
  "متجر": "Store",
  "متجر إلكتروني": "Online store",
  "صاحب البوت": "Bot owner",
  "مواعيد الشحن": "Shipping times",
  "قناة محادثة": "Conversation channel",
  "قناة": "Channel",
  "محادثة": {
  "plain": "Conversations",
  "one": "conversation",
  "other": "conversations"
  },
  "نسخة عامة": "Public copy",
  "نسخة": "copy",
  "عامة": "public",
  "متزامن": "synced",
  "فاتورة": {
  "plain": "Invoice",
  "one": "invoice",
  "other": "invoices"
  },
  "مسار": "Flow",
  "اسم": "Name",
  "الوردية": "Shift",
  "بتستخدم": "using",
  "بتستخدم القاعدة": "Using the knowledge base",
  "التواصل مع الدعم": "Contact support",
  "نظام سهل وسريع على الكمبيوتر والموبايل، بالعربي والإنجليزي.": "A fast, simple system on desktop and mobile, in Arabic and English.",
  "المنصة بتشتغل على الكمبيوتر والموبايل، وبتتفصل على فريقك بكل صلاحياتك.": "It runs on desktop and mobile, set up for your team with your own permissions.",
  "منصة بناء بوتات محادثة عربية: باني بوت، قاعدة معرفة، صندوق وارد للموظفين، مسارات، تحليلات وتكاملات.": "Arabic chatbot platform: bot builder, knowledge base, team inbox, flows, analytics and integrations.",
  "منصة بناء بوتات محادثة عربية": "Arabic chatbot platform",
  "باني بوت، قاعدة معرفة، صندوق وارد للموظفين، مسارات، تحليلات وتكاملات": "bot builder, knowledge base, team inbox, flows, analytics and integrations",
  "إضافة بوت": "Add bot",
  "بوت جديد": "New bot",
  "حفظ البوت": "Save bot",
  "تمت إضافة البوت": "Bot added",
  "تم حذف البوت": "Bot deleted",
  "حذف البوت": "Delete bot",
  "اسم البوت": "Bot name",
  "اسم البوت والعميل مطلوبين": "Bot name and client are required",
  "صورة البوت": "Bot image"
  },
};

export const MISSING = new Set();

function resolve(value, count) {
  if (typeof value === 'string') return value;
  if (!value) return null;
  if (count === undefined || count === null) return value.plain || value.other || value.one || null;
  if (count === 1) return value.one || value.plain || value.other || null;
  return value.other || value.plain || value.one || null;
}

// t() for server code that builds a string outside a template.
// The English a reader sees for a stored string, whatever the current language:
// search compares against it so a row is findable by what it prints.
export function englishText(value) {
  const text = String(value == null ? '' : value);
  return AR.test(text) ? translateText(text) : text;
}

export function t(key, count) {
  const table = DICT[LANG] || DICT.ar;
  const hit = resolve(table[key], count);
  return hit == null ? key : hit;
}

const AR = /[\u0600-\u06FF]/;
const AR_RUN = /[\u0600-\u06FF](?:[\u0600-\u06FF\u060C\u061B\u061F\u0640]|[ \t](?=[\u0600-\u06FF]))*/g;
const NUM_WORDS = /^([\d\u0660-\u0669][\d,.\u0660-\u0669]*)\s*([\u0600-\u06FF][\u0600-\u06FF\s\u060C]*)$/;

const ATTRS = ['placeholder', 'title', 'aria-label', 'alt', 'content', 'data-name'];

// Per-app phrase patterns for generated text such as "شقة 140م في المعادي".
const PATTERNS = ([] || []).map(([src, out]) => [new RegExp(src), out]);

function translateRunWords(run) {
  return run
    .split(/\s+/)
    .map((w) => resolve(DICT.en[w]) || w)
    .join(' ');
}

function applyPattern(core) {
  for (const [re, out] of PATTERNS) {
    const m = core.match(re);
    if (!m) continue;
    return out.replace(/\{(\d)\}/g, (_, i) => {
      const part = m[Number(i)] || '';
      return AR.test(part) ? (DICT.en[part] || translateRunWords(part)) : part;
    });
  }
  return null;
}

// Greedy longest-phrase matching over the words of a text node, so a whole
// sentence in the dictionary wins over its individual words.
function translateText(text) {
  if (!AR.test(text)) return text;
  const lead = (text.match(/^\s*/) || [''])[0];
  const tail = (text.match(/\s*$/) || [''])[0];
  const core = text.trim();
  if (!core) return text;

  const whole = resolve(DICT.en[core]);
  if (whole != null) return lead + whole + tail;

  const patterned = applyPattern(core);
  if (patterned) return lead + patterned + tail;

  const words = core.split(/\s+/);
  const out = [];
  let i = 0;
  let unmatched = 0;
  while (i < words.length) {
    const word = words[i];
    // "12 وحدة" -> "12 units"
    if (/^[\d,]+$/.test(word) && i + 1 < words.length && DICT.en[words[i + 1]] && typeof DICT.en[words[i + 1]] === 'object') {
      const next = resolve(DICT.en[words[i + 1]], Number(word.replace(/,/g, '')));
      if (next != null) {
        out.push(`${word} ${next}`);
        i += 2;
        continue;
      }
    }
    // "156م" / "156م²" -> "156 m²"
    const area = word.match(/^([\d,.]+)\s*(م²|م)$/);
    if (area) {
      out.push(`${area[1]} m²`);
      i += 1;
      continue;
    }
    let matched = false;
    for (let n = Math.min(16, words.length - i); n >= 1; n--) {
      const phrase = words.slice(i, i + n).join(' ');
      const hit = resolve(DICT.en[phrase]);
      if (hit != null) {
        out.push(hit);
        i += n;
        matched = true;
        break;
      }
      // tolerate a trailing full stop or comma on the last word
      const bare = phrase.replace(/[.،:]$/, '');
      if (bare !== phrase) {
        const hitBare = resolve(DICT.en[bare]);
        if (hitBare != null) {
          out.push(hitBare + phrase.slice(bare.length));
          i += n;
          matched = true;
          break;
        }
      }
    }
    if (!matched) {
      if (AR.test(word)) {
        MISSING.add(word);
        unmatched += 1;
      }
      out.push(word);
      i += 1;
    }
  }
  // A sentence we only partly recognise reads worse than one left alone, and
  // the audit catches it, so keep the source text instead of a half mix.
  if (unmatched > 0 && words.length > 3) return text;
  return lead + out.join(' ') + tail;
}

function fixTag(tag) {
  let out = tag;
  for (const attr of ATTRS) {
    const re = new RegExp(`(${attr}=")([^"]*)(")`, 'i');
    out = out.replace(re, (m, a, val, z) => (AR.test(val) ? a + translateText(val) + z : m));
  }
  return out;
}

// <option> with no value attribute would submit the translated label; pin the
// original text as the value before translating anything.
function pinOptionValues(html) {
  return html.replace(/<option(?![^>]*\bvalue=)([^>]*)>([^<]*)<\/option>/gi, (m, attrs, label) => {
    if (!AR.test(label)) return m;
    return `<option${attrs} value="${label.trim().replace(/"/g, '&quot;')}">${label}</option>`;
  });
}

export function localizeHtml(html) {
  if (LANG === 'ar') return html;
  const src = pinOptionValues(html);
  return src.replace(
    /<!--[\s\S]*?-->|<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>|<\/?[a-zA-Z][^>]*>|[^<]+/g,
    (tok) => {
      if (tok.startsWith('<!--')) return tok;
      if (/^<(script|style)\b/i.test(tok)) return tok;
      if (tok[0] === '<') return fixTag(tok);
      return translateText(tok);
    }
  );
}

export function htmlLangAttrs() {
  return `lang="${LANG}" dir="${LANG === 'en' ? 'ltr' : 'rtl'}"`;
}
