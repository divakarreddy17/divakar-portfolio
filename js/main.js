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
  for (const rail of document.querySelectorAll('.rail')) {
    let direction = 1;
    setInterval(() => {
      if (document.hidden || reduced.matches || rail.matches(':hover,:focus-within') || rail.previousElementSibling?.matches('.controls:focus-within')) return;
      if (rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 1) direction = -1;
      if (rail.scrollLeft <= 0) direction = 1;
      rail.scrollBy({left:direction * (rail.firstElementChild.offsetWidth + 18),behavior:'smooth'});
    },4500);
  }
}

for (const controls of document.querySelectorAll('.controls')) {
  const rail = controls.nextElementSibling;
  for (const [i, button] of [...controls.children].entries()) {
    button.onclick = () => {
      const max = rail.scrollWidth - rail.clientWidth;
      const step = rail.firstElementChild.offsetWidth + 18;
      let left = rail.scrollLeft + (i ? step : -step);
      if (i && rail.scrollLeft >= max - 1) left = 0;
      if (!i && rail.scrollLeft <= 1) left = max;
      rail.scrollTo({left,behavior:reduced.matches ? 'instant' : 'smooth'});
    };
  }
}

