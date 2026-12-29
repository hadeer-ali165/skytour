import { Plane, MapPin, ChevronLeft, ChevronRight, Tag, ShieldCheck, Headphones } from 'lucide-react';
import { destinations, offers } from '../lib/data';

export function Destinations() {
  return (
    <section className="section wrap" id="destinations">
      <div className="section-head">
        <div className="section-title">
          <Plane className="title-icon plane-icon" size={25} fill="currentColor" />
          <div>
            <h2>أشهر الوجهات السياحية</h2>
            <p>اكتشف أجمل الأماكن حول العالم</p>
          </div>
        </div>
        <a className="btn btn-outline" href="/destinations">
          عرض جميع الوجهات
          <span className="mini-arrow"><ChevronLeft size={15} strokeWidth={3} /></span>
        </a>
      </div>

      <div className="dest-grid">
        {destinations.map((d) => (
          <a className="dest-card" key={d.name} href={`/destinations/${d.continent}`}>
            <img src={d.img} alt={`${d.name} — ${d.country}`} style={{ objectPosition: d.pos }} />
            <div className="dest-info">
              <h3>{d.name} <MapPin size={16} fill="currentColor" /></h3>
              <p>{d.country}</p>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}

const features = [
  { icon: Plane, title: 'رحلات مميزة', text: 'ومخطط بعناية' },
  { icon: ShieldCheck, title: 'أمان كامل', text: 'في حجوزاتك' },
  { icon: Headphones, title: 'دعم فني', text: 'على مدار الساعة' },
];

export function WhyUs() {
  return (
    <section className="why wrap">
      <div className="why-title">
        <h2>لماذا تختار سكاي تور؟</h2>
        <p>لأننا نهتم بتفاصيل رحلتك</p>
      </div>
      {features.map(({ icon: Icon, title, text }) => (
        <div className="feature" key={title}>
          <Icon size={29} strokeWidth={1.9} />
          <h3>{title}</h3>
          <p>{text}</p>
        </div>
      ))}
      <img className="why-img" src="/images/why-wide.jpg" alt="شنطة سفر صفراء وكرة أرضية وكاميرا" />
    </section>
  );
}

export function Offers() {
  return (
    <section className="section wrap" id="offers">
      <div className="section-head">
        <div className="section-title">
          <Tag className="title-icon" size={23} fill="currentColor" />
          <div>
            <h2>الأسعار والعروض</h2>
            <p>عروض حصرية لرحلات لا تُفوّت</p>
          </div>
        </div>
        <a className="btn btn-navy" href="/booking/offers">
          عرض كل العروض
          <ChevronLeft size={16} strokeWidth={3} />
        </a>
      </div>

      <div className="offers-grid">
        {offers.map((o, i) => (
          <article className="offer-card" key={o.title}>
            <img src={o.img} alt={o.title} style={{ objectPosition: o.pos }} />
            <div className="offer-info">
              <h3>{o.title}</h3>
              <p className="offer-days">{o.days}</p>
              <p className="offer-price">
                <del>${o.oldPrice.toLocaleString('en-US')}</del>
                <strong>${o.price.toLocaleString('en-US')}</strong>
              </p>
            </div>
            <a className="btn btn-navy offer-btn" href={`/booking?trip=home-offer-${i}`}>
              <ChevronRight size={15} strokeWidth={3} />
              احجز الآن
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}
