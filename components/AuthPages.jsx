'use client';

import { useState } from 'react';
import {
  ArrowLeft, BadgeCheck, Eye, EyeOff, Lock, Mail, Phone, User, UserPlus,
} from 'lucide-react';
import Header from './Header';
import Footer from './Footer';

const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
const phoneOk = (v) => /^[+\d][\d\s-]{7,}$/.test(v.trim());

function GoogleIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="12" fill="#1877F2" />
      <path fill="#fff" d="M13.4 21v-7h2.4l.4-3h-2.8V9.1c0-.9.3-1.5 1.6-1.5h1.3V4.9c-.3 0-1.1-.1-2-.1-2 0-3.4 1.2-3.4 3.5V11H8.5v3h2.4v7h2.5z" />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#111" d="M17.05 12.54c-.03-2.9 2.37-4.28 2.48-4.35-1.35-1.98-3.46-2.25-4.21-2.28-1.79-.18-3.5 1.06-4.4 1.06-.91 0-2.31-1.03-3.8-1-1.95.03-3.75 1.14-4.76 2.88-2.03 3.52-.52 8.74 1.46 11.6.97 1.4 2.12 2.97 3.63 2.91 1.46-.06 2.01-.94 3.77-.94s2.26.94 3.8.91c1.57-.02 2.57-1.42 3.53-2.83 1.11-1.63 1.57-3.21 1.6-3.29-.04-.02-3.07-1.18-3.1-4.67zM14.16 4.06c.8-.97 1.34-2.32 1.19-3.66-1.15.05-2.55.77-3.38 1.74-.74.86-1.39 2.23-1.22 3.55 1.29.1 2.6-.65 3.41-1.63z" />
    </svg>
  );
}

function Field({ label, icon: Icon, error, children }) {
  return (
    <label className="auth-field">
      <span>{label}</span>
      <span className={`auth-input${error ? ' has-error' : ''}`}>
        {children}
        <Icon size={17} className="auth-input-icon" aria-hidden="true" />
      </span>
      {error && <span className="auth-error" role="alert">{error}</span>}
    </label>
  );
}

