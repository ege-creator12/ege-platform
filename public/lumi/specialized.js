/* Lumi individual activities: local only; no analytics, tests or diagnosis. */
/* Accessible answer feedback */
(function(){
'use strict';
var KEY='lumi-support-v1';
var BASE={symbols:true,density:3,guided:true,calm:false,large:false,interest:'animals',kit:['Перерыв','Тихое место'],stats:{},customSteps:[],customIcons:[],contrast:false,challenge:1,speechRate:'normal',skin:'dark',focus:false,winter:true,pet:'none',petScene:'forest',petPose:'rest'};
var symbols={'Помоги':'🤝','Перерыв':'⏸','Нет':'✋','Да':'✓','Больно':'⚕','Вода':'💧','Туалет':'🚻','Тише':'🔇','Ещё':'＋','Готово':'✓','Не понимаю':'?','Хочу играть':'🧩','Хочу побыть один':'◯','Не трогай меня':'✋','Мне страшно':'!','Слишком ярко':'☼','Я хочу выбрать':'◈','Тихое место':'🏡','Наушники':'🎧','Попить воды':'💧','Потянуться':'↗','Погулять':'🌳','Посидеть одному':'◯','Попросить помощи':'🤝','Мягкая игрушка':'🧸'};
var BOARD_CORE=['Помоги','Нет','Перерыв','Больно','Вода','Туалет','Тише','Да'];
var BOARD_MORE=['Ещё','Готово','Не понимаю','Хочу играть','Хочу побыть один','Не трогай меня','Мне страшно','Слишком ярко','Я хочу выбрать'];
var COMFORT=['Тихое место','Наушники','Попить воды','Потянуться','Погулять','Посидеть одному','Попросить помощи','Мягкая игрушка'];
var ROUTINES={
 morning:{name:'Утро',steps:[['☀','Проснуться'],['🚻','Сходить в туалет'],['💧','Умыться'],['👕','Одеться'],['🍞','Позавтракать']]},
 outdoor:{name:'Прогулка',steps:[['🧥','Одеться по погоде'],['👟','Надеть обувь'],['🚪','Выйти со взрослым'],['🌳','Прогуляться'],['🏠','Вернуться домой']]},
 school:{name:'Занятие',steps:[['🧩','Выбрать занятие'],['📖','Посмотреть задание'],['✋','Попросить помощь, если нужно'],['✓','Закончить шаг'],['⏸','Отдохнуть']]},
 hands:{name:'Мытьё рук',steps:[['🚰','Открыть воду'],['💧','Намочить руки'],['🧼','Намылить'],['🚿','Смыть мыло'],['🧻','Вытереть руки']]}
};
var CASES=[
 {q:'В комнате очень громко. Что может помочь?',a:['Попросить сделать тише','Надеть наушники','Терпеть, даже если очень тяжело'],yes:[0,1],note:'Не обязательно терпеть сильный шум. Можно попросить о помощи, надеть наушники или перейти в спокойное место.'},
 {q:'План поменялся, игра будет позже. Что можно сделать?',a:['Посмотреть новый план','Уточнить, когда начнётся игра','Решить, что игра отменена навсегда, не уточняя'],yes:[0,1],note:'Когда план меняется, полезно уточнить, что будет дальше, и попросить перерыв.'},
 {q:'Тебя хотят обнять, а ты не хочешь. Как поступить?',a:['Сказать «нет»','Показать карточку отказа','Согласиться на объятие, хотя не хочется'],yes:[0,1],note:'Ты можешь отказаться от нежелательного прикосновения. Твоё «нет» важно.'},
 {q:'Инструкция непонятна. Что сделать?',a:['Попросить пример','Попросить повторить','Делать наугад и молчать, даже если нужна помощь'],yes:[0,1],note:'Можно попросить объяснить ещё раз, показать пример или использовать карточку «Помоги».'},
 {q:'Ты хочешь побыть один. Что можно сделать?',a:['Сказать об этом','Показать карточку','Оставаться в шумном месте, хотя нужен перерыв'],yes:[0,1],note:'Можно сообщить, что нужен перерыв, и вместе со взрослым найти подходящее безопасное место.'},
 {q:'Тебе больно или плохо. Как сообщить?',a:['Сказать взрослому, которому доверяешь','Показать карточку «Больно»','Молчать и ждать, даже если боль усиливается'],yes:[0,1],note:'Если больно или плохо, сообщи взрослому, которому доверяешь, как можно скорее.'},
 {q:'В школу пришёл новый учитель. Как узнать, что будет на занятии?',a:['Посмотреть расписание','Попросить рассказать, что будет дальше','Угадывать, что делать, и не задавать вопросов'],yes:[0,1],note:'Расписание, короткое объяснение или план шагов могут помочь подготовиться к переменам.'},
 {q:'Ты хочешь закончить игру, а другой человек хочет продолжить. Что можно сделать?',a:['Показать «Готово»','Сказать, что хочешь отдохнуть','Продолжать, хотя уже хочется остановиться'],yes:[0,1],note:'Можно завершить игру, обозначить свою границу и при желании договориться о другом времени.'}
];
var THEME={animals:['🐈','🐕','🦊','🐇'],nature:['🌱','🌳','🌻','🍁'],space:['⭐','🌙','☀','🪐'],transport:['🚗','🚂','🚲','🚢']};
var settings=load(),view='hub',selected='',routine='morning',done=[],caseIndex=0,casePick=-1,patternIndex=0,result='',hint=false,lastAnswer=-1,goodStreak=0,missStreak=0,confirmReset=false,boardPage='core',lastRenderedView=null;
var patternSolved=false,practiceIndex=0,practicePicks=[],practiceHint=false,practiceFeedback='',practiceSolved=false;
var main=document.getElementById('main');if(!main)return;
function load(){var defaults=JSON.parse(JSON.stringify(BASE));try{var o=JSON.parse(localStorage.getItem(KEY));return Object.assign(defaults,o&&typeof o==='object'&&!Array.isArray(o)?o:{})}catch(e){return defaults}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(settings))}catch(e){}}
function currentSteps(){
 var data=Array.isArray(settings.customSteps)?settings.customSteps:[];
 var clean=data.slice(0,12).filter(function(v){return typeof v==='string'&&v.trim()}).map(function(v){return v.trim().slice(0,65)});
 return clean;
}
function allRoutines(){
 var all=Object.assign({},ROUTINES);
 all.mine={name:'Мой план',steps:currentSteps().map(function(v,i){var allowed=['▣','☀','💧','👕','🧩','🎒','🍞','🚌','⏸','📚','🌳'];var k=Array.isArray(settings.customIcons)?settings.customIcons[i]:'▣';return [allowed.includes(k)?k:'▣',v]})};
 return all;
}
function esc(x){return String(x).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function btn(act,title,val){return '<button type="button" class="lumi-btn" data-lumi="'+act+'"'+(val===undefined?'':' data-value="'+esc(val)+'"')+'>'+esc(title)+'</button>'}
function stat(name,key){var item=settings.stats[name]||{actions:0,hints:0,solved:0};item[key]=(item[key]||0)+1;settings.stats[name]=item;save()}
function speak(msg){if(!('speechSynthesis' in window)||typeof SpeechSynthesisUtterance==='undefined')return;var synth=window.speechSynthesis,utter=new SpeechSynthesisUtterance(msg);utter.lang='ru-RU';utter.rate=({slow:.73,normal:.9,clear:1}[settings.speechRate]||.9);var voices=typeof synth.getVoices==='function'?synth.getVoices():[];var russian=voices.find(function(v){return /^ru([-_]|$)/i.test(v.lang)&&v.localService})||voices.find(function(v){return /^ru([-_]|$)/i.test(v.lang)});if(russian)utter.voice=russian;synth.cancel();synth.speak(utter)}
function layout(title,intro,inner){
 if(document.body&&document.body.classList){document.body.classList.toggle('lumi-night',settings.skin!=='light');document.body.classList.toggle('lumi-quiet',settings.calm);document.body.classList.toggle('lumi-focus-mode',settings.focus);document.body.classList.toggle('lumi-winter',settings.winter!==false&&settings.skin!=='light');}
 var focusNode=document.activeElement;
 var focusAct=focusNode&&typeof focusNode.getAttribute==='function'?focusNode.getAttribute('data-lumi'):null;
 var focusValue=focusNode&&typeof focusNode.getAttribute==='function'?focusNode.getAttribute('data-value'):null;
 var screenChanged=view!==lastRenderedView;
 main.classList.add('lumi-active');
 if(typeof document.querySelectorAll==='function'){
  document.querySelectorAll('[data-nav]').forEach(function(node){node.setAttribute('aria-current','false')});
  var mainRoute=document.querySelector('.navbtn[data-lumi="hub"]');
  if(mainRoute&&view==='hub')mainRoute.setAttribute('aria-current','page');document.querySelectorAll('.navbtn[data-lumi]').forEach(function(n){n.setAttribute('aria-current',n.getAttribute('data-lumi')===view?'page':'false')});
 }
 main.innerHTML='<section class="lumi-app'+(view==='hub'?' lumi-home':'')+(settings.calm?' lumi-calm':'')+(settings.large?' lumi-large':'')+(settings.contrast?' lumi-contrast':'')+(settings.focus?' lumi-focus':'')+'"><div class="lumi-menu">'+(view==='hub'?'':btn('hub','← Главная'))+btn('profile','Настройки')+btn('board','Помощь / перерыв')+btn('focus-mode',settings.focus?'Обычный вид':'Режим фокуса')+'</div><p class="lumi-eyebrow">Индивидуальная поддержка</p><h1 tabindex="-1" id="lumi-title">'+esc(title)+'</h1><p>'+intro+'</p>'+inner+'</section>';
 if(screenChanged){
  lastRenderedView=view;
  if(typeof window.scrollTo==='function')window.scrollTo({top:0,behavior:'instant'});
 }else if(focusAct&&typeof main.querySelectorAll==='function'){
  var buttons=main.querySelectorAll('[data-lumi]');
  for(var z=0;z<buttons.length;z++){
   if(buttons[z].getAttribute('data-lumi')===focusAct&&buttons[z].getAttribute('data-value')===focusValue){
    if(typeof buttons[z].focus==='function')buttons[z].focus({preventScroll:true});
    break;
   }
  }
 }
}
function panel(title,html){return '<section class="lumi-panel"><h2>'+title+'</h2>'+html+'</section>'}
function open(next){view=next;result='';hint=false;confirmReset=false;casePick=-1;render()}
function tiles(items){return '<div class="lumi-grid">'+items.map(function(x){return '<button class="lumi-tile lumi-catalog-tile" data-lumi="'+x[0]+'"><span aria-hidden="true" class="lumi-symbol">'+x[3]+'</span><strong>'+x[1]+'</strong><small>'+x[2]+'</small><span class="lumi-tile-link">Открыть <span aria-hidden="true">↗</span></span></button>'}).join('')+'</div>'}

function winterIcon(k){
 var a={spatial:'<path d="M32 6 55 19v27L32 59 9 46V19Z M9 19l23 13 23-13M32 32v27M32 6v26" fill="#9adbd31a" stroke="#bcebe7" stroke-width="1.7"/>',logic:'<path d="M25 8h14M28 8v18L12 50q-3 6 5 6h30q8 0 5-6L36 26V8M20 40q12-7 24 0" fill="#a8e7d31a" stroke="#c3e9e1" stroke-width="2"/><path d="M31 40q-3-15-13-17m13 13q3-14 14-17" stroke="#b7d8a1" fill="none" stroke-width="2"/>',route:'<path d="M32 11v48M12 17h36l9 8-9 8H12l-7-8zM13 38h38l-8 9H13z" fill="#bba683" stroke="#e9dcc0" stroke-width="1.4"/>',rest:'<path d="M9 29 32 9l23 20M15 28v29h34V28M25 57V38h14v19" fill="#dfceaa25" stroke="#e5d7b8" stroke-width="2"/><rect x="28" y="25" width="8" height="8" rx="2" fill="#f3d9a1"/>',petroom:'<g fill="#e1e9d8"><ellipse cx="15" cy="27" rx="7" ry="9" transform="rotate(-25 15 27)"/><ellipse cx="28" cy="16" rx="7" ry="9"/><ellipse cx="43" cy="18" rx="7" ry="9" transform="rotate(15 43 18)"/><ellipse cx="52" cy="32" rx="6" ry="8" transform="rotate(25 52 32)"/><path d="M16 48q0-9 16-17 17 7 18 18 0 9-10 7l-8-4-9 4q-7 2-7-8"/></g>',comfort:'<path d="M32 53Q8 38 11 15q18 5 21 24Q35 20 53 15q3 23-21 38ZM32 53V27" fill="#b4d7b328" stroke="#d4e5c4" stroke-width="2"/>',patterns:'<g fill="none" stroke="#c6e8df" stroke-width="2"><circle cx="18" cy="18" r="9"/><rect x="36" y="9" width="18" height="18" rx="4"/><rect x="9" y="36" width="18" height="18" rx="4"/><circle cx="45" cy="45" r="9"/></g>',practice:'<g stroke="#c6e8df" stroke-width="2" fill="none"><rect x="11" y="8" width="42" height="49" rx="6"/><path d="m18 22 4 4 7-8M34 22h12M18 37l4 4 7-8M34 37h12M18 49h28"/></g>',board:'<path d="M10 12h44v30H33L20 53V42H10Z" fill="#bce6d31a" stroke="#c9e8d9" stroke-width="2"/><path d="M20 25h24M20 32h17" stroke="#c9e8d9" stroke-width="2"/>',schedule:'<rect x="9" y="15" width="46" height="40" rx="6" fill="#bedbd11a" stroke="#c9e8d9" stroke-width="2"/><path d="M9 27h46M20 8v14M44 8v14M19 37h8M37 37h8M19 45h8" stroke="#c9e8d9" stroke-width="2"/>',situations:'<circle cx="32" cy="32" r="23" fill="#bce6d31a" stroke="#c9e8d9" stroke-width="2"/><path d="M24 24q0-9 8-9 9 0 9 8 0 5-9 11v5M32 47v2" stroke="#c9e8d9" stroke-width="3" stroke-linecap="round" fill="none"/>'};
 return '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">'+(a[k]||a.comfort)+'</svg>';
}
function winterCards(items){return '<div class="lumi-winter-grid">'+items.map(function(x){return '<button type="button" class="lumi-winter-card" data-lumi="'+x[0]+'"><span class="lumi-winter-icon">'+winterIcon(x[3]||x[0])+'</span><span class="lumi-winter-copy"><strong>'+esc(x[1])+'</strong><small>'+esc(x[2])+'</small></span><span class="lumi-winter-arrow" aria-hidden="true">→</span></button>'}).join('')+'</div>'}
function winterProgress(){
 var s=settings.stats||{},solved=Object.keys(s).reduce(function(n,k){return n+(Number(s[k].solved)||0)},0),hints=Object.keys(s).reduce(function(n,k){return n+(Number(s[k].hints)||0)},0);
 return '<div class="lumi-winter-progress"><div><span>Выполнено заданий</span><strong>'+solved+'</strong></div><div><span>Подсказки</span><strong>'+hints+'</strong></div><div><span>Твой темп</span><strong>Без таймеров</strong></div><button class="lumi-btn" data-lumi="parent">Мой прогресс →</button></div>';
}
function hub(){
 var core=[['autism','Направления РАС','Подбери занятия по навыкам и потребностям.','comfort'],['spatial','3D · Пространство','Создавай объёмные модели и решай пространственные задачи.'],['logic','Лаборатория логики','Исследуй закономерности и решай головоломки.'],['route','Маршруты и решения','Планируй путь, обходи препятствия и собирай ключи.'],['petroom','Тихий уголок','Отдохни, побудь в спокойном месте.','rest'],['petroom','Питомцы','Выбери компаньона и уютную обстановку.'],['comfort','Мой комфорт','Подстрой пространство под себя.']];
 var extra=[['patterns','Узоры и внимание','Найди закономерность.'],['practice','Собери по шагам','Выстрой последовательность действий.'],['board','Сказать о потребности','Карточки общения и помощи.'],['schedule','Сначала — потом','Создай понятный план дня.'],['situations','Что мне поможет?','Найди подходящий вариант поддержки.']];
 layout('Мой маршрут','Выбери занятие и комфортный уровень сложности.','<div class="lumi-winter-top"><section class="lumi-welcome lumi-winter-hero"><div class="lumi-welcome-copy"><span class="lumi-winter-brand">'+winterIcon('comfort')+'<span>LUMI</span></span><p class="lumi-winter-tagline">Спокойное пространство для развития</p><h2>Добро пожаловать<br>в LUMI!</h2><p>Исследуй, учись, создавай и решай задачи в своём темпе — в спокойной и вдохновляющей атмосфере.</p><div class="lumi-menu">'+btn('autism','▷ Начать')+btn('profile','Настроить')+'</div></div></section>'+petHome()+'</div>'+winterProgress()+winterCards(core)+'<section class="lumi-winter-more"><h2>Ещё занятия</h2>'+winterCards(extra)+'</section><p class="lumi-home-note">Можно остановиться в любой момент. LUMI — образовательная среда, а не медицинский тест.</p>');
}
function card(label,action,pressed){
 return '<button class="lumi-comm" type="button" data-lumi="'+action+'" data-value="'+esc(label)+'" aria-pressed="'+(!!pressed)+'">'+(settings.symbols?'<span class="lumi-symbol" aria-hidden="true">'+esc(symbols[label]||'●')+'</span>':'')+'<span>'+esc(label)+'</span></button>';
}
function board(){
 var list=boardPage==='core'?BOARD_CORE:BOARD_MORE;
 var section='<div class="lumi-menu">'+btn('board-core','Главные слова')+btn('board-more','Другие слова')+'</div>';
 layout('Я могу сказать','Можно попросить помощь, сообщить о боли, отказаться или выразить желание. Карточки не оцениваются.',
 panel('Выбери сообщение',section+'<div class="lumi-comm-grid">'+list.map(function(x){return card(x,'say',selected===x)}).join('')+'</div>')+
 panel('Покажи другому человеку','<div class="lumi-message" role="status">'+esc(selected||'Выбери карточку выше.')+'</div><div class="lumi-menu">'+btn('speak','Озвучить выбранное')+btn('clear-say','Очистить')+'</div><p class="lumi-caption">Главные слова всегда в одних и тех же местах и не зависят от сложности других игр. Звук только по нажатию. Это дополнительная доска, а не замена индивидуальной AAC-системы.</p>'));
}
function schedule(){
 var routines=allRoutines(),r=routines[routine]||routines.morning;
 var opts=Object.keys(routines).map(function(k){return btn('routine',routines[k].name,k)}).join('');
 var next=r.steps.find(function(x,i){return !done.includes(i)});
 var cards=r.steps.map(function(x,i){return '<li class="lumi-step"><span class="lumi-symbol" aria-hidden="true">'+x[0]+'</span><strong>'+esc(x[1])+'</strong>'+btn('step',done.includes(i)?'Отмечено ✓':'Готово',i)+(routine==='mine'?btn('step-remove','Убрать',i):'')+'</li>'}).join('');
 var editor=routine==='mine'?panel('Составить свой план','<p>Взрослый может добавить до 12 понятных коротких шагов. Они сохраняются только на этом устройстве.</p><label class="lumi-label" for="lumi-new-step">Следующий шаг</label><div class="lumi-menu"><select id="lumi-new-icon" class="lumi-input" aria-label="Значок шага"><option value="▣">▣ Шаг</option><option value="☀">☀ Утро</option><option value="💧">💧 Вода</option><option value="👕">👕 Одежда</option><option value="🧩">🧩 Игра</option><option value="🎒">🎒 Рюкзак</option><option value="🍞">🍞 Еда</option><option value="🚌">🚌 Поездка</option><option value="⏸">⏸ Перерыв</option><option value="📚">📚 Учёба</option><option value="🌳">🌳 Природа</option></select><input id="lumi-new-step" class="lumi-input" type="text" maxlength="65" enterkeyhint="done" placeholder="Например: надеть куртку" autocomplete="off">'+btn('step-add','Добавить шаг')+'</div>'):'';
 layout('Сначала — потом','Выбирай подходящий распорядок. Готовые варианты — примеры, не обязательные инструкции для всех.',
 panel('Выбери дело','<div class="lumi-menu">'+opts+'</div>')+
 panel(r.name,'<div class="lumi-message" role="status"><strong>'+(next?'Сейчас: '+esc(next[1]):r.steps.length?'Все шаги отмечены':'Добавь первый шаг в свой план')+'</strong><p>Можно остановиться, поменять план или попросить помощь.</p></div><ol class="lumi-steps">'+cards+'</ol><div class="lumi-menu">'+btn('step-back','Вернуть последний')+btn('step-reset','Начать сначала')+btn('read-step','Прослушать шаг')+btn('board','Перерыв / помощь')+'</div>')+editor);
}
function situations(){
 var c=CASES[caseIndex],icons=[["🔇","🎧","🏡"],["🗓","❔","⏸"],["✋","▣","↗"],["🧩","↩","🤝"],["💬","▣","🏡"],["🤝","⚕","✋"],["🗓","💬","📖"],["✓","⏸","🕒"]][caseIndex]||[];
 var order=[0,1,2];for(var rotate=0;rotate<caseIndex%3;rotate++)order.push(order.shift());
 var choices=order.map(function(i){var a=c.a[i];return '<button class="lumi-tile" data-lumi="case-answer" data-value="'+i+'"><span class="lumi-symbol" aria-hidden="true">'+(icons[i]||'▣')+'</span><strong>'+esc(a)+'</strong></button>'}).join('');
 var feed=casePick>=0?'<div class="lumi-message" role="status"><strong>'+(c.yes.includes(casePick)?'Подходящий вариант':'Поищем более безопасный вариант')+'</strong><p>'+esc(c.note)+'</p></div>':'';
 layout('Что мне поможет?','Выбирай то, что подходит в твоей ситуации. Иногда правильных вариантов несколько.',
 panel('Ситуация '+(caseIndex+1)+' / '+CASES.length,'<h2>'+esc(c.q)+'</h2><div class="lumi-options">'+choices+'</div>'+feed+'<div class="lumi-menu">'+btn('read-case','Прослушать ситуацию')+btn('read-options','Прослушать варианты')+btn('case-prev','← Предыдущая')+btn('case-next','Следующая →')+'</div>'));
}
function question(){
 var items=THEME[settings.interest]||THEME.animals;
 var a=items[0],b=items[1],c=items[2],d=items[3];
 var bank=[
  [
   {seq:[a,b,a,'?'],target:b,tip:'Найди два чередующихся символа.'},
   {seq:[a,a,b,a,a,'?'],target:b,tip:'Сколько одинаковых символов стоит подряд?'},
   {seq:[b,a,a,b,'?'],target:a,tip:'Найди повторяющийся короткий блок.'},
   {seq:[a,b,b,a,'?'],target:b,tip:'После первого символа идут два одинаковых.'}
  ],
  [
   {seq:[a,b,c,a,b,'?'],target:c,tip:'В ряду повторяются три значка.'},
   {seq:[a,a,b,c,a,a,b,'?'],target:c,tip:'Блок повторяется: два первых, второй, третий.'},
   {seq:[a,b,a,c,a,b,a,'?'],target:c,tip:'Найди блок из четырёх символов.'},
   {seq:[a,b,c,a,b,c,a,'?'],target:b,tip:'Повтори ряд из трёх символов.'}
  ],
  [
   {seq:[a,b,b,c,a,b,b,'?'],target:c,tip:'Сравни начало ряда с его продолжением.'},
   {seq:[a,b,c,c,a,b,c,'?'],target:c,tip:'Повтори группу из четырёх символов.'},
   {seq:[a,a,b,b,c,a,a,b,b,'?'],target:c,tip:'Два первых, два вторых, затем третий.'},
   {seq:[a,b,b,c,a,b,b,c,a,b,b,'?'],target:c,tip:'Найди повторяющийся блок из четырёх символов.'}
  ],
  [
   {seq:[a,b,c,b,a,b,c,'?'],target:b,tip:'Блок из четырёх: первый, второй, третий, второй.'},
   {seq:[a,b,c,d,a,b,c,'?'],target:d,tip:'В ряду по очереди четыре вида символов.'},
   {seq:[a,b,b,c,c,c,a,b,b,'?'],target:c,tip:'Один первый, два вторых, три третьих.'},
   {seq:[a,b,c,d,b,c,d,a,c,d,a,b,'?'],target:d,tip:'Каждая следующая четвёрка начинается со следующего символа.'}
  ]
 ];
 var level=Math.max(1,Math.min(4,Number(settings.challenge)||1));
 var p=bank[level-1][patternIndex%4];
 var options=[p.target].concat(items.filter(function(x){return x!==p.target})).slice(0,Math.max(2,Math.min(4,Number(settings.density)||3)));
 var offset=(patternIndex*3+level)%options.length;
 while(offset--)options.push(options.shift());
 return {seq:p.seq,target:p.target,options:options,tip:p.tip,level:level};
}
function patterns(){
 var q=question();
 var options=q.options.map(function(v,i){
  var correct=lastAnswer>=0&&v===q.target;
  var chosen=lastAnswer===i;
  var wrong=chosen&&!correct;
  return '<button class="lumi-comm'+(correct?' lumi-answer-correct':'')+(wrong?' lumi-answer-wrong':'')+'" data-lumi="pattern-answer" data-value="'+i+'" aria-pressed="'+chosen+'"><span class="lumi-symbol">'+esc(v)+'</span><span>Вариант '+(i+1)+(correct?' · ответ':'')+'</span></button>';
 }).join('');
 layout('Узоры и внимание','Повторяющиеся символы, без таймеров и штрафов. Можно менять интересы, количество ответов и подсказки.',
 panel('Продолжи ряд · '+(['Старт','Последовательности','Сложные узоры','Головоломки'][q.level-1]),'<div class="lumi-row" aria-label="Последовательность">'+q.seq.map(function(x){return '<span>'+esc(x)+'</span>'}).join('')+'</div><div class="lumi-comm-grid">'+options+'</div>'+
 (result?'<div class="lumi-message '+(lastAnswer>=0&&q.options[lastAnswer]!==q.target?'lumi-feedback-wrong':'lumi-feedback-good')+'" role="status"><strong>'+esc(result)+'</strong><p>'+(lastAnswer>=0&&q.options[lastAnswer]!==q.target?'Правильное продолжение: <strong>'+esc(q.target)+'</strong>. '+esc(q.tip)+' Можно выбрать другой вариант или перейти дальше.':'')+'</p></div>':'')+
 (hint||settings.guided?'<div class="lumi-caption">Подсказка: '+esc(q.tip)+'</div>':'')+
 '<div class="lumi-menu">'+btn('hint','Подсказка')+btn('pattern-next','Следующий узор')+'</div>'+
 (goodStreak>=3?'<p class="lumi-caption">Задачи получаются. При желании добавь варианты в настройках.</p>':'')+
 (missStreak>=2?'<p class="lumi-caption">Если сложно, сократи число вариантов. Это не оценка способностей.</p>':'')));
}
function comfort(){
 layout('Мой комфорт','У каждого человека свои способы отдыхать и чувствовать себя безопаснее. Не обязательно выбирать что-либо.',
 panel('Что помогает тебе?','<div class="lumi-comm-grid">'+COMFORT.map(function(x){return card(x,'kit',settings.kit.includes(x))}).join('')+'</div>')+
 panel('Мой список','<div class="lumi-message">'+esc(settings.kit.length?settings.kit.join(' · '):'Пока ничего не выбрано')+'</div>'+btn('board','Показать карточки общения')));
}
function optionGroup(key,values){
 return '<div class="lumi-menu">'+values.map(function(x){return '<button class="lumi-btn" data-lumi="'+key+'" data-value="'+esc(x[0])+'" aria-pressed="'+(settings[key]===x[0])+'">'+esc(x[1])+'</button>'}).join('')+'</div>';
}
function profile(){
 layout('Подстроить под себя','Потребности человека важнее ярлыков и универсальных уровней.',
 panel('Как показывать задания','<h3>Число вариантов</h3>'+optionGroup('density',[[2,'2'],[3,'3'],[4,'4']])+
 '<h3>Сложность логических задач</h3>'+optionGroup('challenge',[[1,'Старт'],[2,'Последовательности'],[3,'Сложные узоры'],[4,'Головоломки']])+'<p class="lumi-caption">Выбор не связан с диагнозом, возрастом или интеллектом. Можно сразу переключиться на любой уровень.</p><h3>Подсказки</h3>'+optionGroup('guided',[[true,'Видны сразу'],[false,'По нажатию']])+
 '<h3>Карточки</h3>'+optionGroup('symbols',[[true,'Символ + слово'],[false,'Только слова']])+'<h3>Русская озвучка</h3><p class="lumi-caption">Используется доступный русский голос устройства. Нажми, чтобы проверить звучание.</p>'+optionGroup('speechRate',[['slow','Медленно'],['normal','Обычно'],['clear','Выразительно']])+'<div class="lumi-menu">'+btn('test-speech','Проверить озвучку')+btn('stop-speech','Остановить звук')+'</div>')+
 panel('Комфорт','<h3>Режим концентрации</h3><div class="lumi-menu">'+btn('focus-mode',settings.focus?'Фокус: включён':'Фокус: выключен')+'</div><p class="lumi-caption">Убирает декоративные элементы, оставляет инструкцию и само задание.</p><h3>Оформление</h3><div class="lumi-menu">'+btn('winter-mode',settings.winter===false?'Зимний лес: выключен':'Зимний лес: включён')+'</div>'+optionGroup('skin',[['dark','Изумрудное'],['light','Светлое']])+'<div class="lumi-menu">'+btn('calm',settings.calm?'Анимации: выключены':'Анимации: включены')+btn('large',settings.large?'Крупные кнопки: да':'Крупные кнопки: нет')+btn('contrast',settings.contrast?'Контраст: повышенный':'Контраст: обычный')+'</div><p class="lumi-caption">Автоматических звуков и таймеров нет.</p>')+
 panel('Тихий уголок','<p>Питомцы и спокойные места отдыха. Режим фокуса скрывает их на главной.</p>'+btn('petroom','Настроить компаньона'))+
 panel('Интересы','<p>Тема нужна для знакомых примеров, а не для диагностики.</p>'+optionGroup('interest',[['animals','Животные'],['nature','Природа'],['space','Космос'],['transport','Транспорт']])));
}
function parent(){
 var stats=Object.keys(settings.stats||{}).map(function(x){var y=settings.stats[x];return '<div class="lumi-step"><strong>'+esc(({board:'Общение',schedule:'Распорядок',situations:'Ситуации',patterns:'Узоры',practice:'Бытовые последовательности',spatial:'3D-пространство',logic:'Логика',route:'Маршруты'}[x]||x))+'</strong><span>'+Number(y.actions||0)+' действий'+(y.hints?' · '+Number(y.hints)+' подсказок':'')+'</span></div>'}).join('');
 layout('Для взрослых','Это только локальная история использования, а не клиническая оценка, тест интеллекта или показатель успешности.',
 panel('Действия на этом устройстве',stats||'<p>Пока нет записей.</p>')+
 panel('Поддержка, а не принуждение','<p>Не просите ребёнка изображать «правильные» эмоции, смотреть в глаза или отказываться от своего способа коммуникации. Дайте доступ к отказу, отдыху и помощи. Для регулярного AAC используйте рекомендации профильного специалиста.</p><p>Личные данные и результаты не отправляются на сервер. В мобильной версии всё хранится на устройстве. Если открыт сайт, его хостинг может сохранять технические журналы запросов.</p>'+
 btn('reset-request','Стереть настройки и историю')+(confirmReset?'<div class="lumi-message" role="alert">Удалить все локальные настройки индивидуального маршрута?<div class="lumi-menu">'+btn('reset-all','Да, удалить')+btn('reset-cancel','Отмена')+'</div></div>':'')));
}
var PRACTICE=[
 [
 ['Налить воду',['Взять чашку','Налить воду'],'Чашка нужна до того, как наливать воду.'],
 ['Надеть обувь',['Взять обувь','Надеть обувь'],'Сначала подготовь то, что нужно.'],
 ['Открыть книгу',['Взять книгу','Открыть книгу'],'Найди книгу, затем открой её.'],
 ['Убрать игрушку',['Взять игрушку','Положить в коробку'],'Сначала возьми игрушку.']
 ],[
 ['Вымыть яблоко',['Взять яблоко','Помыть яблоко','Положить на тарелку'],'В этом примере чистое яблоко кладём на тарелку.'],
 ['Нарисовать круг',['Взять бумагу','Выбрать карандаш','Нарисовать круг'],'Для рисунка сначала нужны материалы.'],
 ['Собрать пазл',['Открыть коробку','Найти детали','Соединить детали'],'Детали надо достать перед сборкой.'],
 ['Посадить семечко',['Сделать углубление в земле','Положить семечко','Присыпать землёй'],'Семечко кладут в подготовленное углубление.']
 ],[
 ['Собрать рюкзак по списку',['Посмотреть список','Найти нужные вещи','Положить вещи в рюкзак','Сверить со списком'],'Список помогает проверить, всё ли собрано.'],
 ['Сделать открытку',['Взять лист','Сложить лист','Нарисовать рисунок на обложке','Подписать готовую открытку'],'Это один из возможных планов изготовления открытки.'],
 ['Найти книгу в библиотеке',['Узнать название','Найти полку по каталогу','Найти книгу на полке','Взять книгу'],'Каталог помогает выбрать полку.'],
 ['Построить башню',['Выбрать широкое основание','Поставить первый кубик','Добавить кубики сверху','Проверить устойчивость'],'В этой задаче башня строится снизу вверх.']
 ],[
 ['Подготовить рисунок к выставке',['Выбрать тему','Сделать набросок','Раскрасить рисунок','Дождаться высыхания','Положить в папку'],'Не клади мокрый рисунок в папку.'],
 ['Сделать бумажный конверт по образцу',['Выбрать лист','Отметить линии по образцу','Сложить по линиям','Скрепить края','Вложить открытку'],'Сначала подготовь форму конверта.'],
 ['Собрать модель по инструкции',['Открыть инструкцию','Найти детали по списку','Собрать основание','Присоединить верхнюю часть','Сверить с образцом'],'В этой модели верх крепится к основанию.'],
 ['Подготовить настольную игру',['Выбрать игру','Прочитать её правила','Разложить детали по правилам','Договориться о ходе','Начать играть'],'Участники могут договориться о правилах и очередности.']
 ]];
function practiceTask(){var level=Math.max(1,Math.min(4,Number(settings.challenge)||1));return PRACTICE[level-1][practiceIndex%PRACTICE[level-1].length]}
function practiceOrder(n){var a=Array.from({length:n},function(_,i){return i});var shift=1+(practiceIndex%(n-1));while(shift--)a.push(a.shift());if(practiceIndex%2&&n>2)a.reverse();return a}
function practice(){
 var t=practiceTask(),n=t[1].length,order=practiceOrder(n);
 var buttons=order.map(function(i){return '<button type="button" class="lumi-tile lumi-practice-choice" data-lumi="practice-pick" data-value="'+i+'"'+(practicePicks.includes(i)||practiceSolved?' disabled':'')+'><strong>'+esc(t[1][i])+'</strong></button>'}).join('');
 var picked=practicePicks.map(function(i,j){return '<li class="lumi-step"><span class="lumi-number">'+(j+1)+'</span><strong>'+esc(t[1][i])+'</strong></li>'}).join('');
 layout('Собери по шагам','Составь один возможный план. В жизни иногда подходят и другие порядки действий.',
 panel('Задание '+(practiceIndex%4+1)+' из 4 · уровень '+settings.challenge,'<h2>'+esc(t[0])+'</h2><div class="lumi-mini-progress" aria-label="Выбрано '+practicePicks.length+' из '+n+'"><span style="width:'+(100*practicePicks.length/n)+'%"></span></div><p>Выбери шаги по очереди.</p><ol class="lumi-steps">'+(picked||'<li class="lumi-caption">Здесь появятся выбранные шаги.</li>')+'</ol><div class="lumi-grid">'+buttons+'</div>'+
 (practiceFeedback?'<div role="status" class="lumi-message '+(practiceSolved?'lumi-feedback-good':'lumi-feedback-wrong')+'">'+esc(practiceFeedback)+'</div>':'')+
 (practiceHint?'<p class="lumi-caption">'+esc(t[2])+' Следующий шаг в примере: '+esc(t[1][Math.min(practicePicks.length,n-1)])+'</p>':'')+
 '<div class="lumi-menu">'+btn('practice-undo','Убрать шаг')+btn('practice-check','Проверить')+btn('practice-hint','Подсказка')+btn('practice-read','Озвучить')+btn('practice-next','Другое задание →')+'</div>'));
}

/* Spatial laboratory: real 3D voxel geometry with orthographic projection.
   Pure geometry, no WebGL dependency; all controls work offline and by keyboard. */
var spaceLevel=1,spaceIndex=0,spaceYaw=35,spacePitch=28,spacePick=-1,spaceHint=false,spaceSolved=false;
var logicLevel=1,logicIndex=0,logicPick=-1,logicHint=false,logicSolved=false;
var VOX=[
 [[0,0,0],[1,0,0]],
 [[0,0,0],[1,0,0],[0,1,0]],
 [[0,0,0],[1,0,0],[0,0,1],[0,1,0]],
 [[0,0,0],[1,0,0],[2,0,0],[1,1,0],[1,2,0]],
 [[0,0,0],[1,0,0],[2,0,0],[0,0,1],[1,1,0],[1,2,0]],
 [[0,0,0],[1,0,0],[0,0,1],[1,0,1],[0,1,0],[0,2,0]],
 [[0,0,0],[1,0,0],[2,0,0],[0,1,0],[2,1,0],[0,0,1],[0,0,2]],
 [[0,0,0],[1,0,0],[2,0,0],[0,0,1],[0,0,2],[0,1,0],[0,2,0]],
 [[0,0,0],[1,0,0],[2,0,0],[0,0,1],[1,0,1],[0,1,0],[0,2,0],[1,1,0]],
 [[0,0,0],[1,0,0],[2,0,0],[1,0,1],[1,0,2],[1,1,0],[1,2,0],[2,1,0]]
];
VOX=VOX.concat([
 [[0,0,0],[1,0,0],[2,0,0],[0,0,1],[0,0,2],[1,1,0],[1,2,0]],
 [[0,0,0],[1,0,0],[1,0,1],[2,0,1],[2,0,2],[1,1,1],[1,2,1]],
 [[0,0,0],[1,0,0],[2,0,0],[0,0,1],[2,0,1],[2,1,1],[2,2,1],[1,1,0]],
 [[0,0,0],[0,0,1],[0,0,2],[1,0,2],[2,0,2],[0,1,0],[0,2,0],[1,1,2],[1,2,2]],
 [[0,0,0],[1,0,0],[2,0,0],[0,0,1],[1,0,1],[2,0,1],[1,1,0],[1,2,0],[0,1,1]],
 [[0,0,0],[1,0,0],[1,0,1],[1,0,2],[2,0,2],[1,1,1],[1,2,1],[2,1,2],[2,2,2]]
]);
function canonicalShape(cubes){
 var perms=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]],keys=[];
 perms.forEach(function(p){var inversions=(p[0]>p[1])+(p[0]>p[2])+(p[1]>p[2]),parity=inversions%2?-1:1;
 [-1,1].forEach(function(a){[-1,1].forEach(function(b){var c=parity*a*b;
 var q=cubes.map(function(v){return [a*v[p[0]],b*v[p[1]],c*v[p[2]]]});
 var mins=[0,1,2].map(function(i){return Math.min.apply(null,q.map(function(v){return v[i]}))});
 keys.push(q.map(function(v){return v.map(function(n,i){return n-mins[i]}).join(',')}).sort().join(';'));
 })})});return keys.sort()[0];
}
function cloneShape(c){return c.map(function(v){return v.slice()})}
function turnShape(c,k){var q=cloneShape(c);for(var i=0;i<k%4;i++)q=q.map(function(v){return [-v[2],v[1],v[0]]});return q}
function differentShapes(c,n){
 var result=[],seen=new Set([canonicalShape(c)]),dirs=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
 function connected(s){var reached=new Set([s[0].join(',')]);for(var k=0;k<s.length;k++)s.forEach(function(v){if(reached.has(v.join(',')))dirs.forEach(function(d){var key=v.map(function(x,i){return x+d[i]}).join(',');if(s.some(function(w){return w.join(',')===key}))reached.add(key)})});return reached.size===s.length}
 for(var i=0;i<c.length&&result.length<n;i++){
 var rest=c.filter(function(_,j){return j!==i});if(!rest.length||!connected(rest))continue;
 for(var j=0;j<rest.length&&result.length<n;j++)for(var k=0;k<dirs.length&&result.length<n;k++){
 var point=rest[j].map(function(v,p){return v+dirs[k][p]});if(rest.some(function(v){return v.join(',')===point.join(',')}))continue;
 var shape=rest.concat([point]),key=canonicalShape(shape);if(!seen.has(key)){seen.add(key);result.push(shape)}
 }}
 return result;
}
function voxelSVG(cubes,yaw,pitch){
 var yr=yaw*Math.PI/180,pr=pitch*Math.PI/180,cy=Math.cos(yr),sy=Math.sin(yr),cp=Math.cos(pr),sp=Math.sin(pr);
 var center=[1,1,1];
 function project(v,normal){var x=v[0]-(normal?0:center[0]),y=v[1]-(normal?0:center[1]),z=v[2]-(normal?0:center[2]);var xx=cy*x+sy*z,zz=-sy*x+cy*z;return [xx,cp*y-sp*zz,sp*y+cp*zz]}
 var defs=[
 [[1,0,0],[[.5,-.5,-.5],[.5,.5,-.5],[.5,.5,.5],[.5,-.5,.5]],'#4aa578'],
 [[-1,0,0],[[-.5,-.5,-.5],[-.5,-.5,.5],[-.5,.5,.5],[-.5,.5,-.5]],'#398960'],
 [[0,1,0],[[-.5,.5,-.5],[-.5,.5,.5],[.5,.5,.5],[.5,.5,-.5]],'#a4e7b5'],
 [[0,-1,0],[[-.5,-.5,-.5],[.5,-.5,-.5],[.5,-.5,.5],[-.5,-.5,.5]],'#296749'],
 [[0,0,1],[[-.5,-.5,.5],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5]],'#73c79a'],
 [[0,0,-1],[[-.5,-.5,-.5],[-.5,.5,-.5],[.5,.5,-.5],[.5,-.5,-.5]],'#58ac83']
 ];
 var occupied=new Set(cubes.map(function(v){return v.join(',')})),faces=[];
 cubes.forEach(function(c){defs.forEach(function(d){if(occupied.has(c.map(function(x,i){return x+d[0][i]}).join(','))||project(d[0],true)[2]<.0001)return;
 var ps=d[1].map(function(v){return project(v.map(function(x,i){return x+c[i]}),false)});faces.push({p:ps,z:ps.reduce(function(s,v){return s+v[2]},0)/4,color:d[2]})})});
 faces.sort(function(a,b){return a.z-b.z});
 var scale=43;
 return '<svg class="lumi-voxel" viewBox="0 0 240 240" aria-hidden="true" focusable="false"><ellipse cx="120" cy="219" rx="72" ry="7" fill="#163a2838"/>'+faces.map(function(f){return '<polygon points="'+f.p.map(function(v){return (120+scale*v[0]).toFixed(2)+','+(120-scale*v[1]).toFixed(2)}).join(' ')+'" fill="'+f.color+'" stroke="#123b2b" stroke-width="1.8" stroke-linejoin="round"/>'}).join('')+'</svg>';
}
function footprint(cubes){
 var xs=cubes.map(function(v){return v[0]}),zs=cubes.map(function(v){return v[2]}),mx=Math.min.apply(null,xs),mz=Math.min.apply(null,zs);
 return Array.from(new Set(cubes.map(function(v){return (v[0]-mx)+','+(v[2]-mz)}))).sort().join(';');
}
function gridSVG(key){
 var cells=new Set(key.split(';'));var out='<svg class="lumi-plan-svg" viewBox="0 0 120 120" aria-hidden="true">';
 for(var z=0;z<3;z++)for(var x=0;x<3;x++)out+='<rect x="'+(8+x*35)+'" y="'+(8+z*35)+'" width="32" height="32" rx="4" fill="'+(cells.has(x+','+z)?'#79ca98':'#d7e3db')+'" stroke="#4b7960"/>';
 return out+'</svg>';
}
function rotateChoices(items,answer,offset){var r=items.map(function(value,i){return {value:value,correct:i===answer}});for(var i=0;i<offset%r.length;i++)r.push(r.shift());return r}

