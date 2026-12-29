'use client';

import { useState } from 'react';
import {
  ArrowLeft, Award, BadgeCheck, ChevronDown, Clock, Compass, Eye,
  Globe, Headset, Heart, Home, Landmark, Linkedin, Mail, MapPin,
  Phone, Plane, Quote, ShieldCheck, Sparkles, Star, Target, Twitter,
  Users, Wallet,
} from 'lucide-react';
import Header from './Header';
import Footer from './Footer';
import { testimonials } from '../lib/data';

function AboutHero({ title, subtitle, img, pos = '50% 45%', yellow = true, crumb }) {
  return (
    <section className="booking-hero">
      <img className="booking-hero-img" src={img} alt="" style={{ objectPosition: pos }} />
      <div className="booking-hero-shade" aria-hidden="true" />
      <div className="wrap booking-hero-text">
        <h1 className={yellow ? 'yellow' : ''}>{title}</h1>
        <p>{subtitle}</p>
      </div>
      <svg className="booking-wave" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 60 C360 8 1080 8 1440 60 L1440 60 L0 60 Z" fill="#f4f8fc" />
      </svg>
      {crumb && (
        <nav className="wrap about-crumb" aria-label="مسار التنقل">
          <a href="/"><Home size={14} />الرئيسية</a>
          <span aria-hidden="true">‹</span>
          <a href="/about">عن الشركة</a>
          <span aria-hidden="true">‹</span>
          <span className="current">{crumb}</span>
        </nav>
      )}
    </section>
  );
}

function Shell({ active = 'company', children }) {
  return (
    <main>
      <Header active={active} />
      {children}
      <Footer />
    </main>
  );
}

function CtaStrip({ text, btn, href }) {
  return (
    <div className="about-cta-strip">
      <strong>{text}</strong>
      <a className="btn btn-yellow about-cta-btn" href={href}>{btn}<ArrowLeft size={16} strokeWidth={2.8} /></a>
    </div>
  );
}

function Stars() {
  return (
    <span className="booking-stars" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => <Star key={i} size={15} fill="currentColor" />)}
    </span>
  );
}

/* ---------------- 1) من نحن ---------------- */
const aboutFeatures = [
  { icon: Award, title: 'خبرة واسعة', text: 'سنوات من الخبرة في تنظيم الرحلات حول العالم' },
  { icon: Globe, title: 'أجمل الوجهات', text: 'وجهات مختارة بعناية تناسب كل الأذواق' },
  { icon: ShieldCheck, title: 'أمان وموثوقية', text: 'حجوزات آمنة وشفافة من البداية للنهاية' },
  { icon: Headset, title: 'دعم متواصل', text: 'فريق جاهز لخدمتك قبل الرحلة وأثناءها' },
];

const storyCards = [
  {
    icon: Compass, title: 'قصتنا',
    text: 'بدأت سكاي تور بشغف حقيقي بالسفر ورغبة في أن يعيش كل مسافر تجربة مختلفة، فحوّلنا هذا الشغف إلى رحلات منظمة بعناية تصل بك إلى أجمل أماكن العالم.',
  },
  {
    icon: Eye, title: 'رؤيتنا',
    text: 'أن نكون الخيار الأول لكل من يبحث عن رحلة لا تُنسى، بتجربة سفر سهلة وموثوقة تبدأ من أول ضغطة حجز ولا تنتهي إلا بذكريات تدوم.',
  },
  {
    icon: Target, title: 'رسالتنا',
    text: 'نقدّم برامج سياحية مصممة بعناية وبأسعار عادلة، مع دعم متواصل واهتمام بأدق تفاصيل رحلتك، لأن راحتك هي نجاحنا الحقيقي.',
  },
];

