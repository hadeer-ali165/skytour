'use client';

import { useMemo, useState } from 'react';
import {
  ArrowLeft, CalendarDays, ChevronLeft, ChevronRight, Coins, Filter, Globe,
  Headphones, Heart, Home, LayoutGrid, MapPin, Plane, Search, ShieldCheck, Star,
} from 'lucide-react';
import Header, { ContinentIcon } from './Header';
import Footer from './Footer';
import { continentsData, tripTypes } from '../lib/continents';

const PAGE_SIZE = 6;
const BUDGET_MIN = 500;
const BUDGET_MAX = 3000;

const durationOptions = [
  { id: 'lt7', label: 'أقل من 7 أيام', test: (d) => d < 7 },
  { id: '7to10', label: '7 - 10 أيام', test: (d) => d >= 7 && d <= 10 },
  { id: 'gt10', label: 'أكثر من 10 أيام', test: (d) => d > 10 },
];

function Stars({ rating }) {
  const full = rating ? Math.round(parseFloat(rating)) : 4;
  return (
    <span className="trip-stars" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={13} fill={i <= full ? 'currentColor' : 'none'} strokeWidth={1.8} />
      ))}
    </span>
  );
}

function TripCard({ trip }) {
  const [fav, setFav] = useState(false);
  return (
    <article className="trip-card">
      <div className="trip-img">
        <img src={trip.img} alt={`${trip.title} — ${trip.country}`} style={{ objectPosition: trip.pos }} />
        <button
          type="button"
          className={`trip-heart${fav ? ' active' : ''}`}
          aria-label={fav ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
          aria-pressed={fav}
          onClick={() => setFav(!fav)}
        >
          <Heart size={15} fill={fav ? 'currentColor' : 'none'} />
        </button>
        <span className="trip-days"><CalendarDays size={14} />{trip.days} أيام</span>
      </div>
      <div className="trip-body">
        <h3>{trip.title}</h3>
        <p className="trip-country"><MapPin size={14} fill="currentColor" />{trip.country}</p>
        <div className="trip-foot">
          <div className="trip-price-block">
            <strong className="trip-price">${trip.price.toLocaleString('en-US')}</strong>
            <span className="trip-rating">
              <Stars rating={trip.rating} />
              {trip.rating && <b>{trip.rating}</b>}
              <span>({trip.reviews} تقييم)</span>
            </span>
          </div>
          <a className="btn btn-yellow trip-book" href={`/booking?trip=${encodeURIComponent(trip.title)}`}>
            احجز الآن
            <ArrowLeft size={14} strokeWidth={2.8} />
          </a>
        </div>
      </div>
    </article>
  );
}

function FilterGroup({ icon: Icon, title, children }) {
  return (
    <fieldset className="filter-group">
      <legend><Icon size={15} />{title}</legend>
      {children}
    </fieldset>
  );
}

function CheckRow({ label, checked, onChange }) {
  return (
    <label className="check-row">
      <span>{label}</span>
      <input type="checkbox" checked={checked} onChange={onChange} />
      <span className="check-box" aria-hidden="true" />
    </label>
  );
}

export default function ContinentPage({ continent, initialType = null }) {
  const isAll = continent.slug === 'all';
  const [draft, setDraft] = useState({
    budget: [BUDGET_MIN, BUDGET_MAX],
    durations: [],
    types: initialType && tripTypes.includes(initialType) ? [initialType] : [],
    cities: [],
  });
  const [applied, setApplied] = useState(draft);
  const [page, setPage] = useState(1);

  const toggleIn = (key, value) => setDraft((d) => ({
    ...d,
    [key]: d[key].includes(value) ? d[key].filter((v) => v !== value) : [...d[key], value],
  }));

  const results = useMemo(() => continent.trips.filter((trip) => {
    if (trip.price < applied.budget[0] || trip.price > applied.budget[1]) return false;
    if (applied.durations.length
      && !applied.durations.some((id) => durationOptions.find((o) => o.id === id).test(trip.days))) return false;
    if (applied.types.length && !applied.types.includes(trip.type)) return false;
    if (applied.cities.length) {
      const named = continent.filterCities.includes(trip.city);
      const match = applied.cities.some((c) => (c === 'أخرى' ? !named : trip.city === c));
      if (!match) return false;
    }
    return true;
  }), [continent, applied]);

  const pageCount = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const pageTrips = results.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  // Reference shows 1 2 3 even for a single page; extra numbers stay disabled.
  const pageNumbers = Array.from({ length: Math.max(3, pageCount) }, (_, i) => i + 1)
    .filter((n) => n <= Math.max(3, pageCount));

  const applyFilters = () => { setApplied(draft); setPage(1); };
  const resetFilters = () => {
    const empty = { budget: [BUDGET_MIN, BUDGET_MAX], durations: [], types: [], cities: [] };
    setDraft(empty);
    setApplied(empty);
    setPage(1);
  };
  const filtersActive = applied.durations.length || applied.types.length || applied.cities.length
    || applied.budget[0] > BUDGET_MIN || applied.budget[1] < BUDGET_MAX;

  return (
    <main className="continent-page">
      <Header active="destinations" />

      <section className="continent-hero">
        <img className="continent-hero-img" src={continent.hero} alt="" style={{ objectPosition: continent.heroPos }} />
        <div className="continent-hero-shade" aria-hidden="true" />
        <svg className="continent-flight" viewBox="0 0 260 110" aria-hidden="true">
          <path d="M6 92 C 70 84, 112 62, 140 34 C 154 20, 176 16, 186 28 C 196 40, 184 56, 170 52 C 158 49, 160 34, 172 32 C 200 26, 232 36, 252 54" />
        </svg>
        <Plane className="continent-plane" size={36} fill="currentColor" aria-hidden="true" />
        <div className="wrap-wide continent-hero-text">
          <h1>{continent.title}</h1>
          <p>{continent.subtitle}</p>
        </div>
        <svg className="continent-wave" viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 56 C 240 98, 520 20, 820 34 C 1100 46, 1280 58, 1440 36 L1440 90 L0 90 Z" />
        </svg>
        <nav className="wrap-wide breadcrumb" aria-label="مسار التنقل">
          <a href="/"><Home size={13} />الرئيسية</a>
          <ChevronLeft size={14} />
          <a href="/destinations">الوجهات السياحية</a>
          <ChevronLeft size={14} />
          <span aria-current="page">{continent.name}</span>
        </nav>
      </section>

      <div className="wrap-wide continent-layout">
        <div className="continent-chips" role="navigation" aria-label="القارات">
          <a href="/destinations" className={`chip chip-all${isAll ? ' active' : ''}`}>
            <LayoutGrid size={16} />
            عرض كل الوجهات
          </a>
          {continentsData.map((c) => (
            <a
              key={c.slug}
              href={`/destinations/${c.slug}`}
              className={`chip${continent.slug === c.slug ? ' active' : ''}`}
              aria-current={continent.slug === c.slug ? 'page' : undefined}
            >
              <ContinentIcon name={c.name} />
              {c.name}
            </a>
          ))}
        </div>

        <aside className="filter-panel" aria-label="تصفية النتائج">
          <h2 className="filter-head"><Filter size={18} fill="currentColor" />تصفية النتائج</h2>
          <div className="filter-body">
            <FilterGroup icon={Coins} title="الميزانية">
              <div className="budget-slider">
                <div
                  className="budget-track"
                  style={{
                    insetInlineStart: `${((draft.budget[0] - BUDGET_MIN) / (BUDGET_MAX - BUDGET_MIN)) * 100}%`,
                    insetInlineEnd: `${100 - ((draft.budget[1] - BUDGET_MIN) / (BUDGET_MAX - BUDGET_MIN)) * 100}%`,
                  }}
                />
                <input
                  type="range" min={BUDGET_MIN} max={BUDGET_MAX} step="50" value={draft.budget[0]}
                  aria-label="أقل ميزانية"
                  onChange={(e) => setDraft((d) => ({ ...d, budget: [Math.min(+e.target.value, d.budget[1] - 50), d.budget[1]] }))}
                />
                <input
                  type="range" min={BUDGET_MIN} max={BUDGET_MAX} step="50" value={draft.budget[1]}
                  aria-label="أعلى ميزانية"
                  onChange={(e) => setDraft((d) => ({ ...d, budget: [d.budget[0], Math.max(+e.target.value, d.budget[0] + 50)] }))}
                />
              </div>
              <p className="budget-label" dir="ltr">${draft.budget[0]} - ${draft.budget[1]}</p>
            </FilterGroup>

            <FilterGroup icon={CalendarDays} title="مدة الرحلة">
              {durationOptions.map((o) => (
                <CheckRow
                  key={o.id} label={o.label}
                  checked={draft.durations.includes(o.id)}
                  onChange={() => toggleIn('durations', o.id)}
                />
              ))}
            </FilterGroup>

            <FilterGroup icon={Plane} title="نوع الرحلة">
              {tripTypes.map((type) => (
                <CheckRow
                  key={type} label={type}
                  checked={draft.types.includes(type)}
                  onChange={() => toggleIn('types', type)}
                />
              ))}
            </FilterGroup>

            <FilterGroup icon={MapPin} title="المدينة">
              {[...continent.filterCities, 'أخرى'].map((city) => (
                <CheckRow
                  key={city} label={city}
                  checked={draft.cities.includes(city)}
                  onChange={() => toggleIn('cities', city)}
                />
              ))}
            </FilterGroup>

            <button type="button" className="btn btn-yellow filter-search" onClick={applyFilters}>
              <Search size={15} strokeWidth={2.8} />
              بحث
            </button>
            {filtersActive ? (
              <button type="button" className="filter-reset" onClick={resetFilters}>إعادة تعيين التصفية</button>
            ) : null}
          </div>
        </aside>

        <section className="continent-main" id="book">
          <div className="continent-title">
            <Star size={25} className="star-icon" fill="currentColor" />
            <div>
              <h2>{continent.heading}</h2>
              <p>{continent.headingSub}</p>
            </div>
          </div>

          {pageTrips.length ? (
            <div className="trip-grid">
              {pageTrips.map((trip) => <TripCard key={`${trip.title}-${trip.city}`} trip={trip} />)}
            </div>
          ) : (
            <div className="no-results">
              <p>لا توجد رحلات مطابقة لاختياراتك.</p>
              <button type="button" className="btn btn-navy" onClick={resetFilters}>عرض كل الرحلات</button>
            </div>
          )}

          <nav className="pagination" aria-label="صفحات النتائج">
            <button
              type="button" aria-label="الصفحة التالية" disabled={safePage >= pageCount}
              onClick={() => setPage(safePage + 1)}
            >
              <ChevronLeft size={16} />
            </button>
            {pageNumbers.map((n) => (
              <button
                key={n} type="button"
                className={n === safePage ? 'active' : ''}
                aria-current={n === safePage ? 'page' : undefined}
                disabled={n > pageCount}
                onClick={() => setPage(n)}
              >
                {n}
              </button>
            ))}
            <button
              type="button" aria-label="الصفحة السابقة" disabled={safePage <= 1}
              onClick={() => setPage(safePage - 1)}
            >
              <ChevronRight size={16} />
            </button>
          </nav>
        </section>
      </div>

      <section className="features-strip" aria-label="مزايا سكاي تور">
        <div className="strip-cta">
          <Plane size={15} fill="currentColor" aria-hidden="true" />
          <strong>مع سكاي تور .. رحلتك أسهل وأجمل</strong>
        </div>
        <div className="strip-item"><Globe size={15} /><span>رحلات إلى جميع أنحاء العالم</span></div>
        <div className="strip-item"><Plane size={15} fill="currentColor" /><span>أفضل الأسعار</span></div>
        <div className="strip-item"><ShieldCheck size={15} /><span>حجز آمن وموثوق</span></div>
        <div className="strip-item"><Headphones size={15} /><span>دعم فني على مدار الساعة</span></div>
      </section>

      <Footer />
    </main>
  );
}
