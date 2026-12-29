'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  AlertTriangle, ArrowLeft, BadgeCheck, Building2, CalendarDays, Check,
  CreditCard, Download, Gift, Home, Landmark, Lock, Mail, MapPin,
  Phone, Plane, Search, ShieldCheck, Star, TicketCheck, Users, Wallet,
} from 'lucide-react';
import Header from './Header';
import Footer from './Footer';
import { bookingOffers, findTrip } from '../lib/booking';

function BookingHero({ title, subtitle, img, pos = '50% 45%', yellow = false, imgClass = '', children }) {
  return (
    <section className="booking-hero">
      <img className={`booking-hero-img ${imgClass}`} src={img} alt="" style={{ objectPosition: pos }} />
      <div className="booking-hero-shade" aria-hidden="true" />
      <div className="wrap booking-hero-text">
        <h1 className={yellow ? 'yellow' : ''}>{title}</h1>
        <p>{subtitle}</p>
      </div>
      {children}
      <svg className="booking-wave" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 60 C360 8 1080 8 1440 60 L1440 60 L0 60 Z" fill="#f4f8fc" />
      </svg>
    </section>
  );
}

function Shell({ children }) {
  return (
    <main>
      <Header active="bookings" />
      {children}
      <Footer />
    </main>
  );
}

function Steps({ active }) {
  const steps = ['اختر الرحلة', 'معلومات المسافر', 'الدفع والتأكيد'];
  return (
    <ol className="booking-steps" aria-label="خطوات الحجز">
      {steps.map((s, i) => (
        <li key={s} className={i + 1 === active ? 'active' : i + 1 < active ? 'done' : ''}>
          <span className="step-num">{i + 1 < active ? <Check size={15} strokeWidth={3} /> : i + 1}</span>
          <span>{s}</span>
        </li>
      ))}
    </ol>
  );
}

function Stars() {
  return (
    <span className="booking-stars" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => <Star key={i} size={14} fill="currentColor" />)}
    </span>
  );
}

function tripQuery(trip, extra = {}) {
  const q = new URLSearchParams({ trip: trip.id, ...extra });
  return q.toString();
}

/* ---------------- 1) Booking form ---------------- */
export function BookingFormPage() {
  const router = useRouter();
  const params = useSearchParams();
  const trip = findTrip(params.get('trip'));
  const [travelers, setTravelers] = useState(1);

  const submit = (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    router.push(`/booking/payment?${tripQuery(trip, {
      travelers: String(travelers),
      date: fd.get('date') || '',
      name: fd.get('name') || '',
    })}`);
  };

  return (
    <Shell>
      <BookingHero
        title="احجز رحلتك الآن"
        subtitle="واستمتع بتجربة سفر لا تُنسى"
        img="/images/originals/hero.jpg"
        pos="18% 30%"
        imgClass="woman"
        yellow
      />
      <div className="wrap booking-body">
        <Steps active={1} />
        <div className="booking-grid">
          <form className="booking-card booking-form" onSubmit={submit}>
            <h2>معلومات الحجز</h2>
            <label>
              الاسم الكامل
              <input name="name" type="text" placeholder="أدخل اسمك الكامل" required />
            </label>
            <label>
              البريد الإلكتروني
              <input name="email" type="email" placeholder="example@mail.com" required />
            </label>
            <label>
              رقم الهاتف
              <input name="phone" type="tel" placeholder="+20 1xx xxx xxxx" required />
            </label>
            <div className="booking-form-row">
              <label>
                تاريخ السفر
                <input name="date" type="date" defaultValue="2026-06-25" required />
              </label>
              <label>
                عدد المسافرين
                <select
                  value={travelers}
                  onChange={(e) => setTravelers(Number(e.target.value))}
                  aria-label="عدد المسافرين"
                >
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n}>{n} {n === 1 ? 'مسافر' : 'مسافرين'}</option>
                  ))}
                </select>
              </label>
            </div>
            <button type="submit" className="btn btn-yellow booking-submit">
              إتمام الحجز
              <ArrowLeft size={16} strokeWidth={2.8} />
            </button>
            <p className="booking-note">معاينة تجريبية — لن يتم إنشاء حجز أو خصم أي مبلغ فعلي.</p>
          </form>

          <article className="booking-card booking-trip-card">
            <div className="booking-trip-img">
              <img src={trip.img} alt={trip.title} />
              <span className="trip-days"><CalendarDays size={14} />{trip.days} أيام / {trip.days - 1} ليالي</span>
            </div>
            <div className="booking-trip-body">
              <h3>{trip.title}</h3>
              <p className="trip-country"><MapPin size={14} fill="currentColor" />{trip.country}</p>
              <div className="booking-trip-foot">
                <div>
                  <strong className="booking-price">${(trip.price * travelers).toLocaleString('en-US')}</strong>
                  {travelers > 1 && <span className="booking-per"> (${trip.price.toLocaleString('en-US')} للفرد)</span>}
                  {trip.reviews && (
                    <span className="booking-rating"><Stars />{trip.rating && <b>{trip.rating}</b>} ({trip.reviews} تقييم)</span>
                  )}
                </div>
                <span className="booking-selected"><BadgeCheck size={16} />الرحلة المختارة</span>
              </div>
            </div>
          </article>
        </div>
      </div>
    </Shell>
  );
}

