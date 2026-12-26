import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function inline(s) {
  return esc(s).replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1 ↗</a>').replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>');
}
export function parse(md) {
  const sections=md.replace(/\r\n/g,'\n').split(/^## /m);
  const index=sections.find(s=>s.startsWith('索引\n'));
  if(!index) throw new Error('缺少索引');
  const rows=index.split('\n').filter(s=>/^\|\s*\d+\s*\|/.test(s)).map(s=>s.split('|').slice(1,-1).map(s=>s.trim()));
  const recipes=sections.filter(s=>/^\d+｜/.test(s)).map(s=>{
    const [head,...body]=s.trim().split('\n');
    const [id,...titles]=head.split('｜');
    const row=rows.find(r=>r[0]===id);
    if(!row) throw new Error('无索引项 '+id);
    return {id,title:titles.join('｜'),category:row[2],serving:row[3],prep:row[4],body:body.filter(Boolean)};
  });
  if(recipes.length!==rows.length || new Set(recipes.map(r=>r.id)).size!==recipes.length) throw new Error('索引与食谱不一致');
  return {recipes,notes:sections.filter(s=>!/^\d+｜/.test(s)&&!s.startsWith('#')&&!s.startsWith('索引\n')&&!s.startsWith('后续添加模板\n'))};
}
function markdown(lines){
  let html='',list=false,table=false;
  for(const l of lines){
    if(l.startsWith('- ')){if(!list){html+='<ul>';list=true}html+='<li>'+inline(l.slice(2))+'</li>';continue}
    if(list){html+='</ul>';list=false}
    if(l.startsWith('|')){
      if(/^\|[\s:-]+\|/.test(l))continue;
      const cells=l.split('|').slice(1,-1).map(v=>v.trim());
      if(!table){table=true;html+='<div class="table-wrap"><table><thead><tr>'+cells.map(c=>'<th>'+inline(c)+'</th>').join('')+'</tr></thead><tbody>';}
      else html+='<tr>'+cells.map(c=>'<td>'+inline(c)+'</td>').join('')+'</tr>';
      continue;
    }
    if(table){html+='</tbody></table></div>';table=false}
    if(l.trim())html+='<p>'+inline(l)+'</p>';
  }
  return html+(list?'</ul>':'')+(table?'</tbody></table></div>':'');
}
export function build(){
  const md=fs.readFileSync(path.join(root,'content/recipes.md'),'utf8');
  const {recipes,notes}=parse(md);
  const categories=[...new Set(recipes.map(r=>r.category))];
  const cards=recipes.map(r=>'<article class="recipe" id="recipe-'+esc(r.id)+'" data-category="'+esc(r.category)+'" data-search="'+esc([r.title,r.category,...r.body].join(' '))+'"><div class="recipe-top"><span class="category">'+esc(r.category)+'</span><button class="select-recipe" type="button" aria-pressed="false" aria-label="选择'+esc(r.title)+'" data-id="'+esc(r.id)+'">＋ 备餐</button></div><h2><a href="#recipe-'+esc(r.id)+'">'+esc(r.title)+'</a></h2><p class="meta">'+esc(r.serving)+' · '+esc(r.prep)+'</p><details><summary>食材与做法</summary><div class="recipe-body">'+markdown(r.body)+'</div></details></article>').join('');
  const extras=notes.map(s=>{let [head,...lines]=s.trim().split('\n');return '<details class="note"><summary>'+esc(head)+'</summary>'+markdown(lines)+'</details>'}).join('');
  const template=fs.readFileSync(path.join(root,'src/index.html'),'utf8');
  const output=template.replace('<!--COUNT-->',String(recipes.length)).replace('<!--FILTERS-->',categories.map(c=>'<button type="button" class="filter" data-filter="'+esc(c)+'" aria-pressed="false">'+esc(c)+'</button>').join('')).replace('<!--CARDS-->',cards).replace('<!--NOTES-->',extras);
  const dist = path.join(root, 'dist');
  const site = path.join(dist, 'kitchen-recipes');
  fs.rmSync(dist, { recursive: true, force: true });
  fs.mkdirSync(site, { recursive: true });
  fs.writeFileSync(path.join(site, 'index.html'), output);
  for (const file of ['style.css', 'app.js']) {
    fs.copyFileSync(path.join(root, 'src', file), path.join(site, file));
  }
  console.log('Built '+recipes.length+' recipes.');
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))build();