/* Spatial Workshop: construct exact 3D models in a fixed coordinate frame.
   Model is a set of occupied (x,y,z) cells, not a pre-rendered picture. */
var spaceLayer=0,spaceBuild=[],spaceHistory=[],spaceFeedback='',spaceRevealed=false;
var WORKSHOP=[
 [
  ['Лестница',[[1,2,3],[0,0,0],[0,0,0]]],
  ['Угол',[[2,1,1],[2,0,0],[1,0,0]]],
  ['Две ступени',[[1,1,0],[2,2,0],[0,0,0]]],
  ['Угловая башня',[[3,1,0],[1,1,0],[0,0,0]]],
  ['Терраса',[[1,2,1],[1,1,1],[0,0,0]]],
  ['Поворот',[[2,1,0],[0,1,1],[0,0,2]]],
  ['Постамент',[[1,1,1],[1,2,1],[0,0,0]]],
  ['Малая крепость',[[2,1,2],[1,1,1],[0,0,0]]]
 ],[
  ['Башни',[[3,1,2],[1,2,0],[1,0,1]]],
  ['Площадка',[[1,2,1],[2,3,2],[0,1,0]]],
  ['Ступенчатый угол',[[3,2,1],[2,1,0],[1,0,0]]],
  ['Ворота',[[3,0,3],[1,1,1],[0,0,0]]],
  ['Пирамида',[[1,2,1],[2,3,2],[1,2,1]]],
  ['Развилка',[[1,1,1],[0,3,0],[2,1,2]]],
  ['Неровный фасад',[[3,1,0],[2,1,2],[1,0,2]]],
  ['Двойной выступ',[[2,0,1],[2,3,1],[0,1,2]]]
 ],[
  ['Левый каскад',[[3,2,1],[2,1,0],[1,0,1]]],
  ['Три опоры',[[3,1,0],[1,2,1],[2,0,1]]],
  ['Поворотная башня',[[2,1,3],[1,2,0],[0,1,1]]],
  ['Асимметричная площадка',[[1,3,1],[2,1,0],[0,2,1]]],
  ['Лесенка с выступом',[[3,2,1],[1,0,2],[0,1,1]]],
  ['Ступенчатый двор',[[1,2,0],[3,1,2],[1,0,1]]],
  ['Смещённый центр',[[2,1,1],[0,3,2],[1,2,0]]],
  ['Угловой ансамбль',[[3,0,1],[2,1,1],[1,2,0]]]
 ],[
  ['Арка',[[[0,0,0],[2,0,0],[0,1,0],[2,1,0],[0,2,0],[1,2,0],[2,2,0]]]],
  ['Мост',[[[0,0,0],[2,0,0],[0,0,1],[2,0,1],[0,1,0],[1,1,0],[2,1,0],[0,1,1],[1,1,1],[2,1,1]]]],
  ['Консоль',[[[0,0,0],[0,1,0],[0,2,0],[1,2,0],[2,2,0],[1,2,1],[2,2,1],[2,1,1]]]],
  ['Туннель',[[[0,0,0],[2,0,0],[0,0,1],[2,0,1],[0,0,2],[2,0,2],[0,1,0],[1,1,0],[2,1,0],[0,1,1],[1,1,1],[2,1,1],[0,1,2],[1,1,2],[2,1,2]]]],
  ['Две арки',[[[0,0,0],[2,0,0],[0,1,0],[2,1,0],[0,2,0],[1,2,0],[2,2,0],[2,0,2],[2,1,2],[2,2,1],[2,2,2]]]],
  ['Подвесная площадка',[[[1,0,1],[1,1,1],[1,2,1],[0,2,1],[2,2,1],[1,2,0],[1,2,2],[0,2,0],[2,2,2]]]],
  ['Сложный проход',[[[0,0,0],[2,0,0],[0,0,2],[2,0,2],[0,1,0],[2,1,0],[0,1,2],[2,1,2],[0,2,0],[1,2,0],[2,2,0],[0,2,1],[2,2,1],[0,2,2],[1,2,2],[2,2,2]]]],
  ['Разноуровневый мост',[[[0,0,0],[0,1,0],[0,2,0],[1,2,0],[1,2,1],[2,2,1],[2,1,1],[2,0,1],[1,1,1],[1,1,2],[2,1,2]]]]
 ]];