export function AboutPage() {
  return (
    <Shell>
      <AboutHero
        title="من نحن"
        subtitle="رحلة بدأت بشغف.. ونستمر معكم"
        img="/images/stock/about-hero.jpg"
        pos="50% 40%"
        crumb="من نحن"
      />
      <div className="wrap booking-body">
        <section className="about-intro">
          <div className="about-intro-text">
            <span className="about-brand">SkyTour</span>
            <h2>شريكك الأمثل في عالم السفر</h2>
            <p>
              في سكاي تور نؤمن أن السفر ليس مجرد انتقال من مكان إلى آخر، بل تجربة تصنع
              ذكريات لا تُنسى. منذ انطلاقنا ونحن ننظم رحلات إلى أجمل الوجهات حول العالم،
              ببرامج مدروسة وخدمة راقية ترافقك في كل خطوة.
            </p>
            <p>
              من اختيار الوجهة وحجز الطيران والفنادق، إلى أدق تفاصيل رحلتك، يعمل فريقنا
              بشغف ليمنحك تجربة سفر مريحة وآمنة من البداية حتى العودة.
            </p>
            <a className="btn btn-yellow about-cta-btn" href="/destinations">
              اكتشف وجهاتنا<ArrowLeft size={16} strokeWidth={2.8} />
            </a>
          </div>
          <img className="about-intro-img" src="/images/stock/about-woman.jpg" alt="مسافرة تنظر إلى مدينة ساحلية" />
        </section>

        <section className="about-features">
          {aboutFeatures.map((f) => (
            <article key={f.title} className="about-feature">
              <span className="about-feature-icon"><f.icon size={24} /></span>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </article>
          ))}
        </section>

        <section className="about-stats" aria-label="أرقام سكاي تور">
          <div><strong dir="ltr">+15</strong><span>سنة خبرة</span></div>
          <div><strong dir="ltr">+100</strong><span>وجهة سياحية</span></div>
          <div><strong dir="ltr">+500K</strong><span>عميل سعيد</span></div>
        </section>

        <section id="story" className="about-story">
          <div className="section-title about-section-title">
            <span className="title-icon"><Compass size={20} /></span>
            <div>
              <h2>قصتنا ورؤيتنا</h2>
              <p>حكاية شغف بالسفر بدأت وما زالت مستمرة معكم</p>
            </div>
          </div>
          <div className="about-story-grid">
            {storyCards.map((c) => (
              <article key={c.title} className="booking-card about-story-card">
                <span className="about-feature-icon"><c.icon size={24} /></span>
                <h3>{c.title}</h3>
                <p>{c.text}</p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </Shell>
  );
}

/* ---------------- 2) لماذا تختار سكاي تور؟ ---------------- */
const whyItems = [
  { icon: Wallet, title: 'أفضل الأسعار', text: 'أسعار تنافسية وعروض حصرية على مدار العام' },
  { icon: Sparkles, title: 'رحلات مخصصة', text: 'برامج مصممة حسب احتياجاتك وذوقك' },
  { icon: Clock, title: 'دعم على مدار الساعة', text: 'فريقنا جاهز لخدمتك في أي وقت' },
  { icon: ShieldCheck, title: 'أمان في الحجز', text: 'حجوزات آمنة وموثوقة بالكامل' },
  { icon: Heart, title: 'تجارب لا تُنسى', text: 'ذكريات جميلة تدوم مدى الحياة' },
];

export function WhyUsPage() {
  return (
    <Shell>
      <AboutHero
        title="لماذا تختار سكاي تور؟"
        subtitle="لأننا نقدم لك تجربة سفر استثنائية"
        img="/images/stock/hero-europe.jpg"
        pos="50% 42%"
        crumb="لماذا تختار سكاي تور؟"
      />
      <div className="wrap booking-body">
        <section className="why-grid">
          <div className="why-list">
            {whyItems.map((w) => (
              <article key={w.title} className="why-item">
                <span className="why-icon"><w.icon size={22} /></span>
                <div>
                  <h3>{w.title}</h3>
                  <p>{w.text}</p>
                </div>
              </article>
            ))}
          </div>
          <img className="why-about-img" src="/images/stock/why-about.jpg" alt="شنطة سفر صفراء وكرة أرضية وكاميرا" />
        </section>
        <CtaStrip text="مع سكاي تور.. رحلتك أجمل" btn="احجز رحلتك الآن" href="/booking" />
      </div>
    </Shell>
  );
}

/* ---------------- 3) فريق العمل ---------------- */
const team = [
  { name: 'دينا أحمد', role: 'مديرة التسويق', img: '/images/stock/team-dina.jpg' },
  { name: 'محمد خالد', role: 'مدير العمليات', img: '/images/stock/team-mohamed.jpg' },
  { name: 'سارة علي', role: 'مستشارة سفر', img: '/images/stock/team-sara.jpg' },
  { name: 'أحمد محمد', role: 'مدير خدمة العملاء', img: '/images/stock/team-ahmed.jpg' },
];

export function TeamPage() {
  return (
    <Shell>
      <AboutHero
        title="فريق العمل"
        subtitle="فريق شغوف.. لتحقيق أحلامكم"
        img="/images/stock/dest-london.jpg"
        pos="60% 40%"
        crumb="فريق العمل"
      />
      <div className="wrap booking-body">
        <p className="about-lead">
          وراء كل رحلة ناجحة فريق يعمل بشغف واهتمام بأدق التفاصيل. تعرّف على الأشخاص
          الذين يصنعون تجربة سفرك مع سكاي تور، من التخطيط والحجز حتى عودتك بذكريات لا تُنسى.
        </p>
        <section className="team-grid">
          {team.map((m) => (
            <article key={m.name} className="booking-card team-card">
              <img src={m.img} alt={m.name} />
              <h3>{m.name}</h3>
              <p>{m.role}</p>
              <div className="team-socials">
                <a href="mailto:info@skytour.com" aria-label={`بريد ${m.name}`}><Mail size={15} /></a>
                <a href="https://www.linkedin.com/" target="_blank" rel="noreferrer" aria-label={`لينكدإن ${m.name}`}><Linkedin size={15} /></a>
                <a href="https://x.com/" target="_blank" rel="noreferrer" aria-label={`إكس ${m.name}`}><Twitter size={15} /></a>
              </div>
            </article>
          ))}
        </section>
        <p className="booking-note center">الأسماء والصور نموذجية للعرض في المعاينة.</p>
        <blockquote className="about-quote">
          <Quote size={22} fill="currentColor" />
          <p>نحن لا نصنع رحلات فقط، بل نصنع ذكريات لا تُنسى</p>
          <cite>— فريق SkyTour</cite>
        </blockquote>
      </div>
    </Shell>
  );
}

/* ---------------- 4) شركاؤنا ---------------- */
const partners = [
  { name: 'Emirates', cls: 'p-emirates' },
  { name: 'QATAR Airways', cls: 'p-qatar' },
  { name: 'Lufthansa', cls: 'p-lufthansa' },
  { name: 'TURKISH AIRLINES', cls: 'p-turkish' },
  { name: 'Hilton', cls: 'p-hilton' },
  { name: 'Marriott', cls: 'p-marriott' },
  { name: 'Booking.com', cls: 'p-booking' },
  { name: 'Expedia', cls: 'p-expedia' },
];

export function PartnersPage() {
  return (
    <Shell>
      <AboutHero
        title="شركاؤنا"
        subtitle="شراكات قوية.. لرحلات أفضل"
        img="/images/stock/partners-handshake.jpg"
        pos="50% 78%"
        crumb="شركاؤنا"
      />
      <div className="wrap booking-body">
        <p className="about-lead">
          نتعاون مع كبرى شركات الطيران والفنادق ومنصات الحجز العالمية لنمنحك أفضل
          الخيارات والأسعار، وخدمة موثوقة أينما كانت وجهتك حول العالم.
        </p>
        <section className="partners-grid" aria-label="شركاء سكاي تور">
          {partners.map((p) => (
            <div key={p.name} className={`partner-logo ${p.cls}`} dir="ltr">{p.name}</div>
          ))}
        </section>
        <p className="booking-note center">الشعارات معروضة كنصوص بألوان العلامات في المعاينة.</p>
        <CtaStrip
          text="مع شركائنا.. نصل بك إلى أبعد الأماكن"
          btn="كن شريكًا معنا"
          href="mailto:info@skytour.com?subject=طلب%20شراكة%20مع%20SkyTour"
        />
      </div>
    </Shell>
  );
}

/* ---------------- 5) آراء عملائنا ---------------- */
export function TestimonialsPage() {
  return (
    <Shell>
      <AboutHero
        title="آراء عملائنا"
        subtitle="ثقتكم هي دافعنا للاستمرار"
        img="/images/stock/testimonials-hero.jpg"
        pos="50% 38%"
        crumb="آراء عملائنا"
      />
      <div className="wrap booking-body">
        <section className="about-testimonials">
          {testimonials.map((t) => (
            <article key={t.name} className="booking-card about-testimonial">
              <Quote size={20} className="about-testimonial-quote" fill="currentColor" />
              <img src={t.img} alt={t.name} />
              <Stars />
              <p>“{t.quote}”</p>
              <h3>{t.name}</h3>
            </article>
          ))}
        </section>
        <CtaStrip text="انضم إلى آلاف العملاء الراضين" btn="احجز رحلتك" href="/booking" />
      </div>
    </Shell>
  );
}

/* ---------------- 6) الأسئلة الشائعة ---------------- */
const faqs = [
  {
    q: 'كيف يمكنني حجز رحلة؟',
    a: 'اختر وجهتك من صفحة الوجهات السياحية أو العروض، ثم اضغط «احجز الآن» واملأ نموذج معلومات الحجز، وبعدها اختر طريقة الدفع المناسبة وستصلك تفاصيل الحجز المؤكد.',
  },
  {
    q: 'هل يمكنني إلغاء أو تعديل الحجز؟',
    a: 'نعم، يمكنك إلغاء حجزك من صفحة إلغاء الحجز في أي وقت قبل موعد السفر، وسيصلك تأكيد الإلغاء على بريدك الإلكتروني. لتعديل موعد أو عدد المسافرين تواصل معنا وسنساعدك.',
  },
  {
    q: 'ما طرق الدفع المتاحة؟',
    a: 'نوفر طرق دفع آمنة ومتنوعة: البطاقات البنكية Visa وMastercard، وPayPal، والمحافظ الإلكترونية، والتحويل البنكي. جميع عمليات الدفع مشفرة بالكامل.',
  },
  {
    q: 'هل توفرون تأشيرات سفر؟',
    a: 'نساعدك في تجهيز متطلبات التأشيرة لمعظم الوجهات ونرشدك خطوة بخطوة في الأوراق المطلوبة ومواعيد التقديم، حتى تسافر وأنت مطمئن.',
  },
  {
    q: 'كيف أتابع حالة حجزي؟',
    a: 'من صفحة متابعة حجزك أدخل رقم الحجز أو بريدك الإلكتروني وستظهر لك حالة الحجز وتفاصيله كاملة، مثل رقم الحجز #ST12345 في المعاينة.',
  },
];

export function FaqPage() {
  const [open, setOpen] = useState(0);
  return (
    <Shell active="contact">
      <AboutHero
        title="الأسئلة الشائعة"
        subtitle="إجابات على أكثر الأسئلة شيوعًا"
        img="/images/originals/footer.jpg"
        pos="50% 35%"
        crumb="الأسئلة الشائعة"
      />
      <div className="wrap booking-body">
        <section className="faq-grid">
          <div className="faq-list">
            {faqs.map((f, i) => (
              <article key={f.q} className={`faq-item${open === i ? ' open' : ''}`}>
                <button
                  type="button"
                  className="faq-q"
                  aria-expanded={open === i}
                  onClick={() => setOpen(open === i ? -1 : i)}
                >
                  <span>{f.q}</span>
                  <ChevronDown size={18} strokeWidth={2.8} className="faq-chevron" />
                </button>
                {open === i && <p className="faq-a">{f.a}</p>}
              </article>
            ))}
          </div>
          <img className="faq-img" src="/images/stock/faq-suitcase.jpg" alt="شنطة سفر زرقاء ولافتة Travel" />
        </section>
        <CtaStrip
          text="لم تجد إجابة لسؤالك؟ تواصل معنا وسنسعد بمساعدتك"
          btn="تواصل معنا"
          href="/booking/track"
        />
      </div>
    </Shell>
  );
}
