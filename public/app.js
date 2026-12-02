'use strict';
const $=id=>document.getElementById(id);
let contacts=Object.create(null),current=null;try{
 const saved=JSON.parse(localStorage.getItem('nevarr-contacts-v2')||localStorage.getItem('nevarr-contacts-v1')||'{}');
 Object.entries(saved).forEach(([k,v])=>{if(typeof v==='string'&&Nevarr.tgLink(v,''))contacts[k]={username:v,phone:''};else if(v&&typeof v==='object'){const username=Nevarr.tgLink(v.username,'')?v.username:'';const phone=Nevarr.phoneNumber(v.phone)||'';if(username||phone)contacts[k]={username,phone}}});
}catch{}
function save(){try{localStorage.setItem('nevarr-contacts-v2',JSON.stringify(contacts))}catch{$('voiceStatus').textContent='Хранилище недоступно; контакты сохранены только до закрытия страницы.'}}
function button(text,fn){const b=document.createElement('button');b.type='button';b.textContent=text;b.addEventListener('click',fn);return b}
function note(box,text){const p=document.createElement('p');p.className='note';p.textContent=text;box.append(p)}
function editContact(alias){$('contactDetails').open=true;$('alias').value=alias||'';const c=contacts[alias]||{};$('username').value=c.username||'';$('phone').value=c.phone||'';$('contactDetails').scrollIntoView({block:'center'});$('username').focus()}
function displayContacts(){$('contacts').replaceChildren();Object.entries(contacts).forEach(([k,v])=>{const row=document.createElement('div');row.className='contact';const label=document.createElement('span');label.textContent=k+' — '+[v.username?'@'+v.username:'',v.phone].filter(Boolean).join(' · ');row.append(label,button('Изменить',()=>editContact(k)),button('Удалить',()=>{delete contacts[k];save();displayContacts();if(current)show(current)}));$('contacts').append(row)})}
$('contactForm').addEventListener('submit',e=>{e.preventDefault();const k=Nevarr.recipient($('alias').value),v=$('username').value.trim().replace(/^@/,''),raw=$('phone').value.trim(),phone=Nevarr.phoneNumber(raw)||'';if(!k||(!v&&!phone)||(v&&!Nevarr.tgLink(v,''))||(raw&&!phone)){$('contactError').textContent='Укажи имя и корректный username Telegram или телефон (5–15 цифр, можно +).';return}contacts[k]={username:v,phone};save();displayContacts();$('contactForm').reset();$('contactError').textContent='Сохранено только на этом устройстве.';if(current){show(current);$('result').scrollIntoView({block:'nearest'})}});displayContacts();
async function copyText(s,label){try{await navigator.clipboard.writeText(s);label.textContent='Текст скопирован.'}catch{label.textContent=s}}
function show(p){current=p;const box=$('result');box.replaceChildren();box.hidden=false;const label=document.createElement('p');label.textContent=p.ok?p.summary:p.message;box.append(label);if(!p.ok)return;const actions=document.createElement('div');actions.className='actions';const cancel=button('Отмена',()=>{current=null;box.hidden=true;box.replaceChildren()});cancel.className='secondary';
 const d=Nevarr.destination(p,contacts);
 if(d){
  if(p.action==='telegram')note(box,'Telegram откроет черновик. Отправь сообщение самостоятельно.');
  if(p.action==='call')note(box,'iPhone запросит подтверждение звонка.');
  if(p.action==='alarm')note(box,'Используется уже созданная команда NEVARR Actions. После запуска проверь будильник в «Часах».');
  if(d.optional){note(box,'Нужна отдельная команда NEVARR Reminder. Если её ещё нет, воспользуйся Siri. Команда будильника не будет запущена.');actions.append(button('Скопировать для Siri',()=>copyText('Напомни мне '+p.params.title,label)))}
  actions.append(button(d.label,()=>location.assign(d.url)));
 }else if(p.action==='telegram'||p.action==='call'){
  note(box,p.action==='telegram'?'Укажи username получателя один раз. В следующий раз черновик откроется сразу.':'Укажи номер получателя один раз. В следующий раз можно будет позвонить без дополнительной быстрой команды.');
  actions.append(button('Добавить контакт',()=>editContact(p.params.recipient)));
 }else{note(box,'Это системное приложение нельзя надёжно открыть с сайта без отдельной команды iOS. Используй Siri или открой его вручную.')}
 if(p.action==='telegram')actions.append(button('Копировать текст',()=>copyText(p.params.message,label)));
 actions.append(cancel);box.append(actions);
}
$('run').addEventListener('click',()=>show(Nevarr.parse($('command').value)));document.querySelectorAll('[data-command]').forEach(b=>b.addEventListener('click',()=>{$('command').value=b.dataset.command;show(Nevarr.parse(b.dataset.command));$('result').scrollIntoView({block:'nearest'})}));
$('voice').addEventListener('click',()=>{const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;if(!Speech){$('voiceStatus').textContent='Используй микрофон на клавиатуре iPhone.';$('command').focus();return}const recognition=new Speech();recognition.lang='ru-RU';recognition.interimResults=false;recognition.maxAlternatives=1;recognition.onstart=()=>{$('voice').disabled=true;$('voiceStatus').textContent='Слушаю…'};recognition.onresult=e=>{$('command').value=e.results[0][0].transcript;show(Nevarr.parse($('command').value))};recognition.onerror=()=>{$('voiceStatus').textContent='Не удалось распознать речь. Используй диктовку клавиатуры.'};recognition.onend=()=>{$('voice').disabled=false;if($('voiceStatus').textContent==='Слушаю…')$('voiceStatus').textContent='Диктовка закончена.'};try{recognition.start()}catch{$('voiceStatus').textContent='Микрофон недоступен.'}});
function network(){$('network').textContent=navigator.onLine?'Локальный режим':'Офлайн'}window.addEventListener('online',network);window.addEventListener('offline',network);network();
if('serviceWorker'in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});