function heightCubes(rows){var a=[];rows.forEach(function(row,z){row.forEach(function(h,x){for(var y=0;y<h;y++)a.push([x,y,z])})});return a}
function cubeKey(c){return c.join(',')}
function exactModel(a,b){return a.length===b.length&&a.map(cubeKey).sort().join(';')===b.map(cubeKey).sort().join(';')}
function spaceTask(level,index){
 var item=WORKSHOP[level-1][index],original=level===4?item[1][0].map(function(c){return c.slice()}):heightCubes(item[1]),target=original.map(function(c){return c.slice()}),initial=[],q='',note='',mode='';
 if(level===1){mode='copy';q='Собери точную копию образца.';note='Сравни высоту каждого столбика и его положение. Передняя сторона — нижний ряд схемы.'}
 if(level===2){mode='repair';initial=target.filter(function(c,i){return (i+index)%3!==0});q='Восстанови недостающие блоки по образцу.';note='Сравни каждый слой с образцом. Блоки можно добавлять или удалять.'}
 if(level===3){mode=index%2?'mirror':'rotate';target=original.map(function(c){return mode==='mirror'?[2-c[0],c[1],c[2]]:[2-c[2],c[1],c[0]]});q=mode==='mirror'?'Построй зеркальное отражение: поменяй левую и правую стороны местами.':'Поверни конструкцию на 90° по часовой стрелке, если смотреть сверху.';note=mode==='mirror'?'Левый столбец становится правым, средний не меняется. Высота и глубина сохраняются.':'На плане сверху верхний ряд становится правым столбцом. Высоты сохраняются.'}
 if(level===4){mode='blueprint';q='Построй объёмную модель по трём чертежам слоёв. Обрати внимание на пустоты.';note='Каждый чертёж показывает один горизонтальный слой. Блоки над пустыми клетками допустимы в этой виртуальной модели.'}
 return {name:item[0],original:original,target:target,initial:initial,q:q,note:note,mode:mode};
}
function loadSpaceTask(){var t=spaceTask(spaceLevel,spaceIndex);spaceBuild=t.initial.map(function(c){return c.slice()});spaceLayer=0;spaceHistory=[];spaceFeedback='';spaceRevealed=false;spaceHint=false;spaceSolved=false;spaceYaw=0;spacePitch=32}
function resetSpace(){spaceIndex=0;loadSpaceTask();spaceCredited=false}
function resetLogic(){logicIndex=0;logicPick=-1;logicHint=false;logicSolved=false}
function levelButtons(action,current){return '<div class="lumi-levels" role="group" aria-label="Сложность">'+[1,2,3,4].map(function(i){return '<button type="button" class="lumi-btn" data-lumi="'+action+'" data-value="'+i+'" aria-pressed="'+(current===i)+'">'+['1 · Старт','2 · Развитие','3 · Сложно','4 · Эксперт'][i-1]+'</button>'}).join('')+'</div>'}
function spaceLayerGrid(cubes,y,interactive){
 var used=new Set(cubes.filter(function(c){return c[1]===y}).map(function(c){return c[0]+','+c[2]})),out='<div class="lumi-build-grid'+(interactive?'':' lumi-blueprint-grid')+'" role="group" aria-label="Слой '+(y+1)+'">';
 for(var z=0;z<3;z++)for(var x=0;x<3;x++){
 var k=x+','+z,on=used.has(k),label='Слой '+(y+1)+', ряд '+(z+1)+', столбец '+(x+1)+(on?', блок установлен':', пустая клетка');
 out+=interactive?'<button type="button" class="lumi-build-cell'+(on?' filled':'')+'" data-lumi="space-cell" data-value="'+x+','+z+'" aria-label="'+label+'" aria-pressed="'+on+'">'+(on?'■':'+')+'</button>':'<span class="lumi-build-cell'+(on?' filled':'')+'" role="img" aria-label="'+label+'">'+(on?'■':'·')+'</span>';
 }
 return out+'</div>';
}
function spaceBlueprint(cubes){return '<div class="lumi-blueprints">'+[0,1,2].map(function(y){return '<div><strong>Слой '+(y+1)+(y===0?' · низ':'')+'</strong>'+spaceLayerGrid(cubes,y,false)+'</div>'}).join('')+'</div>'}
function spaceControls(){return '<div class="lumi-space-controls">'+btn('space-turn','← Повернуть','-30')+btn('space-turn','Повернуть →','30')+btn('space-tilt','Наклон ↑','-20')+btn('space-tilt','Наклон ↓','20')+btn('space-top','Вид сверху')+btn('space-reset-view','Исходный вид')+'</div>'}
function spatial(){
 var t=spaceTask(spaceLevel,spaceIndex);
 var source=t.mode==='blueprint'?spaceBlueprint(t.original):'<div class="lumi-space-stage">'+voxelSVG(t.original,spaceYaw,spacePitch)+'</div>'+((t.mode==='rotate'||t.mode==='mirror')?'<p class="lumi-caption">Ориентация плана: верхняя строка — дальний ряд, нижняя — передний.</p>'+spaceBlueprint(t.original):'');
 var tabs='<div class="lumi-build-tabs" role="group" aria-label="Выбор слоя">'+[0,1,2].map(function(y){return '<button class="lumi-btn" type="button" data-lumi="space-layer" data-value="'+y+'" aria-pressed="'+(spaceLayer===y)+'">Слой '+(y+1)+(y===0?' · низ':'')+'</button>'}).join('')+'</div>';
 var guide='<p class="lumi-caption">Нажми клетку: добавить или убрать кубик. Меняй слои от нижнего к верхнему.</p>';
 var hintMarkup=spaceHint?'<div class="lumi-message"><strong>Подсказка</strong><p>'+esc(t.note)+'</p>'+btn('space-reveal','Показать план нужного слоя')+(spaceRevealed?spaceLayerGrid(t.target,spaceLayer,false):'')+'</div>':'';
 layout('3D · Пространство','Конструктор объёмных моделей. Вращай, исследуй и собирай самостоятельно.',
 panel('Выбери сложность',levelButtons('space-level',spaceLevel))+
 panel('Задание '+(spaceIndex+1)+' / 8 · '+esc(t.name),'<h2>'+esc(t.q)+'</h2><div class="lumi-workshop"><section><h3>'+(t.mode==='blueprint'?'Чертежи':'Образец')+'</h3>'+source+'</section><section><h3>Твоя модель</h3><div class="lumi-space-stage">'+(spaceBuild.length?voxelSVG(spaceBuild,spaceYaw,spacePitch):'<div class="lumi-empty-model">Пока нет блоков</div>')+'</div></section></div>'+spaceControls()+'<section class="lumi-build-editor"><h3>Редактор · '+spaceBuild.length+' блоков</h3>'+guide+tabs+spaceLayerGrid(spaceBuild,spaceLayer,true)+'<p class="lumi-caption">Дальний ряд ↑ · передний ряд ↓</p></section>'+
 (spaceFeedback?'<div class="lumi-message '+(spaceSolved?'lumi-feedback-good':'lumi-feedback-wrong')+'" role="status">'+esc(spaceFeedback)+'</div>':'')+hintMarkup+
 '<div class="lumi-menu">'+btn('space-check','Проверить модель')+btn('space-undo','Отменить шаг')+btn('space-restart','Начать заново')+btn('space-hint','Подсказка')+btn('space-read','Озвучить задание')+btn('space-next','Следующая задача →')+'</div>'));
}
var spaceCredited=false;
function spaceAction(act,val){
 var t=spaceTask(spaceLevel,spaceIndex),n=Number(val);
 if(act==='space-level'){if(Number.isInteger(n)&&n>=1&&n<=4){spaceLevel=n;resetSpace();spaceCredited=false}}
 else if(act==='space-turn'){if(n===30||n===-30)spaceYaw=(spaceYaw+n+360)%360}
 else if(act==='space-tilt'){if(n===20||n===-20)spacePitch=Math.max(-90,Math.min(90,spacePitch+n))}
 else if(act==='space-top'){spaceYaw=0;spacePitch=90}
 else if(act==='space-reset-view'){spaceYaw=0;spacePitch=32}
 else if(act==='space-layer'){if(Number.isInteger(n)&&n>=0&&n<=2)spaceLayer=n;spaceRevealed=false}
 else if(act==='space-cell'){
  if(!/^[0-2],[0-2]$/.test(val||''))return;
  var a=val.split(',').map(Number),point=[a[0],spaceLayer,a[1]],key=cubeKey(point);
  spaceHistory.push(spaceBuild.map(function(c){return c.slice()}));if(spaceHistory.length>100)spaceHistory.shift();
  if(spaceBuild.some(function(c){return cubeKey(c)===key}))spaceBuild=spaceBuild.filter(function(c){return cubeKey(c)!==key});else spaceBuild.push(point);
  spaceSolved=false;spaceFeedback='';
 }
 else if(act==='space-undo'){if(spaceHistory.length){spaceBuild=spaceHistory.pop();spaceSolved=false;spaceFeedback=''}}
 else if(act==='space-restart'){var credited=spaceCredited;loadSpaceTask();spaceCredited=credited}
 else if(act==='space-check'){
  if(spaceSolved)return;stat('spatial','actions');
  if(exactModel(spaceBuild,t.target)){spaceSolved=true;spaceFeedback='Верно! Конструкция совпадает с заданием.';if(!spaceCredited){stat('spatial','solved');spaceCredited=true}}
  else {var want=new Set(t.target.map(cubeKey)),have=new Set(spaceBuild.map(cubeKey)),missing=t.target.filter(function(c){return !have.has(cubeKey(c))}).length,extra=spaceBuild.filter(function(c){return !want.has(cubeKey(c))}).length;spaceFeedback='Модель пока отличается. Не хватает блоков: '+missing+'. Лишних блоков: '+extra+'. Проверь слои и расположение.'}
 }
 else if(act==='space-hint'){if(!spaceHint)stat('spatial','hints');spaceHint=true}
 else if(act==='space-reveal'){spaceRevealed=true}
 else if(act==='space-read'){speak(t.q+'. '+t.note);return}
 else if(act==='space-next'){spaceIndex=(spaceIndex+1)%8;loadSpaceTask();spaceCredited=false}
 render();
}
loadSpaceTask();
/* Logic: explicit facts and constraints, not guesses about other people's emotions. */
var LOGIC_BANK=[
 [
 ['На столе лежат ложка, чашка и тарелка. Из чего можно пить воду?',['Чашка','Ложка','Тарелка'],'У чашки есть ёмкость для питья.'],
 ['Книга лежит под тетрадью. Что нужно поднять, чтобы достать книгу?',['Тетрадь','Книгу первой','Карандаш'],'Тетрадь находится сверху.'],
 ['Нужно отнести мокрую одежду сушиться. Какой предмет поможет?',['Сушилка','Закрытая коробка','Книга'],'На сушилке одежда может высохнуть.'],
 ['На карточке круг и два квадрата. Какая фигура повторяется?',['Квадрат','Круг','Треугольник'],'Квадрат встречается дважды.']
 ],[
 ['В рюкзаке уже есть тетрадь и ручка. По списку ещё нужен учебник. Что добавить?',['Учебник','Ещё одну ручку','Ещё одну тетрадь'],'Учебник — единственный недостающий предмет.'],
 ['Автобус приходит раньше поезда. Что приходит позже?',['Поезд','Автобус','Оба одновременно'],'Позже означает после другого события.'],
 ['На полке стоят три коробки: красная слева, синяя справа. Где зелёная?',['Посередине','Слева','Справа'],'Два крайних места уже заняты.'],
 ['В одной корзине только фрукты, в другой только одежда. Куда положить грушу?',['В корзину с фруктами','В корзину с одеждой','Ни в одну'],'Груша относится к фруктам.']
 ],[
 ['Лена пришла раньше Олега. Олег раньше Иры. Кто пришёл последним?',['Ира','Олег','Лена'],'Порядок: Лена, Олег, Ира.'],
 ['В коробке только кубы и шары. Всего 7 фигур, из них 3 шара. Сколько кубов?',['4','3','5'],'7 − 3 = 4.'],
 ['Для игры нужны синий куб и два жёлтых. Есть синий куб и один жёлтый. Что добавить?',['Один жёлтый куб','Один синий куб','Два синих куба'],'Не хватает одного жёлтого куба.'],
 ['На маршруте А — Б — В — Г станция В закрыта. Есть прямой путь Б — Г. Как добраться из А в Г?',['А — Б — Г','А — В — Г','А — Б — В — Г'],'Путь через Б — Г обходит закрытую станцию.']
 ],[
 ['Три дела: забрать книгу, прочитать её, вернуть. Вернуть можно только после чтения. Какой план возможен?',['Забрать → прочитать → вернуть','Прочитать → вернуть → забрать','Вернуть → забрать → прочитать','Забрать → вернуть → прочитать'],'Сначала книга должна быть у тебя.'],
 ['У Миши 12 жетонов. Билет стоит 5, вода 4, блокнот 6. Что он может купить вместе, не превышая 12?',['Билет и блокнот','Билет, воду и блокнот','Два блокнота и воду','Два билета и воду'],'5 + 6 = 11, остальные суммы больше 12.'],
 ['В шкафу четыре полки. Книга выше коробки, коробка выше мяча, мяч выше обуви. Что на второй полке сверху?',['Коробка','Книга','Мяч','Обувь'],'Сверху вниз: книга, коробка, мяч, обувь.'],
 ['Даны правила: каждый круг синий; ни один синий предмет не лежит в ящике. Что точно верно?',['Ни одного круга в ящике','Все синие предметы — круги','В ящике нет предметов','Все предметы — синие'],'Круги синие, а синих предметов в ящике нет.']
 ]];
