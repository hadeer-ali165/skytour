import { ChevronLeft } from 'lucide-react';
import Header from './Header';
import SearchBar from './SearchBar';

export default function Hero() {
  return (
    <section className="hero">
      <div className="hero-bg" aria-hidden="true">
        <img className="hero-img" src="/images/originals/hero.jpg" alt="" />
        <div className="hero-shade" />
      </div>
      <Header />

      <div className="hero-content wrap">
        <div className="hero-text">
          <svg className="flight-path" viewBox="0 0 220 90" aria-hidden="true">
            <path d="M8 78 C 60 70, 95 55, 120 30 C 132 18, 150 14, 158 24 C 166 34, 156 48, 144 44 C 134 41, 136 28, 146 26 C 170 21, 195 30, 214 44" />
          </svg>
          <h1>
            اكتشف العالم
            <span>مع سكاي تور</span>
          </h1>
          <p>رحلات مميزة .. تجارب لا تُنسى</p>
          <a className="btn btn-yellow hero-cta" href="#offers">
            <span className="cta-arrow"><ChevronLeft size={18} strokeWidth={3} /></span>
            ابدأ رحلتك الآن
          </a>
        </div>
        <div className="travel-script" aria-hidden="true">Travel<br />The World</div>
      </div>

      <div className="wrap search-wrap">
        <SearchBar />
      </div>
    </section>
  );
}
