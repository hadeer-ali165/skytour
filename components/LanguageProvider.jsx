'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { monthNames, patterns, translations } from '../lib/translations';

const LanguageContext = createContext({ lang: 'ar', setLang: () => {}, toggleLang: () => {} });

export function useLanguage() {
  return useContext(LanguageContext);
}

const ARABIC = /[\u0600-\u06FF]/;
const ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];

/* Longest-first phrase list for substring fallback inside mixed strings. */
const phrases = Object.keys(translations)
  .filter((k) => k.length > 2)
  .sort((a, b) => b.length - a.length);

export function translateString(raw) {
  if (!raw || !ARABIC.test(raw)) return raw;
  const lead = raw.match(/^\s*/)[0];
  const trail = raw.match(/\s*$/)[0];
  const core = raw.trim().replace(/\s+/g, ' ');
  if (translations[core]) return lead + translations[core] + trail;
  for (const [re, fn] of patterns) {
    const m = core.match(re);
    if (m) {
      const inner = m[1] ? translateString(m[1]) : m[1];
      return lead + fn(m, inner) + trail;
    }
  }
  let out = core;
  for (const phrase of phrases) {
    if (out.includes(phrase)) out = out.split(phrase).join(translations[phrase]);
  }
  for (const [ar, en] of Object.entries(monthNames)) {
    if (out.includes(ar)) out = out.split(ar).join(en);
  }
  return lead + out + trail;
}

/* Originals are remembered so switching back to Arabic restores the
   exact original text/attributes. */
const textOriginals = new WeakMap();
const attrOriginals = new WeakMap();

function isSkipped(node) {
  const el = node.nodeType === 1 ? node : node.parentElement;
  return !el || el.closest('[data-no-translate], script, style, noscript');
}

function translateTextNode(node) {
  if (isSkipped(node)) return;
  if (!textOriginals.has(node)) {
    if (!ARABIC.test(node.nodeValue)) return;
    textOriginals.set(node, node.nodeValue);
  }
  const original = textOriginals.get(node);
  const translated = translateString(original);
  if (node.nodeValue !== translated) node.nodeValue = translated;
}

function restoreTextNode(node) {
  if (textOriginals.has(node) && node.nodeValue !== textOriginals.get(node)) {
    node.nodeValue = textOriginals.get(node);
  }
}

function translateElementAttrs(el) {
  if (isSkipped(el)) return;
  for (const attr of ATTRS) {
    const value = el.getAttribute && el.getAttribute(attr);
    if (!value) continue;
    let store = attrOriginals.get(el);
    if (!store) { store = {}; attrOriginals.set(el, store); }
    if (!(attr in store)) {
      if (!ARABIC.test(value)) continue;
      store[attr] = value;
    }
    const translated = translateString(store[attr]);
    if (value !== translated) el.setAttribute(attr, translated);
  }
}

function restoreElementAttrs(el) {
  const store = attrOriginals.get(el);
  if (!store) return;
  for (const [attr, original] of Object.entries(store)) {
    if (el.getAttribute(attr) !== original) el.setAttribute(attr, original);
  }
}

function walk(root, textFn, elFn) {
  if (!root) return;
  if (root.nodeType === 3) { textFn(root); return; }
  if (root.nodeType !== 1) return;
  elFn(root);
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  let node;
  while ((node = walker.nextNode())) {
    if (node.nodeType === 3) textFn(node);
    else elFn(node);
  }
}

export default function LanguageProvider({ children }) {
  const [lang, setLangState] = useState('ar');
  const langRef = useRef('ar');
  const observerRef = useRef(null);
  const titleOriginalRef = useRef(null);

  const applyLanguage = useCallback((next) => {
    langRef.current = next;
    document.documentElement.lang = next;
    document.documentElement.dir = next === 'en' ? 'ltr' : 'rtl';
    if (titleOriginalRef.current === null) titleOriginalRef.current = document.title;
    document.title = next === 'en'
      ? translateString(titleOriginalRef.current)
      : titleOriginalRef.current;
    if (next === 'en') {
      walk(document.body, translateTextNode, translateElementAttrs);
    } else {
      walk(document.body, restoreTextNode, restoreElementAttrs);
    }
  }, []);

  const setLang = useCallback((next) => {
    setLangState(next);
    try { localStorage.setItem('skytour-lang', next); } catch { /* private mode */ }
    applyLanguage(next);
  }, [applyLanguage]);

  const toggleLang = useCallback(() => {
    setLang(langRef.current === 'en' ? 'ar' : 'en');
  }, [setLang]);

  /* Restore the saved choice on first load, then keep translating any
     content React renders later (dropdowns, validation, toasts...). */
  useEffect(() => {
    let saved = 'ar';
    try { saved = localStorage.getItem('skytour-lang') || 'ar'; } catch { /* ignore */ }
    if (saved === 'en') {
      setLangState('en');
      langRef.current = 'en';
      document.documentElement.lang = 'en';
      document.documentElement.dir = 'ltr';
      /* Wait until hydration settles before rewriting server-rendered
         text, otherwise React reports a hydration text mismatch on
         pages whose content hydrates late (e.g. /booking/track). */
      const apply = () => applyLanguage('en');
      if ('requestIdleCallback' in window) requestIdleCallback(apply, { timeout: 900 });
      else setTimeout(apply, 350);
    }
    const observer = new MutationObserver((mutations) => {
      if (langRef.current !== 'en') return;
      if (ARABIC.test(document.title)) {
        titleOriginalRef.current = document.title;
        document.title = translateString(document.title);
      }
      for (const mutation of mutations) {
        if (mutation.type === 'attributes') {
          const el = mutation.target;
          const value = el.getAttribute(mutation.attributeName);
          if (value && ARABIC.test(value)) {
            let store = attrOriginals.get(el);
            if (!store) { store = {}; attrOriginals.set(el, store); }
            store[mutation.attributeName] = value;
          }
          translateElementAttrs(el);
        } else if (mutation.type === 'characterData') {
          const node = mutation.target;
          /* React wrote fresh Arabic text: forget the stale original. */
          if (ARABIC.test(node.nodeValue)) textOriginals.delete(node);
          translateTextNode(node);
        } else {
          mutation.addedNodes.forEach((node) => walk(node, translateTextNode, translateElementAttrs));
        }
      }
    });
    observer.observe(document.body, {
      childList: true, subtree: true, characterData: true,
      attributes: true, attributeFilter: ATTRS,
    });
    observer.observe(document.head, { childList: true, subtree: true, characterData: true });
    observerRef.current = observer;
    return () => observer.disconnect();
  }, [applyLanguage]);

  /* Client-side navigation swaps the page content; re-apply so the new
     page is translated even before the observer batch runs. */
  useEffect(() => {
    if (lang === 'en') applyLanguage('en');
  }, [lang, applyLanguage]);

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang }}>
      {children}
    </LanguageContext.Provider>
  );
}
