(() => {
  const html = document.documentElement;
  const language = document.querySelector('#language');
  const theme = document.querySelector('#theme');
  const nav = document.querySelector('nav');
  const cat = document.querySelector('.cat');
  const bubble = document.querySelector('.purr');
  const image = document.querySelector('.scene img');
  const imageAlt = image.alt;
  const strings = Array.from(document.querySelectorAll('[data-en]'), element => ({
    element, zh: element.textContent, en: element.dataset.en
  }));
  const remember = (key, value) => {
    try { localStorage.setItem(key, value); } catch {}
  };
  let en = false;
  try { en = localStorage.getItem('language') === 'en'; } catch {}

  function updateThemeButton() {
    const dark = html.dataset.theme === 'dark';
    const label = dark
      ? (en ? 'Use light mode' : '切换到浅色模式')
      : (en ? 'Use dark mode' : '切换到深色模式');
    theme.setAttribute('aria-label', label);
    theme.title = label;
    document.querySelector('meta[name="theme-color"]').content = dark ? '#1c1d31' : '#fffaf0';
  }

  function updateLanguage() {
    html.lang = en ? 'en' : 'zh-CN';
    document.title = en ? 'Jinwen · Personal site' : 'Jinwen · 个人主页';
    language.lang = en ? 'zh-CN' : 'en';
    language.textContent = en ? '中' : 'EN';
    language.setAttribute('aria-label', en ? '切换至中文' : 'Switch to English');
    nav.setAttribute('aria-label', en ? 'Main navigation' : '主导航');
    cat.setAttribute('aria-label', en ? 'Pet the cat' : '摸摸小猫');
    bubble.textContent = '';
    image.alt = en ? 'A ginger cat naps on a vintage computer next to a plant and a cup of coffee.' : imageAlt;
    for (const item of strings) item.element.textContent = en ? item.en : item.zh;
    updateThemeButton();
  }

  language.addEventListener('click', () => {
    en = !en;
    remember('language', en ? 'en' : 'zh-CN');
    updateLanguage();
  });
  theme.addEventListener('click', () => {
    const next = html.dataset.theme === 'dark' ? 'light' : 'dark';
    html.dataset.theme = next;
    remember('theme', next);
    updateThemeButton();
  });
  updateLanguage();
  document.querySelector('.preferences').hidden = false;

  let meowTimer, pets = 0;
  cat.hidden = false;
  cat.addEventListener('click', () => {
    clearTimeout(meowTimer);
    const sounds = en ? ['Meow!', 'Purr…', 'Zzz…'] : ['喵～', '呼噜呼噜', 'Zzz…'];
    const reaction = pets++ % sounds.length;
    cat.dispatchEvent(new CustomEvent('pet', { detail: reaction }));
    bubble.classList.remove('pop');
    bubble.textContent = sounds[reaction];
    requestAnimationFrame(() => bubble.classList.add('pop'));
    meowTimer = setTimeout(() => { bubble.textContent = ''; }, 1800);
  });

  const items = Array.from(nav.querySelectorAll('a'));
  const projects = document.querySelector('#projects');
  const about = document.querySelector('#about');
  function markSection() {
    const atEnd = Math.ceil(window.scrollY + window.innerHeight) >= html.scrollHeight - 1;
    const threshold = Math.max(116, window.innerHeight * .36);
    let current = '#home';
    if (window.scrollY > 12) {
      if (projects.getBoundingClientRect().top <= threshold) current = '#projects';
      if (about.getBoundingClientRect().top <= threshold || atEnd) current = '#about';
      if (atEnd && location.hash === '#projects' && projects.getBoundingClientRect().top > 50) {
        current = '#projects';
      }
    }
    for (const item of items) {
      if (item.hash === current) item.setAttribute('aria-current', 'location');
      else item.removeAttribute('aria-current');
    }
  }
  for (const event of ['scroll', 'resize', 'hashchange', 'pageshow']) {
    window.addEventListener(event, markSection, {passive: true});
  }
  markSection();

  // One page view per visible production load. Never count previews or in-page actions.
  const canonical = new URL(document.querySelector('link[rel="canonical"]').href);
  if (location.origin !== canonical.origin) return;
  const visits = document.querySelector('.visits');
  visits.hidden = false;
  async function getCount(action) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5500);
    try {
      const response = await fetch('https://abacus.jasoncameron.dev/' + action + '/' + canonical.hostname + '/visits', {
        signal: controller.signal, credentials: 'omit', referrerPolicy: 'no-referrer',
        cache: 'no-store', redirect: 'error'
      });
      if (!response.ok) throw new Error('Counter unavailable');
      const { value } = await response.json();
      if (!Number.isSafeInteger(value) || value < 0) throw new Error('Invalid count');
      return value;
    } finally {
      clearTimeout(timer);
    }
  }
  async function showVisits() {
    if (document.visibilityState !== 'visible') return;
    document.removeEventListener('visibilitychange', showVisits);
    try {
      // A lost response might already have been counted. Only retry with a read.
      const total = await getCount('hit').catch(() => getCount('get'));
      document.querySelector('#visit-count').textContent = total.toLocaleString('en-US');
      visits.querySelector('.visit-unit').hidden = false;
    } catch {
      visits.querySelector('.visit-total').hidden = true;
      visits.querySelector('.visit-error').hidden = false;
    }
  }
  document.addEventListener('visibilitychange', showVisits);
  showVisits();
})();
