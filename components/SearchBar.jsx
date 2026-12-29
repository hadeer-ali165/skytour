'use client';

import { useState } from 'react';
import { MapPin, CalendarDays, Users, Search } from 'lucide-react';
import { destinations } from '../lib/data';

export default function SearchBar() {
  const [destination, setDestination] = useState('');
  const [date, setDate] = useState('');
  const [travelers, setTravelers] = useState('1 شخص');
  const [message, setMessage] = useState('');

  function onSubmit(e) {
    e.preventDefault();
    const parts = [destination || 'أي وجهة', date || 'بدون تاريخ محدد', travelers];
    setMessage(`اخترت: ${parts.join(' · ')} — دي معاينة للبحث، ولسه مفيش حجز حقيقي اتعمل.`);
  }

  return (
    <>
      <form className="search-bar" onSubmit={onSubmit}>
        <label className="search-field">
          <span className="search-label"><MapPin size={15} /> الوجهة السياحية</span>
          <select value={destination} onChange={(e) => setDestination(e.target.value)}>
            <option value="">اختر الوجهة</option>
            {destinations.map((d) => (
              <option key={d.name} value={d.name}>{d.name} — {d.country}</option>
            ))}
          </select>
        </label>

        <label className="search-field">
          <span className="search-label"><CalendarDays size={15} /> تاريخ السفر</span>
          <input
            type="text"
            placeholder="اختر التاريخ"
            onFocus={(e) => { e.currentTarget.type = 'date'; }}
            onBlur={(e) => { if (!e.currentTarget.value) e.currentTarget.type = 'text'; }}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            aria-label="اختر التاريخ"
          />
        </label>

        <label className="search-field">
          <span className="search-label"><Users size={15} /> عدد المسافرين</span>
          <select value={travelers} onChange={(e) => setTravelers(e.target.value)}>
            {['1 شخص', '2 شخص', '3 أشخاص', '4 أشخاص', '5 أشخاص فأكثر'].map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
        </label>

        <button className="btn btn-yellow search-btn" type="submit">
          <Search size={17} strokeWidth={2.8} />
          بحث عن رحلة
        </button>
      </form>
      {message && <p className="search-message" role="status">{message}</p>}
    </>
  );
}