var LOGIC_EXTRA=[[["Для работы нужны два предмета: бумага и карандаш. На столе бумага, ластик и линейка. Чего не хватает?",["Карандаша","Бумаги","Ластика"],"Бумага уже есть, а карандаша нет."],["Синий куб больше красного, красный больше жёлтого. Какой самый маленький?",["Жёлтый","Красный","Синий"],"Сравни размеры: синий > красный > жёлтый."],["У тебя четыре детали. Две круглые, остальные квадратные. Сколько квадратных?",["Две","Три","Четыре"],"Четыре минус две — две."],["Для поездки нужен билет. Билет лежит в сумке. Сумка на стуле. Где искать билет?",["В сумке на стуле","Под стулом","В кармане куртки"],"Следуй цепочке: стул → сумка → билет."]],[["Робот берёт только круглые зелёные предметы. Какой он выберет?",["Зелёный круг","Зелёный квадрат","Синий круг"],"Нужны одновременно два признака: зелёный цвет и круглая форма."],["После звонка нужно закрыть тетрадь, а до звонка — закончить пример. Что выполняют первым?",["Закончить пример","Закрыть тетрадь","Дождаться звонка"],"Пример выполняется до звонка."],["Красная коробка тяжелее синей, но легче белой. Какая самая тяжёлая?",["Белая","Красная","Синяя"],"Белая > красная > синяя."],["Правило изменилось: раньше выбирали цвет, теперь выбирают форму. Образец — синий треугольник. Что выбрать?",["Жёлтый треугольник","Синий квадрат","Синий круг"],"Теперь важна форма, а не цвет."]],[["Есть 10 жетонов. Книга стоит 6, ручка 3, альбом 5. Как купить ровно два разных предмета и оставить хотя бы 1 жетон?",["Книгу и ручку","Книгу и альбом","Две книги"],"6 + 3 = 9, останется один жетон."],["Три станции: А, Б и В. Из А в Б идти 4 минуты, из Б в В — 3, напрямую из А в В — 9. Какой путь короче?",["А → Б → В","А → В","Оба одинаковы"],"Через Б: 4 + 3 = 7 минут вместо 9."],["В коробке ровно 9 деталей. Три красные, две синие, остальные зелёные. Сколько зелёных?",["4","5","6"],"9 − 3 − 2 = 4."],["Условие: ключ лежит не в красной коробке и не в коробке с кругом. Красная с квадратом, синяя с кругом, зелёная с треугольником. Где ключ?",["В зелёной","В красной","В синей"],"Исключи красную и синюю, останется зелёная."]],[["Аня, Боря и Вера выбрали разные занятия: рисование, пазл, чтение. Аня не рисует, Боря не читает, Вера выбрала пазл. Что выбрала Аня?",["Чтение","Рисование","Пазл","Недостаточно данных"],"Пазл у Веры. Аня не рисует, значит читает."],["В ряд нужно поставить четыре книги А, Б, В, Г. А левее Б, В сразу после Б, Г раньше А. Какой порядок подходит?",["Г А Б В","А Г Б В","Г Б А В","Г А В Б"],"Г раньше А, А раньше Б, В сразу за Б."],["Для модели нужно 2 длинных и 3 коротких детали. Есть 4 длинных и 5 коротких. Сколько полных моделей можно собрать?",["1","2","3","4"],"Для двух моделей потребовалось бы 6 коротких деталей, а их 5."],["Каждый ромб — зелёный. Некоторые зелёные фигуры круглые. Какой вывод обязательно верен?",["Все ромбы зелёные","Все зелёные фигуры — ромбы","Все круги зелёные","Зелёных фигур нет"],"Первое правило известно точно, остальные выводы из условий не следуют."]]];LOGIC_EXTRA.forEach(function(a,i){LOGIC_BANK[i]=LOGIC_BANK[i].concat(a)});
function logicTask(){var t=LOGIC_BANK[logicLevel-1][logicIndex];return {q:t[0],note:t[2],choices:rotateChoices(t[1],0,logicIndex+logicLevel)}}
function logic(){
 var t=logicTask(),opts=t.choices.map(function(o,i){return '<button type="button" class="lumi-tile lumi-logic-option'+(logicPick===i?(o.correct?' lumi-answer-correct':' lumi-answer-wrong'):'')+'" data-lumi="logic-answer" data-value="'+i+'" aria-pressed="'+(logicPick===i)+'"><span class="lumi-number">'+(i+1)+'</span><strong>'+esc(o.value)+'</strong></button>'}).join('');
 layout('Лаборатория логики','Решай задачи по фактам и условиям. Подсказки доступны, а скорость не оценивается.',panel('Выбери сложность',levelButtons('logic-level',logicLevel))+panel('Задача '+(logicIndex+1)+' / '+LOGIC_BANK[logicLevel-1].length,'<h2 class="lumi-logic-question">'+esc(t.q)+'</h2><div class="lumi-options">'+opts+'</div>'+
 (logicPick>=0?'<div role="status" class="lumi-message '+(t.choices[logicPick].correct?'lumi-feedback-good':'lumi-feedback-wrong')+'">'+(t.choices[logicPick].correct?'Верно! '+esc(t.note):'Проверь условия ещё раз. Можно выбрать другой ответ или открыть подсказку.')+'</div>':'')+(logicHint?'<p class="lumi-caption">'+esc(t.note)+'</p>':'')+'<div class="lumi-menu">'+btn('logic-hint','Подсказка')+btn('logic-read','Озвучить')+(logicSolved?btn('logic-next','Следующая задача →'):'<button type="button" class="lumi-btn" disabled>Следующая задача · сначала реши эту</button>')+'</div>'));
}
function logicAction(act,val){
 var t=logicTask(),n=Number(val);
 if(act==='logic-level'){if(Number.isInteger(n)&&n>=1&&n<=4){logicLevel=n;resetLogic()}}
 else if(act==='logic-answer'){if(!Number.isInteger(n)||n<0||n>=t.choices.length||logicSolved)return;logicPick=n;stat('logic','actions');if(t.choices[n].correct){logicSolved=true;stat('logic','solved')}}
 else if(act==='logic-next'){if(!logicSolved)return;logicIndex=(logicIndex+1)%LOGIC_BANK[logicLevel-1].length;logicPick=-1;logicHint=false;logicSolved=false}
 else if(act==='logic-hint'){logicHint=true;stat('logic','hints')}
 else if(act==='logic-read'){speak(t.q+'. '+t.choices.map(function(o){return o.value}).join('. '));return}
 render();
}


