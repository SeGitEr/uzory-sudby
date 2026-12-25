'use strict';
const grid=document.getElementById('works'), search=document.getElementById('search'), info=document.getElementById('results-info'), more=document.getElementById('more'),reader=document.getElementById('reader');
let filter='Все',limit=9,toastTimer;
const catalog=document.getElementById('catalog-view'),toggleOriginal=document.getElementById('toggle-original');
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n};
const credit=w=>w.translation?'Перевод Нины Владимировны Михеевой':'Михеева Нина Владимировна';
const spanPages=w=>w.end>w.page?w.page+'–'+w.end:w.page;
const normalize=s=>s.toLocaleLowerCase('ru').replaceAll('ё','е').replace(/[^а-яa-z0-9]+/g,' ').trim();
const searchable=new Map(WORKS.map(w=>[w,normalize(w.title+' '+w.text)]));
function render(){
 const term=normalize(search.value);
 const found=WORKS.filter(w=>w.type!=='Переводы'&&(filter==='Все'||w.type===filter)&&searchable.get(w).includes(term));
 info.textContent=found.length? 'Доступно для чтения · '+found.length:'По вашему запросу произведения не найдены.';
 grid.replaceChildren();
 found.slice(0,limit).forEach(w=>{
  const card=el('article','work available');
  const meta=el('div','work-meta');meta.append(el('span','',w.type),el('span','','с. '+spanPages(w)));card.append(meta,el('h3','',w.title),el('p','work-author',credit(w)));
  {const b=el('button','read-btn','Читать произведение');b.type='button';b.addEventListener('click',()=>{location.hash='work-'+(WORKS.indexOf(w)+1)});card.append(b)}
  grid.append(card);
 });
 if(!found.length)grid.append(el('div','empty','Попробуйте другую строку, название или раздел.'));
 more.hidden=found.length<=limit;
}
function openWork(w){
 catalog.hidden=true;reader.hidden=false;
 document.getElementById('reading-pages').textContent='«Узоры судьбы» · с. '+spanPages(w);
 toggleOriginal.hidden=!w.text;
 toggleOriginal.textContent='Страницы книги';
 toggleOriginal.setAttribute('aria-pressed','false');
 document.getElementById('reader-type').textContent=w.type.toLocaleUpperCase('ru');
 document.getElementById('reader-title').textContent=w.title;
 reader.querySelector('.reader-author').textContent=credit(w);
 const body=document.getElementById('reader-text');
 body.replaceChildren();
 const transcript=el('div',w.type==='Проза'?'transcript prose':w.type==='Сказка'?'transcript tale':'transcript verse');
 if(w.text){
   for(const part of w.text.split(/\n\n+/)){
     const isRole=w.type==='Сказка'&&/^(?:ДЕЙСТВУЮЩИЕ ЛИЦА|Рассказчик|Иван|Царь|Уточка|Матрёна|Царевна|Советник)(?: \([^\n]*\))?$/.test(part);
     const subtitle=/^\([^\n]+\)$/.test(part);
     transcript.append(el('p',isRole?'speaker':subtitle?'reading-note':'',part));
   }
   body.append(transcript);
 }
 const viewer=el('section','facsimile'), toolbar=el('div','tools'), slide=el('div','slide'), crop=el('div','crop'), pic=new Image();
 const label=el('span','folio'),prev=el('button','','←'),next=el('button','','→'),zoom=el('button','','Увеличить');
 label.setAttribute('aria-live','polite');
 prev.setAttribute('aria-label','Предыдущая страница');
 next.setAttribute('aria-label','Следующая страница');
 toolbar.append(prev,label,next,zoom);
 crop.append(pic); slide.append(crop); viewer.append(toolbar,slide);
 viewer.hidden=!!w.text;body.append(viewer);
 toggleOriginal.onclick=()=>{
   const original=viewer.hidden;
   viewer.hidden=!original;transcript.hidden=original;
   toggleOriginal.textContent=original?'Вернуться к тексту':'Страницы книги';
   toggleOriginal.setAttribute('aria-pressed',String(original));
   document.getElementById('reader-title').scrollIntoView({block:'start'});
 };
 let page=w.page;
 function display(){
   const base=page-page%2;
   const fold=[66,72,71,73,80,69,71,74,73,87,76,77,80,75,81,84,85,81,85,86,82,82,82,85,96,100,98,95,88,88,91,86,88,88,90,88,85,84,83,86,86,88,87,90,90,89,90,94,93,94,94,94,91,89,88,86,88,92,97,92,92,92,91,89][(base-4)/2];
   pic.alt=w.title+' · с. '+page+' · '+credit(w);
   pic.src='pages/'+base+'.jpg';
   pic.draggable=false;
   pic.style.left=(-(fold-(page%2?3:69))/72*100)+'%';
   label.textContent='С. '+page;
   prev.disabled=page===w.page; next.disabled=page===w.end;
   prev.hidden=next.hidden=w.page===w.end;
   slide.scrollLeft=0;
 }
 function move(d){
   page+=d;display();
   toolbar.scrollIntoView({block:'start'});
 }
 prev.onclick=()=>move(-1); next.onclick=()=>move(1);
 zoom.onclick=()=>{const big=slide.classList.toggle('big');zoom.textContent=big?'Уменьшить':'Увеличить';slide.scrollLeft=(slide.scrollWidth-slide.clientWidth)/2};
 display();
 document.getElementById('reader-source').textContent='Михеева Н. В. «Узоры судьбы». Калининград: «Страж Балтики», 2018. С. '+spanPages(w)+'.';
 reader.scrollIntoView({block:'start'});document.getElementById('reader-title').focus({preventScroll:true});
}
document.querySelectorAll('[data-filter]').forEach(btn=>btn.addEventListener('click',()=>{filter=btn.dataset.filter;limit=9;document.querySelectorAll('[data-filter]').forEach(b=>{b.classList.toggle('active',b===btn);b.setAttribute('aria-pressed',String(b===btn))});render()}));
search.addEventListener('input',()=>{limit=9;render()});more.addEventListener('click',()=>{limit+=9;render()});
function closeWork(){location.hash='library'}
document.getElementById('close-reader').addEventListener('click',closeWork);
document.getElementById('back-end').addEventListener('click',closeWork);
function route(){
 const match=location.hash.match(/^#work-(\d+)$/),work=match&&WORKS[Number(match[1])-1];
 if(work){openWork(work);return}
 const wasReading=!reader.hidden;
 reader.hidden=true;catalog.hidden=false;
 if(wasReading&&location.hash==='#library')document.getElementById('library').scrollIntoView({block:'start'});
}
window.addEventListener('hashchange',route);
function warn(){const toast=document.getElementById('toast');toast.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.hidden=true,3000)}
for(const event of ['copy','cut','contextmenu','dragstart'])document.addEventListener(event,e=>{const target=e.target instanceof Element?e.target:e.target.parentElement;const sel=window.getSelection();const node=sel?.anchorNode;const selected=node&&(node.nodeType===1?node:node.parentElement)?.closest('.protected');if(target?.closest('.protected')||selected){e.preventDefault();warn()}});
render();route();
