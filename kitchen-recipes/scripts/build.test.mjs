import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {parse,inline,build} from './build.mjs';
test('all indexed recipes parse without dropped text',()=>{
 const md=fs.readFileSync(new URL('../content/recipes.md',import.meta.url),'utf8');
 const {recipes, notes}=parse(md);
 assert.deepEqual(parse(md.replace(/\r?\n/g, '\r\n')), {recipes, notes});
 assert.ok(recipes.length >= 18);
 assert.equal(recipes[0].id,'01');
 assert.equal(recipes.find(r=>r.id==='18').title,'预制番茄麻辣烫汤底');
 assert.ok(recipes.every(r=>r.body.length>=2&&r.category&&r.serving));
});
test('HTML escaping and source links',()=>{
 assert.equal(inline('<script>'),'&lt;script&gt;');
 assert.match(inline('[原链接](https://example.com)'),/rel="noopener noreferrer"/);
});
test('static output contains every recipe and its assets under /kitchen-recipes/',()=>{
 build();
 const site = new URL('../dist/kitchen-recipes/', import.meta.url);
 const html = fs.readFileSync(new URL('index.html', site), 'utf8');
 for (const file of ['style.css', 'app.js']) {
   assert.ok(html.includes(`"./${file}"`));
   assert.ok(fs.statSync(new URL(file, site)).isFile());
 }
 const {recipes}=parse(fs.readFileSync(new URL("../content/recipes.md",import.meta.url),"utf8"));
 assert.equal((html.match(/class="recipe" id=/g)||[]).length,recipes.length);
 for (const { id, title } of recipes) {
   assert.ok(html.includes(`href="./recipes/${id}/"`));
   const detail = fs.readFileSync(new URL(`recipes/${id}/index.html`, site), 'utf8');
   assert.ok(detail.includes(`<h1 id="recipe-title">${inline(title)}</h1>`));
   assert.ok(detail.includes(`href="../../#recipe-${id}"`));
   assert.ok(detail.includes('href="../../favicon.svg"'));
   assert.match(detail, /class="recipe-body"/);
   assert.ok(!detail.includes('<!--BODY-->'));
 }
 const manifest = JSON.parse(fs.readFileSync(new URL('manifest.webmanifest', site), 'utf8'));
 assert.equal(manifest.display, 'standalone');
 assert.equal(manifest.start_url, './');
 assert.equal(manifest.scope, './');
 assert.ok(html.includes('href="./favicon.svg"'));
 for (const file of ['favicon.svg', 'apple-touch-icon.png', 'recipe.js', ...manifest.icons.map(icon => icon.src)]) {
   assert.ok(fs.statSync(new URL(file, site)).isFile());
 }
 assert.match(html,/合并采购清单/);
 assert.match(html,/吉利丁片5g/);
 assert.ok(!html.includes('<!--CARDS-->'));
});
