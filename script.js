const heroCompare = document.querySelector('#hero-compare');
const heroRange = document.querySelector('#hero-range');
if (heroCompare && heroRange) {
  let heroPosition = Number(heroRange.value);
  let heroTarget = heroPosition;
  let heroFrame = 0;
  const reduceHeroMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const updateHero = () => {
    heroTarget = Number(heroRange.value);
    heroRange.setAttribute('aria-valuetext', `${heroRange.value}% of the 1985 Shibuya photograph visible`);
    if (reduceHeroMotion) {
      heroPosition = heroTarget;
      heroCompare.style.setProperty('--split', `${heroPosition}%`);
      return;
    }
    if (heroFrame) cancelAnimationFrame(heroFrame);
    const move = () => {
      heroPosition += (heroTarget - heroPosition) * .24;
      if (Math.abs(heroTarget - heroPosition) < .08) heroPosition = heroTarget;
      heroCompare.style.setProperty('--split', `${heroPosition}%`);
      heroFrame = heroPosition === heroTarget ? 0 : requestAnimationFrame(move);
    };
    heroFrame = requestAnimationFrame(move);
  };
  updateHero();
  heroRange.addEventListener('input', updateHero);
  heroRange.addEventListener('keydown', event => {
    const step = Number(heroRange.step) || 1;
    let value = Number(heroRange.value);
    if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') value -= step;
    else if (event.key === 'ArrowRight' || event.key === 'ArrowUp') value += step;
    else if (event.key === 'PageDown') value -= step * 5;
    else if (event.key === 'PageUp') value += step * 5;
    else if (event.key === 'Home') value = Number(heroRange.min);
    else if (event.key === 'End') value = Number(heroRange.max);
    else return;
    event.preventDefault();
    heroRange.value = String(Math.max(Number(heroRange.min), Math.min(Number(heroRange.max), value)));
    heroRange.dispatchEvent(new Event('input', { bubbles: true }));
  });
  heroRange.addEventListener('focus', () => heroCompare.classList.add('keyboard-focus'));
  heroRange.addEventListener('blur', () => heroCompare.classList.remove('keyboard-focus'));
}

const menu = document.querySelector('.menu');
const nav = document.querySelector('#navigation');
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', String(open));
  menu.querySelector('span').textContent = open ? '−' : '＋';
  nav.classList.toggle('open', open);
});

const revealTargets = document.querySelectorAll(
  '.hero-inner, .hero-photo-label, .hero-compare-note, .principle, #guide > .section-head, #guide > .lens, .topic, ' +
  '#timeline > *, #quiz > *, .quiz-takeaway, #sources > .section-head, .source-list li, .hero-image-credits, ' +
  '#project > *, #author > *'
);
const reduceTopicMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (revealTargets.length && 'IntersectionObserver' in window && !reduceTopicMotion) {
  document.body.classList.add('site-motion-ready');
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -8% 0px' });
  revealTargets.forEach((target, index) => {
    target.classList.add('site-reveal');
    target.style.setProperty('--reveal-order', Math.min(index % 5, 4));
    revealObserver.observe(target);
  });
}
document.querySelectorAll('.look-closer').forEach(details => {
  const summary = details.querySelector('summary');
  const content = details.querySelector('p');
  summary.addEventListener('click', event => {
    if (reduceTopicMotion || !content.animate || details.dataset.animating) return;
    event.preventDefault();
    const closing = details.open;
    details.dataset.animating = 'true';
    if (!closing) details.open = true;
    const height = content.getBoundingClientRect().height;
    content.style.overflow = 'hidden';
    const animation = content.animate(
      closing
        ? [{height: `${height}px`, opacity: 1, transform: 'translateY(0)'}, {height: '0px', opacity: 0, transform: 'translateY(-5px)'}]
        : [{height: '0px', opacity: 0, transform: 'translateY(-5px)'}, {height: `${content.scrollHeight}px`, opacity: 1, transform: 'translateY(0)'}],
      {duration: 320, easing: 'cubic-bezier(.2,.75,.25,1)'}
    );
    animation.onfinish = () => {
      if (closing) details.open = false;
      content.style.removeProperty('overflow');
      delete details.dataset.animating;
      animation.cancel();
    };
  });
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); menu.querySelector('span').textContent = '＋';
}));

const photoDialog = document.querySelector('.photo-dialog');
document.querySelectorAll('.photo-open').forEach(button => button.addEventListener('click', () => {
  const image = document.querySelector('#dialog-image');
  image.src = button.dataset.full;
  image.alt = button.querySelector('img').alt;
  document.querySelector('#photo-caption').textContent = button.dataset.caption;
  photoDialog.showModal();
}));
photoDialog.addEventListener('click', event => { if (event.target === photoDialog) photoDialog.close(); });
document.addEventListener('keydown', event => { if (event.key === 'Escape' && photoDialog.open) photoDialog.close(); });