/* ---------------- 2) Payment ---------------- */
const payMethods = [
  { id: 'card', title: 'بطاقة بنكية', sub: 'Visa / Mastercard', icon: CreditCard },
  { id: 'paypal', title: 'PayPal', sub: 'باي بال', icon: Wallet },
  { id: 'wallet', title: 'محفظة إلكترونية', sub: 'Apple Pay / Google Pay', icon: Wallet },
  { id: 'bank', title: 'تحويل بنكي', sub: 'Bank Transfer', icon: Landmark },
];

export function BookingPaymentPage() {
  const router = useRouter();
  const params = useSearchParams();
  const trip = findTrip(params.get('trip'));
  const travelers = Number(params.get('travelers')) || 1;
  const [method, setMethod] = useState('card');

  const confirm = () => {
    router.push(`/booking/details?${tripQuery(trip, {
      travelers: String(travelers),
      date: params.get('date') || '',
      name: params.get('name') || '',
      method,
    })}`);
  };

  return (
    <Shell>
      <BookingHero
        title="طرق الدفع الآمنة"
        subtitle="ادفع بطرق آمنة ومتنوعة"
        img="/images/stock/hero-europe.jpg"
        pos="50% 40%"
      >
        <div className="pay-hero-art" aria-hidden="true">
          <span className="pay-card-art back" />
          <span className="pay-card-art front"><i /><b>•••• 1234</b></span>
          <span className="pay-shield"><ShieldCheck size={54} strokeWidth={1.6} /></span>
        </div>
      </BookingHero>
      <div className="wrap booking-body">
        <Steps active={3} />
        <div className="pay-summary">
          <span>{trip.title} · {travelers} {travelers === 1 ? 'مسافر' : 'مسافرين'}</span>
          <strong>الإجمالي: ${(trip.price * travelers).toLocaleString('en-US')}</strong>
        </div>
        <div className="pay-grid" role="radiogroup" aria-label="طريقة الدفع">
          {payMethods.map((m) => {
            const Icon = m.icon;
            return (
              <button
                key={m.id}
                type="button"
                role="radio"
                aria-checked={method === m.id}
                className={`pay-method${method === m.id ? ' selected' : ''}`}
                onClick={() => setMethod(m.id)}
              >
                {m.id === 'card' ? (
                  <span className="pay-brands"><b className="visa">VISA</b><i className="mc" aria-hidden="true" /></span>
                ) : m.id === 'paypal' ? (
                  <span className="paypal-logo" aria-hidden="true">P</span>
                ) : (
                  <Icon size={34} strokeWidth={1.7} />
                )}
                <strong>{m.title}</strong>
                <span>{m.sub}</span>
                {method === m.id && <span className="pay-check"><Check size={14} strokeWidth={3.2} /></span>}
              </button>
            );
          })}
        </div>
        <p className="pay-secure"><Lock size={17} />جميع عمليات الدفع آمنة ومشفرة بالكامل</p>
        <div className="booking-actions">
          <button type="button" className="btn btn-yellow booking-submit" onClick={confirm}>
            تأكيد الدفع
            <ArrowLeft size={16} strokeWidth={2.8} />
          </button>
        </div>
        <p className="booking-note center">معاينة تجريبية — اختيار طريقة الدفع فقط، دون إدخال بيانات بطاقة أو خصم فعلي.</p>
      </div>
    </Shell>
  );
}

