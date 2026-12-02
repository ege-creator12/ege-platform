const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function boot(file) {
  const storage = new Map();
  let scrolls = 0;
  let focuses = 0;
  const main = {
    innerHTML: '',
    classList: { add() {}, remove() {} },
    querySelectorAll() { return [{ getAttribute(k){return k==='data-lumi'?'say':'Помоги'}, focus(){focuses++} }] }
  };
  let handler;
  const document = {
    getElementById(id) { assert.equal(id, 'main'); return main; },
    fakeInput: '',
    querySelector(s) { return s === '#lumi-new-step' ? {value: this.fakeInput} : null; },
    addEventListener(type, cb) { if (type === 'click') handler = cb; }
  };
  const context = {
    document, window: { scrollTo() { scrolls++; } },
    localStorage: {
      getItem(k) { return storage.get(k) ?? null; },
      setItem(k, v) { storage.set(k, v); },
      removeItem(k) { storage.delete(k); }
    }
  };
  vm.runInNewContext(fs.readFileSync(file, 'utf8'), context, { filename: file });
  return {
    main, context, document, storage,
    get scrolls(){return scrolls},
    get focuses(){return focuses},
    click(action, val) {
      const button = { getAttribute(k) { return k === 'data-lumi' ? action : val ?? null; } };
      let handled = false;
      handler({
        target: { closest(selector) { return selector === '[data-lumi]' ? button : null; } },
        preventDefault() { handled = true; },
        stopPropagation() {}
      });
      assert.ok(handled, 'action handled ' + action);
    }
  };
}

for (const file of ['public/specialized.js', 'public/lumi/specialized.js']) {
  test('individualized support activities: ' + file, () => {
    const app = boot(path.resolve(file));
    app.context.window.LumiSupport.open();
    assert.match(app.main.innerHTML, /Мой маршрут/);
    app.click('board');
    assert.match(app.main.innerHTML, /Я могу сказать/);
    assert.match(app.main.innerHTML, /Перерыв/);
    app.click('say', 'Больно');
    assert.match(app.main.innerHTML, /Больно/);
    app.click('schedule');
    assert.match(app.main.innerHTML, /Сначала — потом/);
    app.click('step', '0');
    assert.match(app.main.innerHTML, /Отмечено/);
    app.click('situations');
    assert.match(app.main.innerHTML, /несколько/i);
    app.click('case-answer', '0');
    assert.match(app.main.innerHTML, /Подходящий вариант/);
    app.click('profile');
    app.click('density', '2');
    app.click('patterns');
    assert.match(app.main.innerHTML, /Узоры и внимание/);
    app.click('pattern-answer', '0');
    assert.match(app.main.innerHTML, /Следующий узор/);
    app.click('comfort');
    app.click('kit', 'Наушники');
    assert.match(app.main.innerHTML, /Наушники/);
    app.click('parent');
    assert.match(app.main.innerHTML, /локальная история/i);
    assert.ok(app.storage.has('lumi-support-v1'));
  });
}

test('native packager only bundles Lumi files and works offline', () => {
  const script = fs.readFileSync('mobile/scripts/prepare-web.cjs', 'utf8');
  assert.match(script, /specialized\.js/);
  assert.doesNotMatch(script, /src\/main\.jsx|supabase|ege-platform/);
  for (const name of ['index.html', 'specialized.js', 'specialized.css', 'challenges.js', 'sw.js', 'privacy.html'])
    assert.ok(fs.existsSync('public/' + name) || name === 'index.html');
});


for (const file of ['public/specialized.js', 'public/lumi/specialized.js']) {
  test('critical communication stays available, no false rating: ' + file, () => {
    const app=boot(path.resolve(file));
    assert.match(app.main.innerHTML, /Мой маршрут/);
    app.click('profile');app.click('density','2');app.click('board');
    for (const label of ['Помоги','Нет','Перерыв','Больно'])
      assert.match(app.main.innerHTML,new RegExp('>'+label+'<'));
    const originalScroll=app.scrolls;
    app.document.activeElement={getAttribute(k){return k==='data-lumi'?'say':'Помоги'}};
    app.click('say','Помоги');
    assert.equal(app.scrolls,originalScroll,'same-screen AAC action must not jump to top');
    assert.ok(app.focuses>0,'focused card should be restored');
    app.click('board-more');
    assert.match(app.main.innerHTML,/Не трогай меня/);
    app.click('board-core');
    assert.match(app.main.innerHTML,/Больно/);
  });
  test('personal routines saved locally and delete only chosen step: '+file, () => {
    const app=boot(path.resolve(file));
    app.click('schedule');app.click('routine','mine');
    app.document.fakeInput='<img onerror=alert(1)>';
    app.click('step-add');
    assert.doesNotMatch(app.main.innerHTML,/<img onerror=/);
    assert.match(app.main.innerHTML,/&lt;img onerror=/);
    let stored=JSON.parse(app.storage.get('lumi-support-v1'));
    assert.equal(stored.customSteps.length,1);
    app.click('step','0');
    assert.match(app.main.innerHTML,/Отмечено/);
    app.click('step-remove','0');
    stored=JSON.parse(app.storage.get('lumi-support-v1'));
    assert.equal(stored.customSteps.length,0);
    app.click('profile');app.click('contrast');
    assert.match(app.main.innerHTML,/lumi-contrast/);
  });
  test('scenarios teach consent and help without harmful fake choices: '+file, () => {
    const app=boot(path.resolve(file));
    app.click('situations');
    assert.doesNotMatch(app.main.innerHTML,/Терпеть, даже если очень больно/);
    app.click('case-answer','0');
    assert.match(app.main.innerHTML,/Подходящий вариант/);
    app.click('case-next');
    app.click('read-case');
    assert.match(app.main.innerHTML,/Ситуация 2 \/ 8/);
  });
}