const lenses = [...document.querySelectorAll('.lens-btn')];
lenses.forEach(button => button.addEventListener('click', () => {
  lenses.forEach(item => { const selected = item === button; item.classList.toggle('selected', selected); item.setAttribute('aria-pressed', String(selected)); });
  document.querySelectorAll('.topic').forEach(topic => topic.dataset.focus = button.dataset.lens);
}));

const moments = [
  {key:'edo',label:'EDO PERIOD · 1603–1868',title:'Cities and popular culture grow.',copy:'Under Tokugawa rule, a long period of relative peace supported urban growth and commercial culture. Kabuki and woodblock prints reached new audiences, while life continued to differ by class and region.',src:'https://commons.wikimedia.org/wiki/Special:FilePath/%E6%9D%B1%E6%B5%B7%E9%81%93%E4%BA%94%E5%8D%81%E4%B8%89%E6%AC%A1_%E6%97%A5%E6%9C%AC%E6%A9%8B-Nihon_bashi_MET_DP122881.jpg?width=1400',alt:'Utagawa Hiroshige’s woodblock print of travelers crossing Nihonbashi in Edo-period Japan',caption:'Utagawa Hiroshige, Nihonbashi, c. 1848 · Metropolitan Museum of Art · ',href:'https://commons.wikimedia.org/wiki/File:%E6%9D%B1%E6%B5%B7%E9%81%93%E4%BA%94%E5%8D%81%E4%B8%89%E6%AC%A1_%E6%97%A5%E6%9C%AC%E6%A9%8B-Nihon_bashi_MET_DP122881.jpg',credit:'Image source · CC0 public-domain dedication'},
  {key:'meiji',label:'MEIJI ERA · FROM 1868',title:'New systems reshape daily life.',copy:'During the Meiji era, the government introduced new schools, industries, and transport. People adapted these changes in different ways, while older skills and customs continued too.',src:'https://commons.wikimedia.org/wiki/Special:FilePath/Tokyo-3c25818v.jpg?width=1400',alt:'A Tokyo street with a tram in 1905, near the end of the Meiji era',caption:'Tokyo street scene, 1905 · Library of Congress photograph · ',href:'https://commons.wikimedia.org/wiki/File:Tokyo-3c25818v.jpg',credit:'Image source · public domain'},
  {key:'postwar',label:'AFTER 1945 · REBUILDING',title:'Communities rebuild after the war.',copy:'After the Second World War, people rebuilt homes, workplaces, and public spaces. Recovery brought major changes, though people and places experienced them differently.',src:'https://commons.wikimedia.org/wiki/Special:FilePath/Reconstruction_work_of_Tokyo_station_Marunouchi_building.jpg?width=1400',alt:'Repair work at Tokyo Station in 1946, after damage during the Second World War',caption:'Tokyo Station repair work, 1946 · photographer unknown · ',href:'https://commons.wikimedia.org/wiki/File:Reconstruction_work_of_Tokyo_station_Marunouchi_building.jpg',credit:'Image source · public domain in Japan and the United States'},
  {key:'1964',label:'1964 · TŌKAIDŌ SHINKANSEN',title:'A new rail link makes long trips quicker.',copy:'The Tōkaidō Shinkansen opened between Tokyo and Shin-Osaka in October 1964. This preserved 0 Series train shows the first generation of the service; the photograph was taken at a railway museum in 2024.',src:'https://commons.wikimedia.org/wiki/Special:FilePath/0_Series_Shinkansen_at_the_National_Railway_Museum_2024-10-10.jpg?width=1400',alt:'A preserved 0 Series Shinkansen train at the National Railway Museum in 2024; this first-generation train entered service in 1964',caption:'Preserved 0 Series Shinkansen, photographed at the National Railway Museum in 2024 · Michael Gaylard · ',href:'https://commons.wikimedia.org/wiki/File:0_Series_Shinkansen_at_the_National_Railway_Museum_2024-10-10.jpg',credit:'Image source · CC BY 2.0'},
  {key:'today',label:'TODAY · EVERYDAY LIFE',title:'Daily life looks different for everyone.',copy:'Life today varies across cities, towns, and rural areas, and across generations and households. New technology sits alongside customs and local practices that people continue to shape.',src:'https://commons.wikimedia.org/wiki/Special:FilePath/Tokyo_Market.jpg?width=1400',alt:'A busy Tokyo market photographed in 2014, one example of everyday city life',caption:'Tokyo market, 2014 · Nir Yaniv · ',href:'https://commons.wikimedia.org/wiki/File:Tokyo_Market.jpg',credit:'Image source · CC BY-SA 4.0'}
];
const timeRange = document.querySelector('#time-range');
timeRange.style.setProperty('--timeline-progress', '0%');
timeRange.parentElement.style.setProperty('--timeline-dot-position', '10%');
const timeStops = [...document.querySelectorAll('.time')];
function setMoment(index) {
  const moment = moments[index];
  if (!moment) return;
  timeRange.value = String(index);
  timeRange.style.setProperty('--timeline-progress', `${index / (moments.length - 1) * 100}%`);
  timeRange.parentElement.style.setProperty('--timeline-dot-position', `${10 + index / (moments.length - 1) * 80}%`);
  timeRange.setAttribute('aria-valuetext', moment.label.replace(' · ', ', '));
  timeStops.forEach((button, i) => { const selected = i === index; button.classList.toggle('selected', selected); button.setAttribute('aria-pressed', String(selected)); });
  document.querySelector('#period-label').textContent = moment.label;
  document.querySelector('#period-title').textContent = moment.title;
  document.querySelector('#period-copy').textContent = moment.copy;
  const image = document.querySelector('#timeline-image');
  image.src = moment.src;
  image.alt = moment.alt;
  const reveal = document.querySelector('.image-reveal');
  reveal.setAttribute('aria-label', `Hover, focus, or activate to reveal image: ${moment.alt}`);
  reveal.setAttribute('aria-pressed', 'false');
  document.querySelector('.reveal-instruction').textContent = 'Hover to reveal image';
  const caption = document.querySelector('#timeline-caption');
  caption.replaceChildren(document.createTextNode(moment.caption));
  const source = document.createElement('a');
  source.href = moment.href; source.target = '_blank'; source.rel = 'noopener'; source.textContent = moment.credit;
  caption.append(source);
  [document.querySelector('.time-note'), image].forEach(element => {
    element.classList.remove('timeline-change');
    void element.offsetWidth;
    element.classList.add('timeline-change');
  });
}
timeRange.addEventListener('input', () => setMoment(Number(timeRange.value)));
timeStops.forEach(button => button.addEventListener('click', () => setMoment(Number(button.dataset.index))));