function PasswordField({ label, value, onChange, error, autoComplete }) {
  const [show, setShow] = useState(false);
  return (
    <Field label={label} icon={Lock} error={error}>
      <input
        type={show ? 'text' : 'password'}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        placeholder="••••••••"
      />
      <button
        type="button"
        className="auth-eye"
        aria-label={show ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
        onClick={() => setShow(!show)}
      >
        {show ? <EyeOff size={17} /> : <Eye size={17} />}
      </button>
    </Field>
  );
}

function SocialButtons({ onNotice }) {
  const items = [
    { name: 'Google', icon: <GoogleIcon /> },
    { name: 'Facebook', icon: <FacebookIcon /> },
    { name: 'Apple', icon: <AppleIcon /> },
  ];
  return (
    <>
      <div className="auth-divider" aria-hidden="true"><span>أو</span></div>
      <div className="auth-socials">
        {items.map((s) => (
          <button
            key={s.name}
            type="button"
            className="auth-social"
            aria-label={`المتابعة عبر ${s.name}`}
            onClick={() => onNotice(`تسجيل الدخول عبر ${s.name} تجريبي في هذه النسخة، ولم يتم إنشاء حساب حقيقي.`)}
          >
            {s.icon}
          </button>
        ))}
      </div>
    </>
  );
}

function SuccessCard({ title, text, primary, secondary }) {
  return (
    <div className="auth-success">
      <span className="auth-success-icon"><BadgeCheck size={34} /></span>
      <h2>{title}</h2>
      <p>{text}</p>
      <a className="btn btn-yellow auth-submit" href={primary.href}>
        {primary.label}<ArrowLeft size={16} strokeWidth={2.8} />
      </a>
      <a className="btn btn-outline auth-secondary" href={secondary.href}>{secondary.label}</a>
    </div>
  );
}

function AuthShell({ active, bg, bgPos, welcome, welcomeClass = '', children }) {
  return (
    <main>
      <Header active={active} />
      <section className="auth-section">
        <img className="auth-bg" src={bg} alt="" style={{ objectPosition: bgPos }} />
        <div className="auth-shade" aria-hidden="true" />
        <div className="auth-inner">
          <div className="auth-card">{children}</div>
          <div className={`auth-welcome ${welcomeClass}`}>{welcome}</div>
        </div>
        <svg className="auth-wave" viewBox="0 0 1440 70" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 70 C300 12 720 58 1080 30 C1260 16 1380 30 1440 44 L1440 70 Z" fill="#062a5e" />
          <path d="M0 62 C300 6 720 52 1080 24 C1260 10 1380 24 1440 38" fill="none" stroke="#ffc400" strokeWidth="5" />
        </svg>
      </section>
      <Footer />
    </main>
  );
}

/* ---------------- تسجيل الدخول ---------------- */
export function LoginPage() {
  const [id, setId] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState('');
  const [done, setDone] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!id.trim()) errs.id = 'من فضلك أدخل البريد الإلكتروني أو رقم الهاتف.';
    else if (!emailOk(id) && !phoneOk(id)) errs.id = 'أدخل بريدًا إلكترونيًا صحيحًا أو رقم هاتف صحيحًا.';
    if (!password) errs.password = 'من فضلك أدخل كلمة المرور.';
    else if (password.length < 6) errs.password = 'كلمة المرور قصيرة، يجب ألا تقل عن 6 أحرف.';
    setErrors(errs);
    setNotice('');
    if (Object.keys(errs).length === 0) setDone(true);
  };

  return (
    <AuthShell
      active="login"
      bg="/images/stock/hero-europe.jpg"
      bgPos="68% 55%"
      welcomeClass="auth-welcome-center"
      welcome={(
        <>
          <h2>مرحباً <span>بعودتك!</span></h2>
          <p>سجل دخولك الآن لمتابعة رحلاتك<br />والحجز بسهولة</p>
        </>
      )}
    >
      {done ? (
        <SuccessCard
          title="تم تسجيل الدخول بنجاح"
          text="أهلاً بعودتك إلى SkyTour. هذه نسخة تجريبية للعرض، ولم يتم التحقق من حساب حقيقي."
          primary={{ label: 'متابعة الحجز', href: '/booking/track' }}
          secondary={{ label: 'العودة للرئيسية', href: '/' }}
        />
      ) : (
        <>
          <span className="auth-avatar"><User size={27} /></span>
          <h1>تسجيل الدخول</h1>
          <p className="auth-subtitle">أدخل بياناتك للوصول إلى حسابك</p>
          <form className="auth-form" onSubmit={submit} noValidate>
            <Field label="البريد الإلكتروني أو رقم الهاتف" icon={Mail} error={errors.id}>
              <input
                type="text"
                value={id}
                onChange={(e) => setId(e.target.value)}
                autoComplete="username"
                placeholder="example@mail.com"
              />
            </Field>
            <PasswordField
              label="كلمة المرور"
              value={password}
              onChange={setPassword}
              error={errors.password}
              autoComplete="current-password"
            />
            <div className="auth-row">
              <label className="auth-check">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                />
                تذكرني
              </label>
              <button
                type="button"
                className="auth-forgot"
                onClick={() => setNotice('استعادة كلمة المرور تجريبية في هذه النسخة، ولن يصلك بريد حقيقي.')}
              >
                نسيت كلمة المرور؟
              </button>
            </div>
            {notice && <p className="auth-notice" role="status">{notice}</p>}
            <button type="submit" className="btn btn-yellow auth-submit">
              تسجيل الدخول<ArrowLeft size={16} strokeWidth={2.8} />
            </button>
          </form>
          <SocialButtons onNotice={setNotice} />
          <p className="auth-switch">
            ليس لديك حساب؟ <a href="/signup">إنشاء حساب</a>
          </p>
        </>
      )}
    </AuthShell>
  );
}