for (const file of ['public/specialized.js', 'public/lumi/specialized.js']) {
  test('four difficulty levels are separate from AAC and do not change the core board: '+file, () => {
    const app=boot(path.resolve(file));
    app.click('profile');
    app.click('challenge','4');
    app.click('patterns');
    assert.match(app.main.innerHTML,/Головоломки/);
    assert.match(app.main.innerHTML,/Продолжи ряд/);
    app.click('pattern-next');
    app.click('pattern-answer','0');
    app.click('board');
    assert.match(app.main.innerHTML,/>Больно</);
    assert.match(app.main.innerHTML,/>Нет</);
    app.click('situations');
    assert.match(app.main.innerHTML,/Прослушать варианты/);
    app.click('read-options');
  });
}
test('root and subpath individual activity files stay identical', () => {
  const a=fs.readFileSync('public/specialized.js','utf8');
  const b=fs.readFileSync('public/lumi/specialized.js','utf8');
  assert.equal(a,b);
  assert.match(fs.readFileSync('public/specialized.css','utf8'),/lumi-answer-wrong/);
});
test('wrong choices get clear feedback and the correct pattern answer',()=>{
 const app=boot(path.resolve('public/specialized.js'));
 app.click('profile');app.click('challenge','1');app.click('patterns');app.click('pattern-answer','0');
 assert.match(app.main.innerHTML,/Этот вариант не совпал/);
 assert.match(app.main.innerHTML,/Правильное продолжение:/);
 assert.match(app.main.innerHTML,/lumi-answer-wrong/);
});
test('new cache names prevent serving stale individual activities offline',()=>{
  assert.match(fs.readFileSync('public/sw.js','utf8'),/lumi-root-v18/);
  assert.match(fs.readFileSync('public/lumi/sw.js','utf8'),/lumi-sub-v16/);
  for (const worker of ['public/sw.js','public/lumi/sw.js']){
    assert.match(fs.readFileSync(worker,'utf8'),/specialized\.js/);
    assert.match(fs.readFileSync(worker,'utf8'),/specialized\.css/);
  }
});

test('practice has a real order, feedback and four difficulty levels',()=>{
 const app=boot(path.resolve('public/specialized.js'));
 app.click('practice');assert.match(app.main.innerHTML,/Собери по шагам/);
 app.click('practice-pick','1');app.click('practice-pick','0');app.click('practice-check');
 assert.match(app.main.innerHTML,/порядок другой/);
 app.click('practice-undo');app.click('practice-undo');app.click('practice-pick','0');app.click('practice-pick','1');app.click('practice-check');
 assert.match(app.main.innerHTML,/Получилось/);
 app.click('practice-check');assert.equal(JSON.parse(app.storage.get('lumi-support-v1')).stats.practice.solved,1);
 app.click('profile');app.click('challenge','4');app.click('practice');assert.match(app.main.innerHTML,/уровень 4/);
 app.click('profile');app.click('speechRate','slow');assert.equal(JSON.parse(app.storage.get('lumi-support-v1')).speechRate,'slow');
});

