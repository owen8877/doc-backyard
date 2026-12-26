const $=s=>document.querySelector(s), cards=[...document.querySelectorAll('.recipe')];
let selected=new Set();try{selected=new Set(JSON.parse(localStorage.getItem('kitchen-meal-plan')||'[]'));}catch{}
selected=new Set([...selected].filter(id=>cards.some(c=>c.id==='recipe-'+id)));
let category='all',selectedOnly=false;
const details=()=>cards.filter(c=>!c.hidden).map(c=>c.querySelector('details'));
function update(){
  const q=$('#search').value.trim().toLowerCase();
  for(const card of cards){const id=card.id.slice(7),on=selected.has(id);card.hidden=(category!=='all'&&card.dataset.category!==category)||(q&&!card.dataset.search.toLowerCase().includes(q))||(selectedOnly&&!on);
    const b=card.querySelector('.select-recipe');b.setAttribute('aria-pressed',String(on));b.textContent=on?'✓ 已选':'＋ 备餐';}
  const count=cards.filter(c=>!c.hidden).length;
  $('#result-count').textContent=count+' 道食谱';$('#empty').hidden=count!==0;
  $('#selection-count').textContent=selected.size;$('#meal-plan').hidden=selected.size===0;
  $('#selected-only').setAttribute('aria-pressed',String(selectedOnly));
  $('#plan-list').replaceChildren(...cards.filter(c=>selected.has(c.id.slice(7))).map(c=>{let li=document.createElement('li'),a=document.createElement('a');a.href='#'+c.id;a.textContent=c.querySelector('h2').textContent+' · '+c.querySelector('.meta').textContent;li.append(a);a.addEventListener('click',()=>{category='all';$('#search').value='';document.querySelectorAll('.filter').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter==='all')));update();c.querySelector('details').open=true;});return li;}));
  $('#toggle-details').textContent=details().length&&details().every(d=>d.open)?'收起全部':'展开全部';
  try{localStorage.setItem('kitchen-meal-plan',JSON.stringify([...selected]))}catch{}
}
document.querySelectorAll('.filter').forEach(b=>b.onclick=()=>{category=b.dataset.filter;document.querySelectorAll('.filter').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));update()});
$('#search').addEventListener('input',update);
$('#selected-only').onclick=()=>{selectedOnly=!selectedOnly;update()};
document.querySelectorAll('.select-recipe').forEach(b=>b.onclick=()=>{const id=b.dataset.id;selected.has(id)?selected.delete(id):selected.add(id);update()});
$('#toggle-details').onclick=()=>{const ds=details(),open=!ds.every(d=>d.open);ds.forEach(d=>d.open=open);update()};
$('#clear-plan').onclick=()=>{selected.clear();selectedOnly=false;update()};
$('#copy-plan').onclick=async()=>{const text=cards.filter(c=>selected.has(c.id.slice(7))).map(c=>c.querySelector('h2').textContent+'｜'+c.querySelector('.meta').textContent+'\n'+[...c.querySelector('.recipe-body').querySelectorAll('p,li')].map(x=>x.textContent).join('\n')).join('\n\n');try{await navigator.clipboard.writeText(text);$('#copy-status').textContent='已复制所选食谱。'}catch{$('#copy-status').textContent='复制失败，请手动选中食谱文字。'}};
function showLastRecipe() {
  const link = $('#continue-recipe');
  let lastId;
  try { lastId = localStorage.getItem('kitchen-last-recipe'); } catch {}
  const card = cards.find(card => card.id === 'recipe-' + lastId);
  link.hidden = !card;
  if (!card) return;
  const recipe = card.querySelector('h2 a');
  link.href = recipe.href;
  link.textContent = '继续查看 · ' + recipe.textContent;
}
window.addEventListener('pageshow', showLastRecipe);
function openHash(){const c=cards.find(c=>'#'+c.id===location.hash);if(c){c.querySelector('details').open=true;}}
window.addEventListener('hashchange',openHash);openHash();update();
