const root = document.documentElement;
const theme = document.querySelector('#theme');


root.classList.add('ready');

function setTheme(dark) {
  root.classList.toggle('dark', dark);
  theme.setAttribute('aria-pressed', String(dark));
  theme.textContent = dark ? '☀' : '☾';
}
let dark = matchMedia('(prefers-color-scheme: dark)').matches;
try {
  const saved = localStorage.getItem('theme');
  if (saved) dark = saved === 'dark';
} catch {}
setTheme(dark);
theme.onclick = () => {
  dark = !dark;
  setTheme(dark);
  try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch {}
};

const filters = document.querySelectorAll('.filters button');
for (const filter of filters) {
  filter.onclick = () => {
    for (const item of filters) item.setAttribute('aria-pressed',String(item === filter));
    for (const card of document.querySelectorAll('.project')) {
      card.hidden = filter !== filters[0] && card.dataset.lang !== filter.textContent;
    }
  };
}

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
if (!reduced.matches) {
  const title = document.querySelector('.hero h1');
  if (title) {
    const value = title.textContent;
    title.setAttribute('aria-label',value);
    title.style.minHeight = title.offsetHeight + 'px';
    let count = value.indexOf('&');
    const timer = setInterval(() => {
      title.textContent = value.slice(0, ++count);
      if (count >= value.length) {
        clearInterval(timer);
        title.style.minHeight = '';
      }
    }, 85);
  }
}

// Move one card at a time to the end without duplicating links or IDs.
for (const rail of document.querySelectorAll('.gallery')) {
  let last = 0;
  let remainder = 0;
  let touching = false;
  rail.addEventListener('pointerdown', () => { touching = true; });
  for (const event of ['pointerup', 'pointercancel']) {
    window.addEventListener(event, () => { touching = false; });
  }

  function advance(now) {
    const elapsed = Math.min(now - last, 64);
    last = now;
    requestAnimationFrame(advance);
    if (reduced.matches || touching || rail.matches(':focus-within, :has(details[open])') ||
        (matchMedia('(hover:hover)').matches && rail.matches(':hover'))) return;
    const bounds = rail.getBoundingClientRect();
    if (bounds.bottom < 0 || bounds.top > innerHeight) return;
    const first = rail.firstElementChild;
    const stride = first.nextElementSibling.offsetLeft - first.offsetLeft;
    remainder += elapsed * 0.032;
    const pixels = Math.floor(remainder);
    if (!pixels) return;
    remainder -= pixels;
    let position = rail.scrollLeft + pixels;
    if (position >= stride) {
      rail.append(first);
      position -= stride;
    }
    rail.scrollLeft = position;
  }
  requestAnimationFrame(advance);
}

for (const cover of document.querySelectorAll('.cover')) {
  cover.addEventListener('error', () => { cover.hidden = true; });
  if (cover.complete && !cover.naturalWidth) cover.hidden = true;
}
