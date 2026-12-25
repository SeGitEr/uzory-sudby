'use strict';
const grid=document.getElementById('works'), search=document.getElementById('search'), info=document.getElementById('results-info'), more=document.getElementById('more'),reader=document.getElementById('reader');
let filter='Все',limit=9,toastTimer;
const catalog=document.getElementById('catalog-view');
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