for(const file of ['public/specialized.js','public/lumi/specialized.js']){
 test('spatial game renders geometry and all levels, with working rotation and feedback: '+file,()=>{
  const app=boot(path.resolve(file));
  app.click('spatial');assert.match(app.main.innerHTML,/<polygon points=/);
  const old=app.main.innerHTML;app.click('space-turn','30');assert.notEqual(app.main.innerHTML,old);
  app.click('space-check');assert.match(app.main.innerHTML,/Модель пока отличается/);
  for(const [y,cells] of [[0,['0,0','1,0','2,0']],[1,['1,0','2,0']],[2,['2,0']]]){
   app.click('space-layer',String(y));for(const cell of cells)app.click('space-cell',cell);
  }
  app.click('space-check');assert.match(app.main.innerHTML,/Верно!/);
  app.click('space-undo');app.click('space-check');assert.match(app.main.innerHTML,/Модель пока отличается/);
  for(let level=1;level<=4;level++){app.click('space-level',String(level));for(let i=0;i<8;i++){assert.match(app.main.innerHTML,/data-lumi="space-cell"/);app.click('space-next')}}
  app.click('space-top');assert.match(app.main.innerHTML,/lumi-blueprint-grid/);
  app.click('logic');app.click('logic-answer','0');assert.match(app.main.innerHTML,/Проверь условия/);app.click('logic-answer','2');assert.match(app.main.innerHTML,/Верно!/);
  for(let level=1;level<=4;level++){app.click('logic-level',String(level));for(let i=0;i<4;i++){assert.match(app.main.innerHTML,/data-lumi="logic-answer"/);app.click('logic-next')}}
 });
}

for(const file of ['public/specialized.js','public/lumi/specialized.js']){
 test('route controls, walls, hints, completion and focus mode: '+file,()=>{
  const app=boot(path.resolve(file));
  app.click('route');assert.match(app.main.innerHTML,/Маршруты и решения/);
  app.click('route-cell','8');assert.match(app.main.innerHTML,/соседнюю свободную клетку/);
  app.click('route-hint');assert.match(app.main.innerHTML,/suggested/);
  for(const n of [1,2,5,8])app.click('route-cell',String(n));
  assert.match(app.main.innerHTML,/Маршрут завершён/);
  app.click('route-undo');app.click('route-cell','8');
  assert.equal(JSON.parse(app.storage.get('lumi-support-v1')).stats.route.solved,1);
  app.click('focus-mode');assert.match(app.main.innerHTML,/lumi-focus/);
  app.click('route-level','4');assert.match(app.main.innerHTML,/Ключей осталось: 3/);
 });
}

test('Studio styles are identical across entry points and no inline style remains',()=>{
 const fs=require('node:fs');
 const a=fs.readFileSync('public/specialized.css','utf8'),b=fs.readFileSync('public/lumi/specialized.css','utf8');
 assert.equal(a,b);
 assert.match(a,/LUMI Studio/);
 assert.doesNotMatch(fs.readFileSync('index.html','utf8'),/<style>/);
 assert.doesNotMatch(fs.readFileSync('public/lumi/index.html','utf8'),/<style>/);
});

test('optional companion, scene and pose are saved locally; focus hides home companion',()=>{
 const app=boot(path.resolve('public/specialized.js'));
 app.click('petroom');assert.match(app.main.innerHTML,/Тихий уголок/);
 app.click('pet-select','fox');app.click('pet-pose','play');app.click('petScene','moon');
 const s=JSON.parse(app.storage.get('lumi-support-v1'));assert.equal(s.pet,'fox');assert.equal(s.petPose,'play');assert.equal(s.petScene,'moon');
 app.click('hub');assert.match(app.main.innerHTML,/Лисёнок/);app.click('focus-mode');assert.doesNotMatch(app.main.innerHTML,/lumi-pet-home/);
 app.click('petroom');app.click('pet-select','none');assert.equal(JSON.parse(app.storage.get('lumi-support-v1')).pet,'none');
});

test('realistic pet portraits are bundled and persist across pose/scene changes',()=>{
 const app=boot(path.resolve('public/specialized.js'));
 app.click('petroom');
 for(const k of ['fox','cat','rabbit']){
  assert.match(app.main.innerHTML,new RegExp('pet-'+k+'\\.webp'));
  assert.ok(fs.existsSync('public/pet-'+k+'.webp'));
  assert.deepEqual(fs.readFileSync('public/pet-'+k+'.webp'),fs.readFileSync('public/lumi/pet-'+k+'.webp'));
  app.click('pet-select',k);app.click('pet-pose','play');app.click('petScene','moon');
  assert.match(app.main.innerHTML,/pet-scene-moon/);assert.match(app.main.innerHTML,/lumi-pet-ball/);
 }
 app.click('hub');assert.match(app.main.innerHTML,/pet-rabbit\.webp/);
});

test('logic never advances without a correct answer; new domains are selectable',()=>{const app=boot(path.resolve('public/specialized.js'));app.click('logic');let old=app.main.innerHTML;app.click('logic-next');assert.equal(app.main.innerHTML,old);app.click('logic-answer','0');old=app.main.innerHTML;app.click('logic-next');assert.equal(app.main.innerHTML,old);app.click('logic-answer','2');app.click('logic-next');assert.match(app.main.innerHTML,/Задача 2/);app.click('autism');assert.match(app.main.innerHTML,/6A02.5/);for(const d of ['communicate','learn','memory','daily','flex','social','sensory']){app.click('skill-open',d);assert.match(app.main.innerHTML,/Задание 1/);old=app.main.innerHTML;app.click('skill-next');assert.equal(app.main.innerHTML,old)}});
