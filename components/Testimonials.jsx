'use client';

import { useState } from 'react';
import { Star, ChevronLeft, ChevronRight } from 'lucide-react';
import { testimonials } from '../lib/data';

export default function Testimonials() {
  const [offset, setOffset] = useState(0);
  const ordered = testimonials.map((_, i) => testimonials[(i + offset) % testimonials.length]);

  return (
    <section className="section wrap testimonials">
      <div className="testi-title">
        <h2>آراء عملائنا <Star className="star-icon" size={20} fill="currentColor" /></h2>
        <p>ثقتكم .. سر نجاحنا</p>
      </div>

      <div className="testi-row">
        <button
          className="testi-arrow"
          aria-label="التالي"
          onClick={() => setOffset((o) => (o + 1) % testimonials.length)}
        >
          <ChevronRight size={22} />
        </button>

        {ordered.map((t) => (
          <article className="testi-card" key={t.name}>
            <div className="testi-text">
              <p className="quote">{t.quote}</p>
              <p className="testi-name">
                {t.name}
                <span className="stars" aria-label="5 نجوم">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={13} fill="currentColor" />
                  ))}
                </span>
              </p>
            </div>
            <img src={t.img} alt={t.name} />
          </article>
        ))}

        <button
          className="testi-arrow"
          aria-label="السابق"
          onClick={() => setOffset((o) => (o + testimonials.length - 1) % testimonials.length)}
        >
          <ChevronLeft size={22} />
        </button>
      </div>
    </section>
  );
}
