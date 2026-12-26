import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {parse,inline,build} from './build.mjs';
test('all indexed recipes parse without dropped text',()=>{
 const md=fs.readFileSync(new URL('../content/recipes.md',import.meta.url),'utf8');
 const {recipes}=parse(md);
 assert.ok(recipes.length >= 18);
 assert.equal(recipes[0].id,'01');
 assert.equal(recipes.find(r=>r.id==='18').title,'预制番茄麻辣烫汤底');
 assert.ok(recipes.every(r=>r.body.length>=2&&r.category&&r.serving));
});
test('HTML escaping and source links',()=>{
 assert.equal(inline('<script>'),'&lt;script&gt;');
 assert.match(inline('[原链接](https://example.com)'),/rel="noopener noreferrer"/);
});
test('static output contains every recipe and notes',()=>{
 build();
 const html=fs.readFileSync(new URL('../dist/index.html',import.meta.url),'utf8');
 const {recipes}=parse(fs.readFileSync(new URL("../content/recipes.md",import.meta.url),"utf8"));
 assert.equal((html.match(/class="recipe" id=/g)||[]).length,recipes.length);
 assert.match(html,/合并采购清单/);
 assert.match(html,/吉利丁片5g/);
 assert.ok(!html.includes('<!--CARDS-->'));
});