var routeLevel=1,routeIndex=0,routePath=[],routeMessage='',routeHint=false,routeSolved=false,routeCredited=false;
var ROUTES_GAME=[
 [ ['S..','. #.'.replace(/ /g,''),'..G'], ['S...','.##.','...G'], ['S..','##.','..G'] ],
 [ ['S...','.#K.','.#..','...G'], ['S#..','...K','.##.','...G'], ['S...','##..','K...','...G'] ],
 [ ['S....','.#.#.','K...K','.###.','....G'], ['S...K','###..','..K..','..##.','....G'], ['S..#.','.#...','K.#.K','...#.','....G'] ],
 [ ['S....K','.####.','...K..','.###..','K.....','..###G'], ['S..#..','.#.K..','...#K.','.#....','K.###.','.....G'], ['S...K.','##.#..','...#K.','.K....','.####.','.....G'] ]
];
function routeTask(){var rows=ROUTES_GAME[routeLevel-1][routeIndex],w=rows[0].length,h=rows.length,start=-1,goal=-1,keys=[];var cells=rows.join('').split('');cells.forEach(function(v,i){if(v==='S')start=i;if(v==='G')goal=i;if(v==='K')keys.push(i)});return {w:w,h:h,cells:cells,start:start,goal:goal,keys:keys}}
function adjacent(t,p){var x=p%t.w,y=Math.floor(p/t.w);return [[x,y-1],[x+1,y],[x,y+1],[x-1,y]].filter(function(v){return v[0]>=0&&v[0]<t.w&&v[1]>=0&&v[1]<t.h}).map(function(v){return v[1]*t.w+v[0]}).filter(function(i){return t.cells[i]!=='#'})}
function keyMask(t,path){return t.keys.reduce(function(m,k,i){return path.includes(k)?m|(1<<i):m},0)}
function routeSolution(t,start,mask){var queue=[[start,mask,[]]],seen=new Set([start+':'+mask]);for(var i=0;i<queue.length;i++){var a=queue[i];if(a[0]===t.goal&&a[1]===(1<<t.keys.length)-1)return a[2];adjacent(t,a[0]).forEach(function(n){var k=t.keys.indexOf(n),m=k<0?a[1]:a[1]|(1<<k),key=n+':'+m;if(!seen.has(key)){seen.add(key);queue.push([n,m,a[2].concat(n)])}})}return null}
function resetRoute(){routeIndex=0;routePath=[];routeMessage='';routeHint=false;routeSolved=false;routeCredited=false}
function routeGame(){
 var t=routeTask();if(!routePath.length)routePath=[t.start];var p=routePath[routePath.length-1],m=keyMask(t,routePath),remaining=t.keys.filter(function(k){return !routePath.includes(k)}).length,sol=routeSolution(t,p,m),best=routeSolution(t,t.start,0),hintCell=routeHint&&sol&&sol.length?sol[0]:-1;
 var cells=t.cells.map(function(v,i){var wall=v==='#',isNow=i===p,used=routePath.includes(i),label='Строка '+(Math.floor(i/t.w)+1)+', столбец '+(i%t.w+1)+(wall?', препятствие':isNow?', фишка здесь':v==='K'?(used?', ключ собран':', ключ'):v==='G'?', финиш':v==='S'?', старт':', свободная клетка');
 return '<button type="button" class="lumi-route-cell'+(wall?' wall':'')+(isNow?' current':'')+(used?' visited':'')+(hintCell===i?' suggested':'')+'" data-lumi="route-cell" data-value="'+i+'" aria-label="'+esc(label)+'"'+(wall?' disabled':'')+'>'+(isNow?'●':wall?'▧':v==='G'?'⚑':v==='K'?(used?'✓':'◆'):v==='S'?'S':used?'·':'')+'</button>'}).join('');
 layout('Маршруты и решения','Передвигай фишку на соседнюю клетку. Собери все ключи и доберись до финиша. Можно вернуться назад.',
 panel('Выбери сложность',levelButtons('route-level',routeLevel))+panel('Карта '+(routeIndex+1)+' / '+ROUTES_GAME[routeLevel-1].length,'<div class="lumi-route-info"><span>Шагов: '+(routePath.length-1)+'</span><span>Ключей осталось: '+remaining+'</span></div><div class="lumi-route-board" style="--cols:'+t.w+'">'+cells+'</div><p class="lumi-caption">● фишка · ◆ ключ · ⚑ финиш · ▧ стена. Перемещаться можно вверх, вниз, влево и вправо.</p>'+
 (routeMessage?'<div role="status" class="lumi-message '+(routeSolved?'lumi-feedback-good':'')+'">'+esc(routeMessage)+'</div>':'')+(routeHint&&sol&&sol.length?'<p role="status" class="lumi-caption">Подсказка: следующий шаг — строка '+(Math.floor(sol[0]/t.w)+1)+', столбец '+(sol[0]%t.w+1)+'.</p>':'')+
 '<div class="lumi-menu">'+btn('route-undo','Шаг назад')+btn('route-hint','Подсказка')+btn('route-restart','Начать заново')+btn('route-read','Озвучить правила')+btn('route-next','Другая карта →')+'</div>'));
}
function routeAction(act,val){
 var t=routeTask();if(!routePath.length)routePath=[t.start];var n=Number(val),p=routePath[routePath.length-1];
 if(act==='route-level'){if(Number.isInteger(n)&&n>=1&&n<=4){routeLevel=n;resetRoute()}}
 else if(act==='route-cell'){if(routeSolved)return;routeHint=false;if(!adjacent(t,p).includes(n)){routeMessage='Выбери соседнюю свободную клетку.';render();return}routePath.push(n);routeMessage='';if(n===t.goal){if(keyMask(t,routePath)===(1<<t.keys.length)-1){routeSolved=true;if(!routeCredited){stat('route','actions');stat('route','solved');routeCredited=true;}var best=routeSolution(t,t.start,0).length;routeMessage='Маршрут завершён! '+(routePath.length-1===best?'Ты нашёл кратчайший путь.':'Можно попробовать другой путь. Самый короткий занимает '+best+' шагов.')}else routeMessage='Финиш найден, но остались ключи. Можно продолжить движение.'}}
 else if(act==='route-undo'){if(routePath.length>1)routePath.pop();routeMessage='';routeHint=false;routeSolved=false}
 else if(act==='route-restart'){routePath=[];routeMessage='';routeHint=false;routeSolved=false}
 else if(act==='route-hint'){if(!routeSolved){routeHint=true;stat('route','hints')}}
 else if(act==='route-read'){speak('Передвигай фишку по соседним свободным клеткам. Собери все ключи и доберись до финиша.');return}
 else if(act==='route-next'){routeIndex=(routeIndex+1)%ROUTES_GAME[routeLevel-1].length;routeCredited=false;routePath=[];routeMessage='';routeHint=false;routeSolved=false}
 render();
}


