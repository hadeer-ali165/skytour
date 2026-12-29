'use client';

import { useState } from 'react';
import { Send, Facebook, Instagram, Youtube, Twitter, Linkedin } from 'lucide-react';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [done, setDone] = useState(false);

  return (
    <footer className="footer">
      <img className="footer-img" src="/images/originals/footer.jpg" alt="" aria-hidden="true" />
      <div className="footer-shade" aria-hidden="true" />

      <div className="wrap footer-grid">
        <div className="newsletter">
          <h3>اشترك في نشرتنا البريدية</h3>
          <p>لتصلك أحدث العروض والرحلات</p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (email.trim()) setDone(true);
            }}
          >
            <input
              type="email"
              placeholder="أدخل بريدك الإلكتروني"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-label="البريد الإلكتروني"
            />
            <button type="submit" aria-label="اشترك"><Send size={18} /></button>
          </form>
          {done && <p className="newsletter-done">تمام، تم تسجيل بريدك في المعاينة.</p>}
        </div>

        <nav className="footer-col" aria-label="خدمة العملاء">
          <h3>خدمة العملاء</h3>
          <a href="/booking/track">تواصل معنا</a>
          <a href="/about/faq">الدعم الفني</a>
          <a href="/about/faq">الأسئلة الشائعة</a>
        </nav>

        <nav className="footer-col" aria-label="روابط سريعة">
          <h3>روابط سريعة</h3>
          <a href="/destinations">الوجهات السياحية</a>
          <a href="#offers">الأسعار</a>
          <a href="/booking">الحجوزات</a>
          <a href="/about">عن الشركة</a>
          <a href="/login">تسجيل الدخول</a>
          <a href="/signup">إنشاء حساب</a>
        </nav>

        <div className="footer-brand">
          <img className="footer-logo" src="/images/logo-transparent.png" alt="SkyTour" />
          <p>مع سكاي تور .. رحلتك القادمة تبدأ من هنا<br />اكتشف العالم بأسلوب مختلف</p>
          <div className="socials">
            <a href="#" aria-label="فيسبوك"><Facebook size={15} /></a>
            <a href="#" aria-label="إنستجرام"><Instagram size={15} /></a>
            <a href="#" aria-label="يوتيوب"><Youtube size={15} /></a>
            <a href="#" aria-label="إكس"><Twitter size={15} /></a>
            <a href="#" aria-label="لينكدإن"><Linkedin size={15} /></a>
          </div>
        </div>
      </div>

      <p className="copyright wrap">© 2025 SkyTour. جميع الحقوق محفوظة.</p>
    </footer>
  );
}
