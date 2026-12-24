'use strict';
const grid=document.getElementById('works'), search=document.getElementById('search'), info=document.getElementById('results-info'), more=document.getElementById('more'),reader=document.getElementById('reader');
let filter='Все',limit=9,toastTimer;
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n};
function render(){
 const term=search.value.trim().toLocaleLowerCase('ru');
 const found=WORKS.filter(w=>w.type!=='Переводы'&&(filter==='Все'||w.type===filter)&&w.title.toLocaleLowerCase('ru').includes(term));
 info.textContent=found.length? 'В каталоге: '+found.length+' · доступны для чтения: '+found.filter(w=>w.text).length:'По вашему запросу произведения не найдены.';
 grid.replaceChildren();
 found.slice(0,limit).forEach(w=>{
  const card=el('article','work'+(w.text?' available':''));
  const meta=el('div','work-meta');meta.append(el('span','',w.type),el('span','','с. '+w.page));card.append(meta,el('h3','',w.title),el('p','work-author','Михеева Нина Владимировна'));
  if(w.text){const b=el('button','read-btn','Читать произведение');b.type='button';b.addEventListener('click',()=>openWork(w));card.append(b)}else card.append(el('span','pending','Текст готовится к публикации'));
  grid.append(card);
 });
 if(!found.length)grid.append(el('div','empty','Попробуйте другое название или раздел.'));
 more.hidden=found.length<=limit;
}
function openWork(w){
 document.getElementById('reader-type').textContent=w.type.toLocaleUpperCase('ru');
 document.getElementById('reader-title').textContent=w.title;
 document.getElementById('reader-text').textContent=w.text;
 document.getElementById('reader-source').textContent='Михеева Н. В. «Узоры судьбы». Калининград: «Страж Балтики», 2018. С. '+w.page+'.';
 reader.showModal();document.body.style.overflow='hidden';
}
document.querySelectorAll('[data-filter]').forEach(btn=>btn.addEventListener('click',()=>{filter=btn.dataset.filter;limit=9;document.querySelectorAll('[data-filter]').forEach(b=>{b.classList.toggle('active',b===btn);b.setAttribute('aria-pressed',String(b===btn))});render()}));
search.addEventListener('input',()=>{limit=9;render()});more.addEventListener('click',()=>{limit+=9;render()});
document.getElementById('close-reader').addEventListener('click',()=>reader.close());reader.addEventListener('close',()=>{document.body.style.overflow=''});reader.addEventListener('click',e=>{if(e.target===reader){const r=reader.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)reader.close()}});
function warn(){const toast=document.getElementById('toast');toast.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.hidden=true,3000)}
for(const event of ['copy','cut','contextmenu','dragstart'])document.addEventListener(event,e=>{const target=e.target instanceof Element?e.target:e.target.parentElement;const sel=window.getSelection();const node=sel?.anchorNode;const selected=node&&(node.nodeType===1?node:node.parentElement)?.closest('.protected');if(target?.closest('.protected')||selected){e.preventDefault();warn()}});
render();