/* Optional quiet companion room; no clocks, hunger, purchases or scoring. */
var PETS={cat:'Котёнок',fox:'Лисёнок',rabbit:'Кролик'},PET_SCENES={forest:'Лес',room:'Тёплый свет',moon:'Лунный свет'},PET_POSES={rest:'Отдыхает',sit:'Сидит рядом',play:'Играет с мячиком'};
function petKey(){return Object.prototype.hasOwnProperty.call(PETS,settings.pet)?settings.pet:'none'}
function petPortrait(kind,pose,scene){
 var pet=Object.prototype.hasOwnProperty.call(PETS,kind)?kind:'fox';
 var mode=Object.prototype.hasOwnProperty.call(PET_SCENES,scene)?scene:'forest';
 var state=Object.prototype.hasOwnProperty.call(PET_POSES,pose)?pose:'rest';
 return '<div class="lumi-pet-portrait pet-scene-'+mode+' pet-pose-'+state+'"><img class="lumi-pet-photo" src="./pet-'+pet+'.webp" width="180" height="180" alt="'+esc(PETS[pet])+'" decoding="async" draggable="false">'+(state==='play'?'<span class="lumi-pet-ball" aria-hidden="true"></span>':'')+'</div>';
}
function petHome(){
 if(settings.focus)return '';
 var p=petKey(),scene=PET_SCENES[settings.petScene]?settings.petScene:'forest',pose=PET_POSES[settings.petPose]?settings.petPose:'rest';
 var name=p==='none'?'Лисёнок':PETS[p];
 return '<section class="lumi-pet-home lumi-winter-pet"><h2>Твой питомец</h2><div class="lumi-pet-picture">'+petPortrait(p==='none'?'fox':p,pose,scene)+'</div><div class="lumi-pet-detail"><h3>'+esc(name)+'</h3><p>'+(p==='none'?'Выбери своего компаньона.':'Рядом с тобой в твоём темпе.')+'</p><p class="lumi-pet-status">'+(p==='none'?'Можно просто отдохнуть':PET_POSES[pose])+'</p>'+btn('petroom',p==='none'?'Выбрать питомца':'Зайти к питомцу')+'</div></section>';
}
function petRoom(){
 var p=petKey(),scene=PET_SCENES[settings.petScene]?settings.petScene:'forest',pose=PET_POSES[settings.petPose]?settings.petPose:'rest';
 var choices=Object.keys(PETS).map(function(k){return '<button type="button" class="lumi-tile lumi-pet-choice" data-lumi="pet-select" data-value="'+k+'" aria-pressed="'+(p===k)+'">'+petPortrait(k,'sit','forest')+'<strong>'+PETS[k]+'</strong></button>'}).join('');
 layout('Тихий уголок','Здесь можно отдохнуть. У питомца нет таймеров, потребностей, штрафов или обязательных заданий.',
 panel('Выбери компаньона','<div class="lumi-pet-choices">'+choices+'</div><div class="lumi-menu">'+btn('pet-select','Без питомца','none')+'</div>')+
 (p==='none'?'':panel('Твой питомец','<div class="lumi-pet-big">'+petPortrait(p,pose,scene)+'</div><p role="status">'+PETS[p]+' · '+PET_POSES[pose]+'</p><div class="lumi-menu">'+btn('pet-pose','Посидеть рядом','sit')+btn('pet-pose','Поиграть с мячиком','play')+btn('pet-pose','Отдохнуть','rest')+'</div><h3>Освещение портрета</h3>'+optionGroup('petScene',Object.keys(PET_SCENES).map(function(k){return [k,PET_SCENES[k]]}))))+
 '<p class="lumi-caption">Выбор сохраняется только на этом устройстве. Питомец не влияет на результаты игр.</p>');
}
function petAction(act,val){
 if(act==='pet-select'&&(val==='none'||Object.prototype.hasOwnProperty.call(PETS,val))){settings.pet=val;settings.petPose='rest'}
 else if(act==='pet-pose'&&Object.prototype.hasOwnProperty.call(PET_POSES,val)){settings.petPose=val}
 else if(act==='pet-scene'&&Object.prototype.hasOwnProperty.call(PET_SCENES,val)){settings.petScene=val}
 else return;
 save();render();
}