/* ---------------- 3) Details ---------------- */
function formatDate(value) {
  if (!value) return '25 يونيو 2026';
  const d = new Date(`${value}T00:00:00`);
  if (Number.isNaN(d.getTime())) return '25 يونيو 2026';
  return d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function BookingDetailsPage() {
  const params = useSearchParams();
  const trip = findTrip(params.get('trip'));
  const travelers = Number(params.get('travelers')) || 1;
  const date = formatDate(params.get('date'));
  const query = tripQuery(trip, {
    travelers: String(travelers),
    date: params.get('date') || '',
  });

  const downloadTicket = () => {
    const text = [
      'SkyTour — تذكرة حجز (معاينة)',
      `رقم الحجز: #ST12345`,
      `الرحلة: ${trip.title}`,
      `تاريخ السفر: ${date}`,
      `عدد المسافرين: ${travelers}`,
      `مدة الرحلة: ${trip.days} أيام / ${trip.days - 1} ليالي`,
      `الإجمالي: $${(trip.price * travelers).toLocaleString('en-US')}`,
    ].join('\n');
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'skytour-ticket-ST12345.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const timeline = [
    { label: 'تم الحجز', done: true },
    { label: 'تم الدفع', done: true },
    { label: 'إصدار التذكرة', done: true },
    { label: 'السفر', done: false },
  ];

  return (
    <Shell>
      <BookingHero
        title="تفاصيل الحجز"
        subtitle="كل ما تحتاج معرفته عن رحلتك"
        img="/images/stock/hero-europe.jpg"
        pos="50% 38%"
      />
      <div className="wrap booking-body">
        <nav className="booking-breadcrumb" aria-label="مسار التنقل">
          <a href="/"><Home size={14} />الرئيسية</a>
          <span>›</span>
          <a href="/booking">الحجوزات</a>
          <span>›</span>
          <span aria-current="page">تفاصيل الحجز</span>
        </nav>

        <article className="booking-card details-card">
          <div className="details-info">
            <div className="details-head">
              <h2>{trip.title}</h2>
              <span className="details-badge">مؤكد</span>
            </div>
            <dl className="details-list">
              <div><dt>رقم الحجز:</dt><dd dir="ltr">#ST12345</dd></div>
              <div><dt>تاريخ السفر:</dt><dd>{date}</dd></div>
              <div><dt>عدد المسافرين:</dt><dd>{travelers} {travelers === 1 ? 'بالغ' : 'بالغين'}</dd></div>
              <div><dt>مدة الرحلة:</dt><dd>{trip.days} أيام / {trip.days - 1} ليالي</dd></div>
              <div><dt>الإجمالي:</dt><dd>${(trip.price * travelers).toLocaleString('en-US')}</dd></div>
            </dl>
            <div className="details-actions">
              <button type="button" className="btn btn-outline details-download" onClick={downloadTicket}>
                <Download size={16} />
                تحميل التذكرة
              </button>
              <a className="btn btn-navy" href={`/booking/cancel?${query}`}>إلغاء الحجز</a>
            </div>
          </div>
          <img className="details-img" src={trip.img} alt={trip.title} />
        </article>

        <ol className="details-timeline" aria-label="مراحل الحجز">
          {timeline.map((s) => (
            <li key={s.label} className={s.done ? 'done' : ''}>
              <span className="timeline-dot">{s.done ? <Check size={14} strokeWidth={3.2} /> : <Plane size={14} />}</span>
              <span>{s.label}</span>
            </li>
          ))}
        </ol>

        <p className="details-mail-note">
          <Mail size={17} />
          تم إرسال تفاصيل الحجز على بريدك الإلكتروني
        </p>
      </div>
    </Shell>
  );
}

/* ---------------- 4) Track ---------------- */
export function BookingTrackPage() {
  const router = useRouter();
  const [value, setValue] = useState('');
  const [error, setError] = useState('');

  const search = (e) => {
    e.preventDefault();
    const v = value.trim().replace(/^#/, '').toUpperCase();
    if (v === 'ST12345' || value.includes('@')) {
      router.push('/booking/details');
    } else {
      setError('لم نعثر على حجز بهذا الرقم، تأكد من رقم الحجز وحاول مرة أخرى.');
    }
  };

  return (
    <Shell>
      <BookingHero
        title="متابعة حجزك"
        subtitle="معرفة حالة الحجز بكل سهولة"
        img="/images/stock/hero-asia.jpg"
        pos="50% 42%"
      >
        <span className="track-pin pin-a" aria-hidden="true"><MapPin size={34} fill="currentColor" /></span>
        <span className="track-pin pin-b" aria-hidden="true"><MapPin size={44} fill="currentColor" /></span>
      </BookingHero>
      <div className="wrap booking-body">
        <form className="booking-card track-card" onSubmit={search}>
          <span className="track-icon"><Search size={30} strokeWidth={2.4} /></span>
          <h2>أدخل رقم الحجز أو بريدك الإلكتروني</h2>
          <input
            type="text"
            value={value}
            onChange={(e) => { setValue(e.target.value); setError(''); }}
            placeholder="رقم الحجز أو البريد الإلكتروني"
            aria-label="رقم الحجز أو البريد الإلكتروني"
            required
          />
          {error && <p className="track-error" role="alert">{error}</p>}
          <button type="submit" className="btn btn-yellow booking-submit">
            <Search size={17} strokeWidth={2.6} />
            بحث عن الحجز
          </button>
          <p className="booking-note">للتجربة: رقم الحجز النموذجي ST12345</p>
        </form>

        <h3 className="track-contact-title">أو تواصل معنا</h3>
        <div className="track-contact">
          <a href="mailto:info@skytour.com" className="track-contact-card">
            <span className="track-contact-icon"><Mail size={20} /></span>
            <strong>أرسل استفسارك</strong>
            <span dir="ltr">info@skytour.com</span>
          </a>
          <a href="https://wa.me/20123456789" className="track-contact-card">
            <span className="track-contact-icon wa"><Phone size={20} /></span>
            <strong>واتساب</strong>
            <span dir="ltr">+20123456789</span>
          </a>
          <a href="tel:+20123456789" className="track-contact-card">
            <span className="track-contact-icon"><Phone size={20} /></span>
            <strong>اتصل بنا</strong>
            <span dir="ltr">+20123456789</span>
          </a>
        </div>
      </div>
    </Shell>
  );
}

/* ---------------- 5) Cancel ---------------- */
export function BookingCancelPage() {
  const params = useSearchParams();
  const trip = findTrip(params.get('trip'));
  const [cancelled, setCancelled] = useState(false);
  const query = tripQuery(trip, {
    travelers: params.get('travelers') || '1',
    date: params.get('date') || '',
  });

  return (
    <Shell>
      <BookingHero
        title="إلغاء الحجز"
        subtitle="يمكنك إلغاء حجزك بكل سهولة"
        img="/images/stock/hero-north-america.jpg"
        pos="50% 42%"
      />
      <div className="wrap booking-body">
        <div className="booking-card cancel-card">
          {cancelled ? (
            <>
              <span className="cancel-icon done"><Check size={34} strokeWidth={2.8} /></span>
              <h2>تم إلغاء الحجز</h2>
              <p>تم إلغاء الحجز رقم <bdi>#ST12345</bdi> بنجاح، وسيصلك تأكيد الإلغاء على بريدك الإلكتروني.</p>
              <div className="booking-actions">
                <a className="btn btn-yellow booking-submit" href="/booking">حجز رحلة جديدة</a>
                <a className="btn btn-navy booking-submit" href="/destinations">تصفح الوجهات</a>
              </div>
            </>
          ) : (
            <>
              <span className="cancel-icon"><AlertTriangle size={34} strokeWidth={2.4} /></span>
              <h2>هل أنت متأكد من إلغاء الحجز؟</h2>
              <p>
                سيتم إلغاء الحجز رقم <bdi>#ST12345</bdi> ({trip.title}) وسيتم إرسال تأكيد
                الإلغاء على بريدك الإلكتروني.
              </p>
              <div className="booking-actions">
                <button
                  type="button"
                  className="btn btn-yellow booking-submit"
                  onClick={() => setCancelled(true)}
                >
                  إلغاء الحجز
                </button>
                <a className="btn btn-navy booking-submit" href={`/booking/details?${query}`}>
                  الرجوع للحجز
                </a>
              </div>
              <p className="booking-note">معاينة تجريبية — لن يتم إلغاء أي حجز حقيقي.</p>
            </>
          )}
        </div>
      </div>
    </Shell>
  );
}

/* ---------------- 6) Offers ---------------- */
const offerCats = [
  { id: 'all', label: 'كل العروض' },
  { id: 'flights', label: 'عروض الطيران' },
  { id: 'hotels', label: 'عروض الفنادق' },
];

export function BookingOffersPage() {
  const params = useSearchParams();
  const initial = offerCats.some((c) => c.id === params.get('cat')) ? params.get('cat') : 'all';
  const [cat, setCat] = useState(initial);
  const shown = bookingOffers.filter((o) => cat === 'all' || o.category === cat);

  return (
    <Shell>
      <BookingHero
        title="عروض وخصومات حصرية"
        subtitle="احجز الآن واستمتع بأفضل العروض القادمة"
        img="/images/stock/hero-europe.jpg"
        pos="50% 36%"
      >
        <span className="offers-gift" aria-hidden="true"><Gift size={122} strokeWidth={1.35} /></span>
        <span className="offers-plane" aria-hidden="true"><Plane size={44} /></span>
      </BookingHero>
      <div className="wrap booking-body">
        <div className="offers-chips" role="tablist" aria-label="تصفية العروض">
          {offerCats.map((c) => (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={cat === c.id}
              className={`offers-chip${cat === c.id ? ' active' : ''}`}
              onClick={() => setCat(c.id)}
            >
              {c.label}
            </button>
          ))}
        </div>
        <div className="booking-offers-grid">
          {shown.map((o) => (
            <article className="booking-card booking-offer-card" key={o.id}>
              <div className="booking-offer-img">
                <img src={o.img} alt={o.title} />
                <span className="discount-badge">خصم {o.discount}%</span>
              </div>
              <div className="booking-offer-body">
                <h3>{o.title}</h3>
                <p className="offer-days">{o.days} أيام / {o.days - 1} ليالي</p>
                <p className="booking-offer-price">
                  <strong>${o.price.toLocaleString('en-US')}</strong>
                  <del>${o.oldPrice.toLocaleString('en-US')}</del>
                </p>
                <a className="btn btn-yellow booking-submit" href={`/booking?trip=${o.id}`}>
                  احجز العرض
                  <ArrowLeft size={15} strokeWidth={2.8} />
                </a>
              </div>
            </article>
          ))}
        </div>
        {shown.length === 0 && <p className="booking-note center">لا توجد عروض في هذا القسم حاليًا.</p>}
      </div>
    </Shell>
  );
}

export function BookingFallback() {
  return (
    <Shell>
      <div className="wrap booking-body"><p className="booking-note center">جارٍ التحميل…</p></div>
    </Shell>
  );
}
