'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft, BadgeCheck, Building2, CalendarCheck, CalendarDays, CalendarX,
  ChevronDown, CircleHelp, CircleUserRound, Compass, Eye, Gem, Globe,
  Handshake, Headset, Hotel, Mail, MapPin, Menu, Phone, Plane, Star,
  TicketCheck, Users, X,
} from 'lucide-react';
import {
  bookingMenu, companyMenu, companyMenuLinks, contactMenu, contactMenuLinks,
  featuredTrips, popularDestinations,
} from '../lib/data';
import { continentsData } from '../lib/continents';
import { bookingMenuLinks } from '../lib/booking';
import { useLanguage } from './LanguageProvider';

/* Simplified continent silhouettes (48×48), drawn to read as small navy maps. */
const continentPaths = {
  'أوروبا': [
    'M18 4 L26 2 L31 6 L28 10 L34 12 L40 16 L34 19 L36 24 L30 24 L31 30 L27 38 L23 31 L18 30 L12 34 L8 28 L13 22 L7 17 L12 12 L10 6 Z',
    'M4 8 L7 6 L8 12 L5 15 L3 11 Z',
  ],
  'آسيا': [
    'M4 16 L12 8 L26 5 L40 8 L46 15 L40 19 L44 24 L37 25 L35 32 L31 28 L29 38 L25 44 L22 34 L17 31 L13 37 L11 28 L5 25 L9 20 Z',
  ],
  'أفريقيا': [
    'M14 7 L28 5 L37 10 L39 17 L34 21 L36 29 L30 41 L25 46 L21 37 L17 28 L11 22 L11 13 Z',
    'M40 31 L43 34 L41 42 L38 37 Z',
  ],
  'أمريكا الشمالية': [
    'M4 18 L10 9 L23 5 L37 7 L45 13 L40 19 L34 18 L36 25 L30 29 L25 27 L23 35 L18 43 L15 34 L10 29 L5 27 L8 21 Z',
  ],
  'أمريكا الجنوبية': [
    'M16 6 L29 5 L38 11 L36 19 L30 25 L29 36 L23 46 L18 35 L15 24 L13 13 Z',
  ],
  'أستراليا': [
    'M8 20 L17 12 L27 13 L34 9 L39 16 L37 25 L43 31 L34 36 L24 35 L14 37 L7 29 Z',
    'M37 40 L41 40 L39 45 Z',
  ],
};

export function ContinentIcon({ name }) {
  return (
    <svg className="continent-icon" viewBox="0 0 48 48" aria-hidden="true">
      {(continentPaths[name] || []).map((d) => <path key={d} d={d} />)}
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <span className="wa-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24">
        <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2z" />
      </svg>
      <Phone size={11} strokeWidth={2.6} />
    </span>
  );
}

function MegaMenuContent() {
  return (
    <div className="mega-grid">
      <div className="mega-col">
        <h3 className="mega-title"><Star size={17} className="mega-title-star" fill="currentColor" />أشهر الوجهات</h3>
        {popularDestinations.map((d) => (
          <a key={d.name} href={`/destinations/${d.continent}`} className="popular-row">
            <img src={d.img} alt="" />
            <span>{d.name}</span>
          </a>
        ))}
      </div>

      <div className="mega-col">
        <h3 className="mega-title"><Globe size={17} />حسب القارة</h3>
        {continentsData.map((c) => (
          <a key={c.slug} href={`/destinations/${c.slug}`} className="continent-row">
            <ContinentIcon name={c.name} />
            <span>{c.name}</span>
          </a>
        ))}
      </div>

      <div className="mega-col mega-col-wide">
        <h3 className="mega-title"><Gem size={17} />رحلات مميزة</h3>
        {featuredTrips.map((t) => (
          <a key={t.title} href={`/destinations?type=${encodeURIComponent(t.type)}`} className="featured-card">
            <img src={t.img} alt="" style={{ objectPosition: t.pos, transformOrigin: t.pos, '--zoom': t.zoom || 1 }} />
            <span>{t.title}</span>
          </a>
        ))}
      </div>
    </div>
  );
}

const menuIcons = {
  bookings: [CalendarCheck, Plane, Hotel, Compass, TicketCheck, CalendarX],
  company: [Building2, Eye, BadgeCheck, Users, Handshake, Star],
  contact: [Phone, null, Mail, CircleHelp, MapPin],
};

function SmallMenuContent({ items, icons, links = [] }) {
  return (
    <div className="small-menu-list">
      {items.map((item, i) => {
        const Icon = icons[i];
        return (
          <a key={item} href={links[i] || '#'} className="small-menu-item">
            {Icon ? <Icon size={18} /> : <WhatsAppIcon />}
            <span>{item}</span>
          </a>
        );
      })}
    </div>
  );
}

function CompanyMenuContent() {
  return (
    <div className="company-grid">
      <SmallMenuContent items={companyMenu} icons={menuIcons.company} links={companyMenuLinks} />
      <a href="/about" className="company-banner">
        <img src="/images/originals/footer.jpg" alt="" />
        <div className="company-banner-text">
          <strong>SkyTour</strong>
          <span>رحلات مميزة .. تجارب لا تُنسى</span>
        </div>
      </a>
    </div>
  );
}

