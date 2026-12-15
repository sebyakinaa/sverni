(()=>{
const art=document.querySelector('.atlas-art'),canvas=document.querySelector('#city-canvas'),layer=document.querySelector('#planet-markers'),detail=document.querySelector('#planet-detail');if(!art||!canvas||!layer)return;const ctx=canvas.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion:reduce)');
const places=[['Собор Василия Блаженного',55.75252,37.62306,'Покровский собор на Красной площади.','Собор_Василия_Блаженного'],['Останкинская телебашня',55.81972,37.61167,'Телебашня в Останкинском районе.','Останкинская_телебашня'],['ВДНХ',55.82973,37.63248,'Выставочный комплекс и парк ВДНХ.','ВДНХ'],['Главное здание МГУ',55.70306,37.53028,'Главный корпус Московского университета.','Главное_здание_МГУ'],['Триумфальная арка',55.72742,37.49935,'Триумфальная арка на площади Победы.','Триумфальная_арка_(Москва)'],['Москва-Сити',55.74962,37.53748,'Деловой центр на Пресненской набережной.','Москва-Сити'],['Измайловский кремль',55.79418,37.75025,'Культурный комплекс в Измайлове.','Кремль_в_Измайлове'],['Музей-заповедник «Царицыно»',55.61246,37.68313,'Дворцово-парковый ансамбль Царицыно.','Царицыно_(музей-заповедник)'],['Северный речной вокзал',55.84991,37.46669,'Речной вокзал на Ленинградском шоссе.','Северный_речной_вокзал'],['Музей-заповедник «Коломенское»',55.66765,37.67085,'Историко-архитектурный музей-заповедник.','Коломенское']];
let boundary, lines, project, cityClip, dots = [], markers = [], anchors = [], start = 0;
// Frame the main urban area and adjacent districts. The entire federal-city
// boundary remains the source for the dotted silhouette and river clipping.
const frame = { west: 37.31, east: 37.91, south: 55.54, north: 55.95 };
function setup(width, height) {
  const longitude = (frame.west + frame.east) / 2;
  const latitude = (frame.south + frame.north) / 2;
  const longitudeScale = Math.cos(latitude * Math.PI / 180);
  const padding = Math.min(20, width * .045);
  const scale = Math.min(
    (width - 2 * padding) / ((frame.east - frame.west) * longitudeScale),
    (height - 2 * padding) / (frame.north - frame.south)
  );
  const forward = ([lon, lat]) => [width / 2 + (lon - longitude) * longitudeScale * scale, height / 2 - (lat - latitude) * scale];
  forward.invert = (x, y) => [longitude + (x - width / 2) / (longitudeScale * scale), latitude - (y - height / 2) / scale];
  return forward;
}
const inside=(x,y,r)=>{let a=false;for(let i=0,j=r.length-1;i<r.length;j=i++){let p=r[i],q=r[j];if((p[1]>y)!==(q[1]>y)&&x<(q[0]-p[0])*(y-p[1])/(q[1]-p[1])+p[0])a=!a}return a};
function trace(path, coordinates) {
  coordinates.forEach((point, index) => {
    const [x, y] = project(point);
    if (index) path.lineTo(x, y);
    else path.moveTo(x, y);
  });
}
function paintLine(name, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (const path of lines.features.find(feature => feature.properties.name === name).geometry.coordinates) {
    trace(ctx, path);
  }
  ctx.stroke();
}
function draw(time = performance.now()) {
  const width = art.clientWidth, height = art.clientHeight;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const pixelWidth = Math.round(width * dpr), pixelHeight = Math.round(height * dpr);
  if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);
  const phase = reduce.matches ? 1 : Math.min(1, (time - start) / 1100);
  ctx.fillStyle = '#d7dbe3';
  for (const { x, y, order } of dots) {
    ctx.globalAlpha = .81 * Math.max(0, Math.min(1, (phase * 1.2 - order) * 5));
    ctx.beginPath();
    ctx.arc(x, y, 1.03, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = phase;
  paintLine('mkad', '#8db7f293', 1.05);
  paintLine('ttk', '#86b8ff75', .9);
  ctx.save();
  ctx.clip(cityClip, 'evenodd');
  paintLine('river', '#91baffd9', Math.max(1.6, width * .0045));
  ctx.restore();
  ctx.globalAlpha = 1;
}
function grid(width, height) {
  cityClip = new Path2D();
  for (const polygon of boundary.geometry.coordinates) {
    for (const ring of polygon) {
      trace(cityClip, ring);
      cityClip.closePath();
    }
  }
  dots = [];
  for (let y = 2.3; y < height; y += 4.6) {
    const [west, lat] = project.invert(0, y);
    const [east] = project.invert(width, y);
    for (let x = 2.3; x < width; x += 4.6) {
      const lon = west + (east - west) * x / width;
      if (boundary.geometry.coordinates.some(polygon => inside(lon, lat, polygon[0]))) {
        dots.push({ x, y, order: x / width * .45 + y / height * .55 });
      }
    }
  }
}
function pos() {
  places.forEach((place, index) => {
    const [x, y] = project([place[2], place[1]]);
    for (const element of [markers[index], anchors[index]]) {
      element.style.left = `${x}px`;
      element.style.top = `${y}px`;
    }
  });
  // Separate nearby portraits while their pin dots retain the projected coordinates.
  const offset = Math.min(20, art.clientWidth * .027);
  markers[1].style.setProperty('--photo-offset', `-${offset}px`);
  markers[2].style.setProperty('--photo-offset', `${offset}px`);
}
function select(i){let p=places[i];detail.querySelector('#planet-detail-title').textContent=p[0];detail.querySelector('#planet-detail-text').textContent=p[3];detail.hidden=false;markers.forEach((m,j)=>m.setAttribute('aria-pressed',j===i))}
function pins(){markers=places.map((p,i)=>{let e=document.createElement('button'),img=document.createElement('img'),label=document.createElement('span');e.className='atlas-pin';e.type='button';e.setAttribute('aria-label',p[0]);e.style.setProperty('--pin-index',i);img.alt='';img.loading='lazy';label.className='atlas-pin-label';label.textContent=p[0];e.append(img,label);e.onclick=()=>select(i);layer.append(e);fetch('https://ru.wikipedia.org/api/rest_v1/page/summary/'+encodeURIComponent(p[4])).then(r=>r.ok?r.json():null).then(d=>{if(d?.thumbnail?.source)img.src=d.thumbnail.source}).catch(()=>{});return e})}
const data = window.SVERNI_MAP_DATA;
if (!data) return;
boundary = data[0].features[0];
lines = data[1];
pins();
anchors = markers.map((marker, index) => {
  const anchor = document.createElement('span');
  anchor.className = 'atlas-anchor';
  anchor.setAttribute('aria-hidden', 'true');
  anchor.style.setProperty('--pin-index', index);
  marker.before(anchor);
  return anchor;
});
start = performance.now();
function refresh() {
  const width = art.clientWidth, height = art.clientHeight;
  if (!width || !height) return;
  project = setup(width, height);
  grid(width, height);
  pos();
  draw();
}
refresh();
new ResizeObserver(refresh).observe(art);
if (!reduce.matches) {
  const animate = time => {
    draw(time);
    if (time - start < 1250) requestAnimationFrame(animate);
  };
  requestAnimationFrame(animate);
}
document.querySelector('#planet-close').onclick=()=>{detail.hidden=true;markers.forEach(m=>m.setAttribute('aria-pressed','false'))};document.addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelector('#planet-close').click()})
})();
