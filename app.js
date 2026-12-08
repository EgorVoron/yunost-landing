const chart = document.querySelector('#chart');
const detail = document.querySelector('#year-detail');
const maximum = Math.max(...chronology.map(entry => entry.poems));

function element(tag, value, className) {
  const node = document.createElement(tag);
  node.textContent = value;
  if (className) node.className = className;
  return node;
}

function showYear(entry) {
  for (const button of chart.children) {
    button.setAttribute('aria-pressed', String(Number(button.dataset.year) === entry.year));
  }
  const heading = document.createElement('div');
  heading.append(
    element('p', 'Темы выбранных текстов', 'year-key'),
    element('h3', entry.theme),
    element('span', 'Стихотворений за год — ' + entry.poems, 'year-count')
  );
  const works = document.createElement('ul');
  for (const work of entry.works) {
    const item = element('li', '«' + work.title + '»');
    item.append(element('small', work.author + ' · № ' + work.issue + ', с. ' + work.page));
    works.append(item);
  }
  detail.replaceChildren(element('strong', entry.year), heading, works);
}

for (const entry of chronology) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'year-button';
  button.dataset.year = entry.year;
  button.setAttribute('aria-label', entry.year + ' год. Стихотворений — ' + entry.poems);
  button.setAttribute('aria-controls', 'year-detail');
  const bed = element('span', '', 'bar-bed');
  const bar = element('span', '', 'bar');
  bar.style.setProperty('--height', (entry.poems / maximum * 100) + '%');
  bed.append(bar);
  button.append(bed, element('span', entry.year));
  button.addEventListener('click', () => showYear(entry));
  chart.append(button);
}
showYear(chronology[0]);

// На широком экране вертикальный путь раскрывает развороты слева направо.
const journey = document.querySelector('.assembly-scroll');
const journeyControls = journey.querySelector('.assembly-controls');
const sheets = [...journey.querySelectorAll('.assembly-sheet')];
const wideJourney = matchMedia('(min-width: 761px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)');
let scrollStep = 0;
let frame = 0;

function positionJourney() {
  frame = 0;
  if (!scrollStep) return;
  const position = Math.max(0, -journey.getBoundingClientRect().top / scrollStep);
  const index = Math.min(sheets.length - 1, Math.floor(position));
  // Часть прокрутки оставляет разворот на месте для чтения.
  const transition = Math.min(1, Math.max(0, (position - index - .35) / .65));
  const progress = Math.min(sheets.length - 1, index + transition);
  journey.style.setProperty('--offset', -100 * progress + '%');
}

function sizeJourney() {
  const availableHeight = innerHeight - journeyControls.offsetHeight;
  const fits = wideJourney.matches && sheets.every(sheet => sheet.offsetHeight <= availableHeight);
  scrollStep = fits ? Math.round(innerHeight * .95) : 0;
  journey.classList.toggle('is-pinned', fits);
  if (fits) {
    const travel = (sheets.length - 1 + .35) * scrollStep;
    journey.style.setProperty('--journey-height', innerHeight + travel + 'px');
    positionJourney();
  }
}

window.addEventListener('scroll', () => {
  if (scrollStep && !frame) frame = requestAnimationFrame(positionJourney);
}, {passive: true});
window.addEventListener('resize', sizeJourney);
wideJourney.addEventListener('change', sizeJourney);
document.fonts.ready.then(sizeJourney);
sizeJourney();