/* ---------------- إنشاء حساب ---------------- */
export function SignupPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [agree, setAgree] = useState(false);
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState('');
  const [done, setDone] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!name.trim()) errs.name = 'من فضلك أدخل الاسم الكامل.';
    if (!email.trim()) errs.email = 'من فضلك أدخل البريد الإلكتروني.';
    else if (!emailOk(email)) errs.email = 'أدخل بريدًا إلكترونيًا صحيحًا.';
    if (!phone.trim()) errs.phone = 'من فضلك أدخل رقم الهاتف.';
    else if (!phoneOk(phone)) errs.phone = 'أدخل رقم هاتف صحيحًا.';
    if (!password) errs.password = 'من فضلك أدخل كلمة المرور.';
    else if (password.length < 6) errs.password = 'كلمة المرور قصيرة، يجب ألا تقل عن 6 أحرف.';
    if (!confirm) errs.confirm = 'من فضلك أكّد كلمة المرور.';
    else if (confirm !== password) errs.confirm = 'تأكيد كلمة المرور لا يطابق كلمة المرور.';
    if (!agree) errs.agree = 'يجب الموافقة على الشروط والأحكام وسياسة الخصوصية أولًا.';
    setErrors(errs);
    setNotice('');
    if (Object.keys(errs).length === 0) setDone(true);
  };

  return (
    <AuthShell
      active="signup"
      bg="/images/stock/auth-signup.jpg"
      bgPos="0% 40%"
      welcome={(
        <p className="auth-script">Travel<br />The World</p>
      )}
    >
      {done ? (
        <SuccessCard
          title="تم إنشاء الحساب بنجاح"
          text={`أهلاً بك${name.trim() ? ` يا ${name.trim().split(' ')[0]}` : ''} في عائلة SkyTour. هذه نسخة تجريبية للعرض، ولم يتم حفظ حساب أو كلمة مرور حقيقية.`}
          primary={{ label: 'ابدأ رحلتك الآن', href: '/destinations' }}
          secondary={{ label: 'العودة للرئيسية', href: '/' }}
        />
      ) : (
        <>
          <span className="auth-avatar"><UserPlus size={27} /></span>
          <h1>إنشاء حساب جديد</h1>
          <p className="auth-subtitle">انضم إلى عائلة SkyTour واستمتع برحلات مميزة</p>
          <form className="auth-form" onSubmit={submit} noValidate>
            <Field label="الاسم الكامل" icon={User} error={errors.name}>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
                placeholder="أدخل اسمك الكامل"
              />
            </Field>
            <Field label="البريد الإلكتروني" icon={Mail} error={errors.email}>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                placeholder="example@mail.com"
              />
            </Field>
            <Field label="رقم الهاتف" icon={Phone} error={errors.phone}>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                autoComplete="tel"
                placeholder="01xxxxxxxxx"
              />
            </Field>
            <PasswordField
              label="كلمة المرور"
              value={password}
              onChange={setPassword}
              error={errors.password}
              autoComplete="new-password"
            />
            <PasswordField
              label="تأكيد كلمة المرور"
              value={confirm}
              onChange={setConfirm}
              error={errors.confirm}
              autoComplete="new-password"
            />
            <label className="auth-check auth-agree">
              <input
                type="checkbox"
                checked={agree}
                onChange={(e) => setAgree(e.target.checked)}
              />
              أوافق على الشروط والأحكام وسياسة الخصوصية
            </label>
            {errors.agree && <span className="auth-error" role="alert">{errors.agree}</span>}
            {notice && <p className="auth-notice" role="status">{notice}</p>}
            <button type="submit" className="btn btn-yellow auth-submit">
              إنشاء حساب<ArrowLeft size={16} strokeWidth={2.8} />
            </button>
          </form>
          <SocialButtons onNotice={setNotice} />
          <p className="auth-switch">
            لديك حساب بالفعل؟ <a href="/login">تسجيل الدخول</a>
          </p>
        </>
      )}
    </AuthShell>
  );
}
