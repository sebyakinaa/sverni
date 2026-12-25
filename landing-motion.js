(() => {
 'use strict';
 const section=document.querySelector('.walk');
 const frames=[...document.querySelectorAll('.film-frame')];
 const bars=[...document.querySelectorAll('.film-progress i')];
 const captions=['На главной — находки рядом с тобой','Подсказка помогает заметить деталь','Открытие раскрывает историю места','Находка становится частью твоей коллекции'];
 const caption=document.querySelector('#demo-caption');
 const control=document.querySelector('.film-pause');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let current=0,timer=null,visible=false,paused=reduced;
 function paint(){frames.forEach((f,i)=>{f.classList.toggle('is-active',i===current);f.setAttribute('aria-hidden',String(i!==current));});bars.forEach((b,i)=>{b.classList.toggle('is-active',i===current);b.classList.toggle('is-done',i<current);});caption.textContent=captions[current];section.dataset.scene=String(current);}
 function stop(){clearTimeout(timer);timer=null;}
 function schedule(){stop();if(visible&&!paused&&!document.hidden)timer=setTimeout(()=>{current=(current+1)%frames.length;paint();schedule();},5500);}
 function updateControl(){control.textContent=paused?'Продолжить показ':'Приостановить';control.setAttribute('aria-pressed',String(paused));section.classList.toggle('is-paused',paused);}
 control.addEventListener('click',()=>{paused=!paused;updateControl();schedule();});
 new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;section.classList.toggle('is-paused',paused||!visible);schedule();},{threshold:.25}).observe(section);
 new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)e.target.classList.add('is-visible');}),{threshold:.15}).observe(document.querySelector('.about'));
 document.addEventListener('visibilitychange',schedule);paint();updateControl();
})();