/* Individual skills catalog. Educational, not diagnostic. No speech or eye contact requirement. */
var SKILL_DOMAINS=[
 ['communicate','Общение и понимание речи','Выбор символов и сообщений. Можно отвечать без голоса.','board'],
 ['learn','Наглядное обучение','Сопоставление предметов, категорий и признаков.','patterns'],
 ['memory','Внимание и рабочая память','Запоминай порядок символов в собственном темпе.','spatial'],
 ['daily','Самостоятельность и планирование','Собирай последовательности бытовых действий.','practice'],
 ['flex','Гибкость мышления','Меняй правила сортировки и ищи подходящие решения.','logic'],
 ['social','Общение и личные границы','Просьбы, согласие, отказ и уточнение непонятного.','situations'],
 ['sensory','Сенсорный комфорт','Выбирай способы сделать обстановку удобнее.','comfort']
];
var SKILL_BANK={
 communicate:[
 ['Ты хочешь пить. Какое сообщение передаёт это?',['💧 Вода','📚 Книга','🧥 Куртка'],0,'Можно показать карточку воды, произнести слово или воспользоваться своим способом общения.'],
 ['Задание непонятно. Как попросить объяснить?',['✅ Готово','❔ Объясни, пожалуйста','🎵 Музыка'],1,'Просьба об объяснении помогает получить информацию.'],
 ['Ты хочешь прекратить игру. Как это показать?',['⏸ Перерыв','➕ Ещё','▶ Продолжить'],0,'Перерыв можно попросить в любое время.'],
 ['Ты хочешь выбрать книгу, а не мяч. Как сообщить?',['⚽ Мяч','📕 Книга','👟 Обувь'],1,'Выбери символ нужного предмета.'],
 ['Тебе нужна помощь открыть коробку. Как сказать?',['Закрой окно','Помоги открыть коробку','Я уже закончил'],1,'Можно уточнить, какое действие нужно выполнить.'],
 ['Ты не расслышал инструкцию. Что поможет сообщить об этом?',['Повтори, пожалуйста','Мне нужна другая книга','До свидания'],0,'Просить повторить — нормальный способ уточнить информацию.'],
 ['Взрослый предлагает занятие, которое ты не хочешь. Как отказаться?',['Да, хочу','Нет, спасибо','Ещё раз'],1,'Отказ — допустимый ответ.'],
 ['Ты хочешь сначала отдохнуть, а потом продолжить. Выбери сообщение.',['Сначала перерыв, потом игра','Сразу продолжим','Закончил навсегда'],0,'Так можно сообщить план из двух действий.']
 ],
 learn:[
 ['Найди такой же символ: 🍎',['🍐','🍎','🍌'],1,'Сравни изображение с образцом.'],
 ['Найди такой же символ: 🚲',['🚲','🚗','🚌'],0,'Нужен велосипед, как в образце.'],
 ['Выбери предмет для рисования.',['🧦 Носок','✏ Карандаш','🥄 Ложка'],1,'Карандашом можно рисовать.'],
 ['Что относится к одежде?',['🍎 Яблоко','🧥 Куртка','🚂 Поезд'],1,'Куртка — одежда.'],
 ['Выбери предмет, который одновременно круглый и используется в игре.',['⚽ Мяч','📕 Книга','🥄 Ложка'],0,'Мяч соответствует обоим признакам.'],
 ['Что не относится к транспорту?',['Автобус','Поезд','Тарелка'],2,'Тарелка не используется для перевозки людей или грузов.'],
 ['Найди пару по назначению: замок — ?',['Ключ','Карандаш','Чашка'],0,'Подходящий ключ может открыть замок.'],
 ['В коробке только принадлежности для письма. Что можно туда положить?',['Ручку','Шарф','Яблоко'],0,'Ручка относится к принадлежностям для письма.']
 ],
 social:[
 ['Друг прямо сказал: «Не хочу обниматься». Как уважить его ответ?',['Не обнимать','Обнять всё равно','Уговаривать, пока согласится'],0,'Отказ нужно уважать.'],
 ['Ты хочешь взять чужую игрушку. Что сделать сначала?',['Взять без спроса','Спросить разрешение','Спрятать игрушку'],1,'Вещь принадлежит другому человеку.'],
 ['Человек сказал непонятную фразу. Как узнать, что он имел в виду?',['Попросить объяснить','Решить за него','Обязательно согласиться'],0,'Не нужно угадывать чужие мысли.'],
 ['Тебя просят смотреть в глаза, но это неприятно. Что можно сообщить?',['Мне удобнее слушать без зрительного контакта','Я должен терпеть','Мне нельзя слушать'],0,'Слушать можно и без зрительного контакта.'],
 ['Друг хочет поиграть, а ты хочешь побыть один. Как выразить своё желание?',['Согласиться против желания','Сказать, что сейчас нужен отдых','Забрать его вещи'],1,'У тебя есть право на личное время.'],
 ['Собеседник не ответил сразу. Что известно точно?',['Он злится','Он не ответил пока','Он больше не хочет общаться'],1,'По одному молчанию нельзя точно узнать чувства.'],
 ['Два ребёнка хотят разные игры. Как договориться без принуждения?',['Обсудить варианты или играть отдельно','Заставить другого согласиться','Отобрать игру'],0,'Можно искать общий вариант, но соглашаться необязательно.'],
 ['Ты попросил не трогать твои вещи, а человек продолжает. Что поможет защитить границы?',['Повторить просьбу и обратиться за помощью','Молчать, даже если неприятно','Отдать все вещи'],0,'Обращаться за помощью допустимо.']
 ],
 sensory:[
 ['Звук слишком громкий. Какой способ может уменьшить шум?',['Сделать звук громче','Уменьшить громкость или использовать наушники','Добавить ещё звук'],1,'Это пример поддержки; выбирай только удобные тебе способы.'],
 ['Экран неприятно яркий. Что может помочь?',['Увеличить яркость','Включить мигание','Уменьшить яркость'],2,'Яркость можно настроить под себя.'],
 ['Движущиеся картинки отвлекают. Что можно изменить?',['Отключить анимацию','Ускорить анимацию','Добавить вспышки'],0,'Режим фокуса убирает лишние эффекты.'],
 ['Ты устал от задания. Как сделать паузу?',['Обязательно закончить','Нажать «Перерыв»','Ускориться'],1,'Остановиться можно без штрафа.'],
 ['В комнате шумно и хочется тишины. Что можно попросить?',['Побыть в более тихом месте','Включить дополнительные звуки','Не менять ничего обязательно'],0,'Можно попросить изменить обстановку.'],
 ['Ткань неприятна на ощупь. Как сообщить о потребности?',['Попросить другую удобную одежду','Скрывать дискомфорт','Обязательно носить эту ткань'],0,'Сенсорный комфорт важен.'],
 ['Тебе сложно читать длинную инструкцию. Как облегчить задачу?',['Добавить ещё длинный текст','Разделить инструкцию на шаги','Убрать все инструкции'],1,'Короткие шаги могут уменьшить нагрузку.'],
 ['Другу нравится свет, который тебе неприятен. Как найти решение?',['Обсудить освещение и выбрать удобное место','Обязательно терпеть','Решить, что друг неправ'],0,'Потребности могут различаться; можно искать подходящее решение.']
 ]
};
var DAILY_BANK=[
 ['Собери рюкзак',['Посмотреть список','Положить нужные вещи','Закрыть рюкзак']],
 ['Отправь письмо',['Написать сообщение','Проверить адрес','Отправить']],
 ['Подготовь рисунок',['Взять бумагу','Нарисовать рисунок','Убрать материалы']],
 ['Собери пазл',['Разложить детали','Соединить подходящие детали','Проверить картинку']],
 ['Возьми книгу в библиотеке',['Найти книгу','Оформить выдачу','Прочитать книгу','Вернуть книгу']],
 ['Подготовься к поездке',['Узнать время отправления','Собрать нужные вещи','Прийти на остановку','Сесть в нужный транспорт']],
 ['Выполни проект',['Прочитать условие','Выбрать материалы','Собрать модель','Проверить результат','Убрать рабочее место']],
 ['Сохрани документ',['Открыть редактор','Написать текст','Выбрать имя файла','Сохранить','Проверить сохранённый файл']]
];
var MEMORY_BANK=[['🌲','⭐'],['🍎','🔷'],['🐈','🌙','🌲'],['🔵','⭐','🔶'],['🌲','🔶','🌙','🐈'],['⭐','🍎','🔵','🌲'],['🔶','🌲','⭐','🐈','🌙'],['🍎','🔵','🌲','🔶','⭐']];
var FLEX_ITEMS=[['🔴','круг','красный'],['🔵','круг','синий'],['🟥','квадрат','красный'],['🟦','квадрат','синий'],['🔺','треугольник','красный'],['🔹','ромб','синий']];
var skillDomain='communicate',skillIndex=0,skillSelection=[],skillPhase='study',skillSolved=false,skillFeedback='',skillHint=false,skillLevel=1,skillWrong=-1,skillCredited=false;
function skillReset(){skillSelection=[];skillPhase='study';skillSolved=false;skillFeedback='';skillHint=false;skillWrong=-1;skillCredited=false}
function skillTitle(){return SKILL_DOMAINS.find(function(d){return d[0]===skillDomain})[1]}
function skillOptions(title,desc,act){return '<button type="button" class="lumi-tile lumi-catalog-tile" data-lumi="skill-open" data-value="'+act+'"><strong>'+esc(title)+'</strong><small>'+esc(desc)+'</small><span class="lumi-tile-link">Начать →</span></button>'}
function autismHub(){
 var cards=SKILL_DOMAINS.map(function(d){return skillOptions(d[1],d[2],d[0])}).join('');
 var profiles=[
 ['6A02.0 · без нарушения интеллектуального развития, функциональный язык сохранён или нарушен незначительно','Планирование, гибкость, границы и комфорт.',['daily','flex','social','sensory']],
 ['6A02.1 · с нарушением интеллектуального развития, функциональный язык сохранён или нарушен незначительно','Наглядные задания, короткие шаги и общение.',['learn','daily','communicate']],
 ['6A02.2 · без нарушения интеллектуального развития, с нарушением функционального языка','Карточки общения плюс сложные познавательные задания по выбору.',['communicate','memory','flex']],
 ['6A02.3 · с нарушением интеллектуального развития и функционального языка','Наглядные задания, коммуникация и бытовые последовательности.',['communicate','learn','daily']],
 ['6A02.5 · с нарушением интеллектуального развития, функциональный язык почти или полностью отсутствует','Доступное общение, выбор предметов и комфорт. Не требуется произносить слова.',['communicate','learn','sensory']],
 ['6A02.Y / 6A02.Z · другие уточнённые / неуточнённые варианты','Выбирай направления по реальным потребностям, без привязки к коду.',['communicate','learn','memory','daily','flex','social','sensory']]
 ];
 layout('Направления РАС','Выбирай навыки, которые хочется развивать. Все направления доступны каждому.',panel('Игры по направлениям','<div class="lumi-grid">'+cards+'</div>')+panel('Общение всегда доступно','<p>Карточки для выражения реальных потребностей не являются тестом. Можно отказаться, попросить помощь или перерыв.</p><div class="lumi-menu">'+btn('board','Карточки общения')+btn('comfort','Мой комфорт')+'</div>')+
 '<details class="lumi-panel"><summary>Для взрослых · классификация МКБ-11 и подбор занятий</summary><p>Это справочник, а не диагностика. Код не определяет способности ребёнка. Предложенные занятия — только варианты, не назначения. Не нужно выбирать или сохранять диагноз.</p>'+profiles.map(function(p){return '<section class="lumi-skill-profile"><h3>'+esc(p[0])+'</h3><p>'+esc(p[1])+'</p><div class="lumi-menu">'+p[2].map(function(k){return btn('skill-open',SKILL_DOMAINS.find(function(d){return d[0]===k})[1],k)}).join('')+'</div></section>'}).join('')+'<p>МКБ-11 также учитывает утрату ранее освоенных навыков; при такой утрате нужна профессиональная оценка. Источники: <a href="https://www.who.int/news-room/fact-sheets/detail/Autism-spectrum-disorders" target="_blank" rel="noopener noreferrer">ВОЗ</a>, <a href="https://www.nice.org.uk/guidance/cg170/chapter/recommendations" target="_blank" rel="noopener noreferrer">NICE</a>, <a href="https://icd.who.int/browse/2026-01/mms/en" target="_blank" rel="noopener noreferrer">МКБ-11</a>.</p></details>');
}
function skillTask(){var i=skillIndex+(skillLevel-1)*4;if(skillDomain==='daily')return DAILY_BANK[i];if(skillDomain==='memory')return MEMORY_BANK[i];if(skillDomain==='flex'){var j=i%FLEX_ITEMS.length,rule=i%2?'цвет':'форма',target=FLEX_ITEMS[j],key=rule==='цвет'?2:1,choices=FLEX_ITEMS.filter(function(_,n){return n!==j}),good=choices.findIndex(function(x){return x[key]===target[key]});if(good<0){rule='цвет';key=2;good=choices.findIndex(function(x){return x[key]===target[key]})}var opts=[choices[good]].concat(choices.filter(function(x){return x[key]!==target[key]}).slice(0,2));return ['Образец: '+target[0]+' '+target[2]+' '+target[1]+'. Найди другой символ с таким же признаком: '+rule+'.',opts.map(function(x){return x.join(' ')}),0,'Сравни только '+rule+', остальные признаки могут отличаться.']}return SKILL_BANK[skillDomain][i]}
function skillChoice(label,i,used){return '<button type="button" class="lumi-tile lumi-skill-option'+(skillWrong===i?' lumi-answer-wrong':'')+'" data-lumi="skill-pick" data-value="'+i+'"'+(used?' disabled':'')+'><strong>'+esc(label)+'</strong></button>'}
function skillGame(){
 var t=skillTask(),inner='',question='',opts=[];
 if(skillDomain==='daily'){
  question=t[0]+'. Расставь шаги в правильном порядке.';var order=t[1].map(function(_,i){return i}).reverse();if(skillIndex%2)order.push(order.shift());
  inner='<div class="lumi-skill-sequence">'+(skillSelection.length?skillSelection.map(function(i,n){return '<div>'+(n+1)+'. '+esc(t[1][i])+'</div>'}).join(''):'<p>Выбранные шаги появятся здесь.</p>')+'</div><div class="lumi-options">'+order.map(function(i){return skillChoice(t[1][i],i,skillSelection.includes(i)||skillSolved)}).join('')+'</div><div class="lumi-menu">'+btn('skill-undo','Отменить шаг')+btn('skill-check','Проверить порядок')+'</div>';
 }else if(skillDomain==='memory'){
  question='Запомни порядок символов. Нажми «Готов», когда будешь готов.';
  var pool=['🌲','⭐','🍎','🔷','🚲','🔵','🔶','🐈','🌙'];
  inner=skillPhase==='study'?'<div class="lumi-skill-symbols">'+t.map(function(x){return '<span>'+x+'</span>'}).join('')+'</div>'+btn('skill-ready','Готов'):'<div class="lumi-skill-symbols">'+skillSelection.map(function(i){return '<span>'+pool[i]+'</span>'}).join('')+'</div><div class="lumi-skill-memory">'+pool.map(function(x,i){return skillChoice(x,i,skillSolved)}).join('')+'</div><div class="lumi-menu">'+btn('skill-undo','Отменить шаг')+btn('skill-study','Посмотреть образец снова')+btn('skill-check','Проверить')+'</div>';
 }else{
  question=t[0];opts=rotateChoices(t[1],t[2],skillIndex+skillLevel);inner='<div class="lumi-options">'+opts.map(function(o,i){return skillChoice(o.value,i,skillSolved)}).join('')+'</div>';
 }
 var tip=skillDomain==='daily'?'Подумай, какой шаг необходим перед следующим.':skillDomain==='memory'?'Можно посмотреть образец снова, сколько потребуется.':t[3];
 layout(skillTitle(),'Уровень и темп выбираешь ты. Можно вернуться в каталог или сделать перерыв.',panel('Сложность','<div class="lumi-menu">'+[1,2].map(function(n){return '<button class="lumi-btn" data-lumi="skill-level" data-value="'+n+'" aria-pressed="'+(skillLevel===n)+'">'+(n===1?'Старт':'Развитие')+'</button>'}).join('')+'</div>')+panel('Задание '+(skillIndex+1)+' / 4','<h2>'+esc(question)+'</h2>'+inner+(skillFeedback?'<div role="status" class="lumi-message '+(skillSolved?'lumi-feedback-good':'lumi-feedback-wrong')+'">'+esc(skillFeedback)+'</div>':'')+(skillHint?'<p class="lumi-caption">'+esc(tip)+'</p>':'')+'<div class="lumi-menu">'+btn('skill-hint','Подсказка')+btn('skill-read','Озвучить')+(skillSolved?btn('skill-next','Следующее задание →'):'<button class="lumi-btn" disabled>Сначала реши задание</button>')+btn('autism','Все направления')+btn('board','Перерыв / помощь')+'</div>'));
}
function skillWin(note){skillSolved=true;skillFeedback='Верно! '+note;if(!skillCredited){stat('skill-'+skillDomain,'solved');skillCredited=true}}
function skillAction(act,val){
 if(act==='skill-open'){if(!SKILL_DOMAINS.some(function(d){return d[0]===val}))return;skillDomain=val;skillIndex=0;skillLevel=1;skillReset();open('skillgame');return}
 if(view!=='skillgame')return;
 var t=skillTask(),n=Number(val),name='skill-'+skillDomain;
 if(act==='skill-level'){if(n!==1&&n!==2)return;skillLevel=n;skillIndex=0;skillReset()}
 else if(act==='skill-next'){if(!skillSolved)return;skillIndex=(skillIndex+1)%4;skillReset()}
 else if(act==='skill-hint'){if(!skillHint)stat(name,'hints');skillHint=true}
 else if(act==='skill-read'){speak(skillDomain==='daily'?t[0]:skillDomain==='memory'?'Запомни порядок символов.':t[0]);return}
 else if(act==='skill-ready'){if(skillDomain==='memory'&&!skillSolved){skillPhase='recall';skillSelection=[];skillFeedback=''}}
 else if(act==='skill-study'){if(skillDomain==='memory'&&!skillSolved){skillPhase='study';skillSelection=[];skillFeedback=''}}
 else if(act==='skill-undo'){if(!skillSolved){skillSelection.pop();skillFeedback=''}}
 else if(act==='skill-pick'&&!skillSolved&&Number.isInteger(n)&&n>=0){
  if(skillDomain==='daily'){if(n<t[1].length&&!skillSelection.includes(n)){skillSelection.push(n);skillFeedback=''}}
  else if(skillDomain==='memory'){if(skillPhase==='recall'&&n<9&&skillSelection.length<t.length){skillSelection.push(n);skillFeedback=''}}
  else{var o=rotateChoices(t[1],t[2],skillIndex+skillLevel);if(n>=o.length)return;stat(name,'actions');if(o[n].correct){skillWrong=-1;skillWin(t[3])}else{skillWrong=n;skillFeedback='Этот вариант не подходит к условию. Попробуй ещё или воспользуйся подсказкой.'}}
 }
 else if(act==='skill-check'&&!skillSolved){if(skillDomain==='daily'){stat(name,'actions');if(skillSelection.length===t[1].length&&skillSelection.every(function(x,i){return x===i}))skillWin('Последовательность собрана.');else skillFeedback='Порядок пока отличается. Можно отменить шаги и попробовать снова.'}else if(skillDomain==='memory'&&skillPhase==='recall'){stat(name,'actions');var pool=['🌲','⭐','🍎','🔷','🚲','🔵','🔶','🐈','🌙'];if(skillSelection.length===t.length&&skillSelection.every(function(x,i){return pool[x]===t[i]}))skillWin('Порядок символов совпал.');else skillFeedback='Порядок пока отличается. Можно посмотреть образец снова.'}}
 render();
}

