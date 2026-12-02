const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');

test('challenge-bank copies match and every answer points to an existing choice',()=>{
 const a=fs.readFileSync('public/challenges.js','utf8');
 const b=fs.readFileSync('public/lumi/challenges.js','utf8');
 assert.equal(a,b);
 const sandbox={window:{}};
 vm.runInNewContext(a,sandbox);
 const bank=sandbox.window.LUMI_CHALLENGES;
 const groups=[
  ...Object.entries(bank).filter(([,v])=>Array.isArray(v)),
  ...Object.entries(bank.extra).filter(([,v])=>Array.isArray(v)).map(([k,v])=>['extra.'+k,v])
 ];
 const seen=new Set();
 let count=0;
 for(const [group,items] of groups){
  assert.ok(items.length>0,group+' must have tasks');
  for(const task of items){
   count++;
   assert.equal(typeof task.q,'string',group+' missing question');
   const normalized=task.q.trim().toLocaleLowerCase('ru');
   assert.ok(normalized,'question not empty');
   assert.ok(!seen.has(normalized),'repeated question '+normalized);
   seen.add(normalized);
   if(Array.isArray(task.opts)){
    assert.ok(task.opts.length>=2,'too few choices in '+task.q);
    const correct=Array.isArray(task.correct)?task.correct:typeof task.correct==='number'?[task.correct]:[];
    for(const idx of correct)assert.ok(Number.isInteger(idx)&&idx>=0&&idx<task.opts.length,'answer outside choices: '+task.q);
   }
   if(Array.isArray(task.deps)){
    assert.ok(Array.isArray(task.steps),'planning step missing');
    for(const [a,b] of task.deps){
     assert.ok(Number.isInteger(a)&&Number.isInteger(b));
     assert.ok(a>=0&&b>=0&&a<task.steps.length&&b<task.steps.length&&a!==b, 'invalid task dependency '+task.q);
    }
   }
  }
 }
 assert.ok(count>=65,'expected breadth of specialized challenge bank');
});

test('both Lumi HTML copies have valid inline JavaScript and packaged offline dependencies',()=>{
 const paths=['index.html','public/lumi/index.html'];
 const htmls=paths.map(p=>fs.readFileSync(p,'utf8'));
 assert.equal(htmls[0],htmls[1],'public and subpath HTML must be in sync');
 for(const html of htmls){
  const inline=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(m=>m[1]).filter(Boolean);
  assert.ok(inline.length>=1);
  for(const js of inline)new vm.Script(js);
  assert.match(html,/data-lumi="hub"/);
  assert.match(html,/specialized\.js/);
 }
});