const dropdowns = [
  { id: 'destinations', label: 'الوجهات السياحية', icon: MapPin, menuClass: 'mega-menu', content: () => (
    <>
      <MegaMenuContent />
      <a href="/destinations" className="mega-all">عرض كل الوجهات<ArrowLeft size={16} strokeWidth={2.6} /></a>
    </>
  ) },
  { id: 'bookings', label: 'الحجوزات', icon: CalendarDays, menuClass: 'small-menu', content: () => <SmallMenuContent items={bookingMenu} icons={menuIcons.bookings} links={bookingMenuLinks} /> },
  { id: 'company', label: 'عن الشركة', icon: Users, menuClass: 'company-menu', content: () => <CompanyMenuContent /> },
  { id: 'contact', label: 'تواصل معنا', icon: Headset, menuClass: 'small-menu', content: () => <SmallMenuContent items={contactMenu} icons={menuIcons.contact} links={contactMenuLinks} /> },
];

export default function Header({ active = null }) {
  const { lang, toggleLang } = useLanguage();
  const [open, setOpen] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState(null);
  const navRef = useRef(null);
  const hoverOpenedAt = useRef(0);

  useEffect(() => {
    const onPointerDown = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) setOpen(null);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') { setOpen(null); setMobileOpen(false); }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const toggle = (id) => {
    // Ignore the click that immediately follows a hover-open (touch devices).
    if (open === id && Date.now() - hoverOpenedAt.current < 350) return;
    setOpen(open === id ? null : id);
  };

  return (
    <header className="site-header">
     <div className="header" ref={navRef}>
      <a className="logo" href="/" aria-label="SkyTour">
        <img src="/images/logo-transparent.png" alt="SkyTour — Travel More .. Live Better" />
      </a>

      <nav className="main-nav" aria-label="التنقل الرئيسي">
        {dropdowns.map((d) => <NavDropdown key={d.id} d={d} open={open} setOpen={setOpen} toggle={toggle} hoverOpenedAt={hoverOpenedAt} active={active === d.id} />)}
      </nav>

      <div className="auth-actions">
        <button
          type="button"
          className="lang-btn"
          data-no-translate
          aria-label={lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}
          onClick={toggleLang}
        >
          <Globe size={16} />
          {lang === 'ar' ? 'English' : 'العربية'}
        </button>
        <a className={`btn btn-yellow btn-small${active === 'signup' ? ' auth-active' : ''}`} href="/signup">إنشاء حساب</a>
        <a className={`btn btn-login${active === 'login' ? ' auth-active' : ''}`} href="/login">
          <CircleUserRound size={17} />
          تسجيل الدخول
        </a>
      </div>

      <button
        className="menu-btn"
        aria-label="القائمة"
        aria-expanded={mobileOpen}
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        {mobileOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {mobileOpen && (
        <div className="mobile-panel">
          {dropdowns.map((d) => (
            <MobileItem key={d.id} d={d} expanded={mobileExpanded} setExpanded={setMobileExpanded} />
          ))}
          <div className="mobile-auth">
            <a className="btn btn-yellow btn-small" href="/signup">إنشاء حساب</a>
            <a className="btn btn-outline" href="/login">
              <CircleUserRound size={16} />
              تسجيل الدخول
            </a>
          </div>
        </div>
      )}
     </div>
    </header>
  );
}

function NavDropdown({ d, open, setOpen, toggle, hoverOpenedAt, active }) {
  const Icon = d.icon;
  const isOpen = open === d.id;
  return (
    <div
      className={`nav-item${isOpen ? ' open' : ''}${active ? ' active' : ''}`}
      onMouseEnter={() => { hoverOpenedAt.current = Date.now(); setOpen(d.id); }}
      onMouseLeave={() => setOpen(null)}
    >
      <button
        type="button"
        className="nav-btn"
        aria-haspopup="true"
        aria-expanded={isOpen}
        onClick={() => toggle(d.id)}
      >
        <Icon size={16} />
        {d.label}
        <ChevronDown size={13} strokeWidth={2.6} className="nav-chevron" />
      </button>
      {isOpen && <div className={`dropdown ${d.menuClass}`}>{d.content()}</div>}
    </div>
  );
}

function MobileItem({ d, expanded, setExpanded }) {
  const Icon = d.icon;
  const isOpen = expanded === d.id;
  return (
    <div className={`mobile-item${isOpen ? ' open' : ''}`}>
      <button
        type="button"
        className="mobile-link"
        aria-expanded={isOpen}
        onClick={() => setExpanded(isOpen ? null : d.id)}
      >
        <Icon size={18} />
        {d.label}
        <ChevronDown size={15} strokeWidth={2.6} className="nav-chevron" />
      </button>
      {isOpen && <div className={`dropdown mobile-sub ${d.menuClass}`}>{d.content()}</div>}
    </div>
  );
}