function render(){if(view==='autism')autismHub();else if(view==='skillgame')skillGame();else if(view==='petroom')petRoom();else if(view==='route')routeGame();else if(view==='spatial')spatial();else if(view==='logic')logic();else if(view==='practice')practice();else if(view==='board')board();else if(view==='schedule')schedule();else if(view==='situations')situations();else if(view==='patterns')patterns();else if(view==='comfort')comfort();else if(view==='profile')profile();else if(view==='parent')parent();else hub()}
document.addEventListener('click',function(e){
 if(e.target.closest('[data-act]')){main.classList.remove('lumi-active');lastRenderedView=null;}
 var b=e.target.closest('[data-lumi]');if(!b)return;
 e.preventDefault();e.stopPropagation();
 var act=b.getAttribute('data-lumi'),val=b.getAttribute('data-value');
 if(['hub','board','schedule','situations','patterns','practice','spatial','logic','route','petroom','comfort','profile','parent','autism'].includes(act)){open(act);return}
 if(act.indexOf('skill-')===0){skillAction(act,val);return}
 if(act.indexOf('pet-')===0){petAction(act,val);return}
 if(act.indexOf('route-')===0){routeAction(act,val);return}
 if(act.indexOf('space-')===0){spaceAction(act,val);return}
 if(act.indexOf('logic-')===0){logicAction(act,val);return}
 if(act==='practice-pick'){var i=Number(val);if(!practiceSolved&&Number.isInteger(i)&&i>=0&&i<practiceTask()[1].length&&!practicePicks.includes(i)){practicePicks.push(i);practiceFeedback='';practiceHint=false;render()}return}
 if(act==='practice-undo'){practicePicks.pop();practiceSolved=false;practiceFeedback='';practiceHint=false;render();return}
 if(act==='practice-check'){var t=practiceTask();if(practiceSolved)return;if(practicePicks.length!==t[1].length){practiceFeedback='Выбери все шаги, затем проверь.';}else{stat('practice','actions');if(practicePicks.every(function(i,j){return i===j})){practiceSolved=true;stat('practice','solved');practiceFeedback='Получилось! '+t[2]}else{practiceFeedback='В этом примере порядок другой. '+t[2]+' Можно убрать шаги и попробовать ещё раз.';practiceHint=false;}}render();return}
 if(act==='practice-hint'){practiceHint=true;stat('practice','hints');render();return}
 if(act==='practice-read'){speak(practiceTask()[0]+'. Варианты: '+practiceOrder(practiceTask()[1].length).map(function(i){return practiceTask()[1][i]}).join('. '));return}
 if(act==='practice-next'){practiceIndex++;practicePicks=[];practiceSolved=false;practiceFeedback='';practiceHint=false;render();return}
 if(act==='board-core'||act==='board-more'){boardPage=act==='board-core'?'core':'more';render();return}
 if(act==='say'){selected=val;stat('board','actions');render();return}
 if(act==='clear-say'){selected='';render();return}
 if(act==='speak'){if(selected)speak(selected);return}

 if(act==='routine'){if(allRoutines()[val]){routine=val;done=[];render()}return}
 if(act==='step-add'){
  var field=typeof document.querySelector==='function'?document.querySelector('#lumi-new-step'):null;
  var value=field&&typeof field.value==='string'?field.value.trim().slice(0,65):'';
  var steps=currentSteps();
  if(value&&steps.length<12){
   var iconField=typeof document.querySelector==='function'?document.querySelector('#lumi-new-icon'):null;
   var picked=iconField&&typeof iconField.value==='string'?iconField.value:'▣';
   var allowed=['▣','☀','💧','👕','🧩','🎒','🍞','🚌','⏸','📚','🌳'];
   var customIcons=Array.isArray(settings.customIcons)?settings.customIcons.slice(0,12):[];
   customIcons.push(allowed.includes(picked)?picked:'▣');
   steps.push(value);settings.customSteps=steps;settings.customIcons=customIcons;save();render();
   var input=typeof document.querySelector==='function'?document.querySelector('#lumi-new-step'):null;
   if(input&&typeof input.focus==='function')input.focus({preventScroll:true});
  }
  return;
 }
 if(act==='step-remove'){
  var removed=Number(val),custom=currentSteps();
  if(routine==='mine'&&Number.isInteger(removed)&&removed>=0&&removed<custom.length){
   custom.splice(removed,1);settings.customSteps=custom;var ci=Array.isArray(settings.customIcons)?settings.customIcons:[];ci.splice(removed,1);settings.customIcons=ci;done=[];save();render();
  }
  return;
 }
 if(act==='step'){var n=Number(val);if(!Number.isInteger(n)||n<0||n>=allRoutines()[routine].steps.length)return;if(done.includes(n))done=done.filter(function(x){return x!==n});else{done.push(n);stat('schedule','actions')}render();return}
 if(act==='step-reset'){done=[];render();return}
 if(act==='read-step'){var r=allRoutines()[routine];var next=r.steps.find(function(x,i){return !done.includes(i)});if(next)speak(next[1]);return}
 if(act==='step-back'){done.pop();render();return}
 if(act==='read-case'){speak(CASES[caseIndex].q);return}
 if(act==='read-options'){var opts=CASES[caseIndex].a.slice();for(var r=0;r<caseIndex%3;r++)opts.push(opts.shift());speak(opts.map(function(x,i){return 'Вариант '+(i+1)+': '+x}).join('. '));return}
 if(act==='case-answer'){casePick=Number(val);stat('situations','actions');render();return}
 if(act==='case-next'||act==='case-prev'){caseIndex=(caseIndex+(act==='case-next'?1:CASES.length-1))%CASES.length;casePick=-1;render();return}
 if(act==='pattern-answer'){
  var q=question(),answerIndex=Number(val);
  if(!Number.isInteger(answerIndex)||answerIndex<0||answerIndex>=q.options.length)return;
  var good=q.options[answerIndex]===q.target;lastAnswer=answerIndex;stat('patterns','actions');
  if(good){if(!patternSolved){stat('patterns','solved');goodStreak++;patternSolved=true;}missStreak=0;result='Верно! Отлично заметил закономерность.'}
  else{missStreak++;goodStreak=0;result='Этот вариант не совпал с узором.'}
  render();return
}
 if(act==='hint'){hint=true;stat('patterns','hints');render();return}
 if(act==='pattern-next'){patternIndex++;patternSolved=false;result='';hint=false;lastAnswer=-1;render();return}
 if(act==='kit'){settings.kit=settings.kit.includes(val)?settings.kit.filter(function(x){return x!==val}):settings.kit.concat(val);save();render();return}
 if(act==='density'){settings.density=Math.max(2,Math.min(4,Number(val)||3));save();render();return}
 if(act==='challenge'){settings.challenge=Math.max(1,Math.min(4,Number(val)||1));resetSpace();resetLogic();resetRoute();patternIndex=0;patternSolved=false;practiceIndex=0;practicePicks=[];practiceFeedback='';practiceHint=false;practiceSolved=false;result='';lastAnswer=-1;save();render();return}
 if(act==='focus-mode'){settings.focus=!settings.focus;save();render();return}
 if(act==='petScene'){petAction('pet-scene',val);return}
 if(act==='winter-mode'){settings.winter=settings.winter===false;save();render();return}
 if(act==='skin'){if(['dark','light'].includes(val)){settings.skin=val;save();render()}return}
 if(act==='speechRate'){if(['slow','normal','clear'].includes(val)){settings.speechRate=val;save();render()}return}
 if(act==='test-speech'){speak('Привет! Выбирай игру и занимайся в своём темпе.');return}
 if(act==='stop-speech'){if(window.speechSynthesis)window.speechSynthesis.cancel();return}
 if(act==='guided'||act==='symbols'){settings[act]=val==='true';save();render();return}
 if(act==='interest'){if(THEME[val])settings.interest=val;save();render();return}
 if(act==='calm'||act==='large'||act==='contrast'){settings[act]=!settings[act];save();render();return}
 if(act==='reset-request'){confirmReset=true;render();return}
 if(act==='reset-cancel'){confirmReset=false;render();return}
 if(act==='reset-all'){resetSpace();resetLogic();resetRoute();practiceIndex=0;practicePicks=[];practiceSolved=false;practiceFeedback='';practiceHint=false;patternSolved=false;try{localStorage.removeItem(KEY)}catch(e){}settings=load();done=[];open('hub')}
},true);
document.addEventListener('keydown',function(e){
 if(e.key==='Enter'&&e.target&&e.target.id==='lumi-new-step'){
  e.preventDefault();
  var add=typeof document.querySelector==='function'?document.querySelector('[data-lumi="step-add"]'):null;
  if(add&&typeof add.click==='function')add.click();
 }
});
window.LumiSupport={open:function(){open('hub')}};
open('hub');
})();