document.querySelectorAll('.image-reveal').forEach(button => button.addEventListener('click', () => {
  const revealed = button.getAttribute('aria-pressed') !== 'true';
  button.setAttribute('aria-pressed', String(revealed));
  button.setAttribute('aria-label', revealed ? 'Hide the timeline image' : 'Reveal the timeline image');
  button.querySelector('.reveal-instruction').textContent = revealed ? 'Image revealed' : 'Hover to reveal image';
}));

const questions = [
  {q:'Which statement best describes washoku?', options:['One unchanging national menu.','A varied food culture shaped by place, seasons, and shared practices.','A type of food only eaten at festivals.'], answer:1, why:'Japan’s MAFF describes regional variety and inherited local techniques. Food practices also change with ingredients and daily routines.', image:'https://commons.wikimedia.org/wiki/Special:FilePath/Traditional_Japanese_Food.jpg?width=1400', full:'https://commons.wikimedia.org/wiki/Special:FilePath/Traditional_Japanese_Food.jpg?width=2200', alt:'A carefully arranged seafood meal photographed in Kyoto in 2019', caption:'Food · Kyoto · one meal, one place, one moment'},
  {q:'What does the 1964 Shinkansen example help explain?', options:['How infrastructure and travel changed together.','That every region gained the same transport access.','That rail travel began in Japan in 1964.'], answer:0, why:'The first Tōkaidō Shinkansen was a major new link, but railways and other travel systems existed before then.', image:'https://commons.wikimedia.org/wiki/Special:FilePath/Series_N700S_J0_in_Tokyo_Station.jpg?width=1400', full:'https://commons.wikimedia.org/wiki/Special:FilePath/Series_N700S_J0_in_Tokyo_Station.jpg?width=2200', alt:'An N700S Shinkansen train stopped at Tokyo Station', caption:'Transportation · Tokyo Station · 2019'},
  {q:'Which is the strongest way to describe cultural continuity?', options:['A practice stays exactly the same.','People can adapt a practice and still find meaning in it.','Modern life removes all older practices.'], answer:1, why:'Continuity can involve change: people reinterpret practices for new settings, generations, and purposes.', image:'https://commons.wikimedia.org/wiki/Special:FilePath/Tokyo_National_Museum_Japanese_ceramics_2018_(042).jpg?width=1400', full:'https://commons.wikimedia.org/wiki/Special:FilePath/Tokyo_National_Museum_Japanese_ceramics_2018_(042).jpg?width=2200', alt:'An Edo-period Satsuma ware tea bowl in the Tokyo National Museum', caption:'Craft · Edo-period tea bowl · Tokyo National Museum'},
  {q:'What can shape the way a building is designed in Japan?', options:['Climate, materials, and earthquake risk.','One design used by every family.','Only the newest building fashion.'], answer:0, why:'Buildings respond to local weather, available materials, safety needs, and the people who use them.', image:'https://commons.wikimedia.org/wiki/Special:FilePath/Kyoto_traditional_housing.jpg?width=1400', full:'https://commons.wikimedia.org/wiki/Special:FilePath/Kyoto_traditional_housing.jpg?width=2200', alt:'A traditional cultural house in Kyoto, photographed in 2017', caption:'Architecture · Kyoto · one specific house'},
  {q:'What can one festival photograph tell us about community life?', options:['It shows one gathering, but not everyone’s experiences.','It proves every neighborhood celebrates the same way.','It tells us exactly what each person is thinking.'], answer:0, why:'A photograph can show a moment and a place. More sources and perspectives help explain who took part and what the event meant to them.', image:'https://commons.wikimedia.org/wiki/Special:FilePath/Matsuri_festival_in_Tokyo_IMG_1230C.JPG?width=1400', full:'https://commons.wikimedia.org/wiki/Special:FilePath/Matsuri_festival_in_Tokyo_IMG_1230C.JPG?width=2200', alt:'People gathered at a matsuri festival in Tokyo in September 2010', caption:'Community · Tokyo matsuri · 2010'}
];
let questionIndex = 0, hasAnswered = false;
function renderQuestion() {
  hasAnswered = false;
  const item = questions[questionIndex];
  const image = document.querySelector('#quiz-image');
  image.src = item.image;
  image.alt = item.alt;
  document.querySelector('#quiz-photo').dataset.full = item.full;
  document.querySelector('#quiz-photo').dataset.caption = `${item.caption}. ${item.alt}.`;
  document.querySelector('#quiz-caption').textContent = item.caption;
  document.querySelector('#question').textContent = item.q;
  document.querySelector('#quiz-count').textContent = `QUESTION ${questionIndex + 1} OF ${questions.length}`;
  document.querySelector('#feedback').textContent = '';
  const next = document.querySelector('#next'); next.disabled = true; next.textContent = questionIndex === questions.length - 1 ? 'Finish →' : 'Next question →';
  const answers = document.querySelector('#answers'); answers.replaceChildren();
  item.options.forEach((answer, index) => {
    const button = document.createElement('button'); button.className = 'answer'; button.textContent = answer;
    button.addEventListener('click', () => {
      if (hasAnswered) return;
      hasAnswered = true;
      answers.querySelectorAll('button').forEach((choice, n) => { choice.disabled = true; if (n === item.answer) choice.classList.add('correct', 'answer-result'); });
      if (index !== item.answer) button.classList.add('incorrect', 'answer-result');
      document.querySelector('#feedback').textContent = `${index === item.answer ? 'That is the strongest answer.' : 'Try the evidence again.'} ${item.why}`;
      next.disabled = false;
    });
    answers.append(button);
  });
}
renderQuestion();
const quizPanel = document.querySelector('.quiz-panel');
let quizTransitioning = false;
document.querySelector('#next').addEventListener('click', () => {
  if (quizTransitioning) return;
  const updateQuestion = () => {
    if (questionIndex < questions.length - 1) { questionIndex += 1; renderQuestion(); }
    else if (document.querySelector('#quiz-count').textContent === `${questions.length} QUESTIONS COMPLETE`) { questionIndex = 0; renderQuestion(); }
    else {
      document.querySelector('#question').textContent = 'You finished the check. Which source or topic would you explore next?';
      document.querySelector('#answers').replaceChildren();
      document.querySelector('#feedback').textContent = 'Use the references to check the ideas in your answers, then explore any topic that raised a question.';
      document.querySelector('#quiz-count').textContent = `${questions.length} QUESTIONS COMPLETE`;
      document.querySelector('#next').textContent = 'Start again ↻';
    }
  };
  if (reduceTopicMotion) { updateQuestion(); return; }
  quizTransitioning = true;
  quizPanel.classList.add('is-leaving');
  window.setTimeout(() => {
    updateQuestion();
    quizPanel.classList.remove('is-leaving');
    quizPanel.classList.add('is-entering');
    quizPanel.addEventListener('animationend', event => {
      if (event.target === quizPanel) quizPanel.classList.remove('is-entering');
      quizTransitioning = false;
    }, { once: true });
    window.setTimeout(() => { quizPanel.classList.remove('is-entering'); quizTransitioning = false; }, 420);
  }, 150);
});
