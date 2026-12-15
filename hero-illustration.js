(() => {
  const stage = document.querySelector('.hero-illustration');
  if (!stage) return;
  const layer = stage.querySelector('.illustration-hotspots');
  const detail = stage.querySelector('.illustration-detail');
  const closeButton = detail.querySelector('.illustration-close');
  const places = [
    { name: 'Триумфальная арка', x: 337, y: 693, size: 70, text: 'Триумфальная арка на площади Победы. Посвящена победе в Отечественной войне 1812 года.' },
    { name: 'Останкинская телебашня', x: 690, y: 550, size: 68, text: 'Телебашня в Останкине — один из самых узнаваемых силуэтов Москвы.' },
    { name: 'ВДНХ', x: 765, y: 511, size: 70, text: 'Выставочный комплекс с историческими павильонами, фонтанами и большим парком.' },
    { name: 'Собор Василия Блаженного', x: 628, y: 692, size: 74, text: 'Покровский собор на Красной площади, известный своими разноцветными куполами.' },
    { name: 'Храм Христа Спасителя', x: 838, y: 740, size: 70, text: 'Кафедральный собор на берегу Москвы-реки рядом с Патриаршим мостом.' },
    { name: 'Главное здание МГУ', x: 474, y: 874, size: 76, text: 'Главное здание Московского университета на Воробьёвых горах.' },
    { name: 'Павильон в парке', x: 716, y: 911, size: 68, text: 'Классический павильон из иллюстрации. Точное место по этому изображению не определено.' }
  ];
  let activeButton;
  const buttons = places.map(place => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'illustration-pin';
    button.setAttribute('aria-label', place.name);
    button.setAttribute('aria-haspopup', 'dialog');
    button.setAttribute('aria-expanded', 'false');
    button.style.left = `${place.x / 1254 * 100}%`;
    button.style.top = `${(place.y - 350) / 820 * 100}%`;
    button.style.width = `${place.size / 1254 * 100}%`;
    const portrait = document.createElement('span');
    portrait.className = 'illustration-portrait';
    portrait.style.backgroundSize = `${1254 / place.size * 100}% auto`;
    portrait.style.backgroundPosition = `${(place.x - place.size / 2) / (1254 - place.size) * 100}% ${(place.y - place.size / 2) / (1254 - place.size) * 100}%`;
    const label = document.createElement('span');
    label.className = 'illustration-label';
    label.textContent = place.name;
    button.append(portrait, label);
    button.addEventListener('click', () => {
      activeButton = button;
      buttons.forEach(item => item.setAttribute('aria-expanded', String(item === button)));
      detail.querySelector('h3').textContent = place.name;
      detail.querySelector('p').textContent = place.text;
      detail.hidden = false;
      closeButton.focus({ preventScroll: true });
    });
    layer.append(button);
    return button;
  });
  function close() {
    detail.hidden = true;
    buttons.forEach(button => button.setAttribute('aria-expanded', 'false'));
    activeButton?.focus({ preventScroll: true });
  }
  closeButton.addEventListener('click', close);
  stage.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !detail.hidden) close();
  });
})();
