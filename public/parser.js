/* NEVARR: deterministic local command planner; never sends or calls automatically. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.Nevarr=factory()})(typeof globalThis==='undefined'?this:globalThis,function(){
'use strict';
const apps={'телеграм':'telegram','телеграмм':'telegram','telegram':'telegram','ютуб':'youtube','youtube':'youtube','сафари':'safari','safari':'safari','карты':'maps','калькулятор':'calculator','камеру':'camera','камера':'camera','настройки':'settings','музыку':'music','музыка':'music','часы':'clock','заметки':'notes'};
function clean(s){return String(s||'').trim().replace(/\s+/g,' ')}
function norm(s){return clean(s).toLowerCase().replace(/ё/g,'е')}
function recipient(s){const x=norm(s);return ({'маме':'мама','маму':'мама','мамой':'мама','папе':'папа','папу':'папа','папой':'папа','брату':'брат','брата':'брат','сестре':'сестра','сестру':'сестра'})[x]||x}
function result(action,params,summary){return {ok:true,action,params,summary,requiresConfirmation:true}}
function fail(message){return {ok:false,action:'clarify',message}}
function parse(input){
 if(typeof input!=='string'||input.length>1500)return fail('Введите команду до 1500 символов.');
 let s=clean(input).replace(/^(?:неварр|nevarr)[,!: ]+/i,'').trim();if(!s)return fail('Введи или продиктуй команду.');
 let m;
 if((m=s.match(/^(?:напиши|отправь(?:\s+сообщение)?)\s+(.+?)\s+(?:в\s+)?(?:телеграмм?е?|telegram)[,:\s]+(?:что\s+)?(.+)$/iu)) || (m=s.match(/^(?:напиши|отправь(?:\s+сообщение)?)\s+(?:в\s+)?(?:телеграмм?е?|telegram)\s+([^,:]+)[,:]\s*(?:что\s+)?(.+)$/iu)) || (m=s.match(/^(?:напиши|отправь(?:\s+сообщение)?)\s+(.+?)(?:\s*,\s*что\s+|\s*:\s*|\s+что\s+)(.+)$/iu))){
  let to=recipient(m[1].replace(/[, ]+$/,'')),message=clean(m[2]);if(!to||!message||to.length>80||message.length>1000)return fail('Уточни получателя и сообщение.');
  return result('telegram',{recipient:to,message},'Подготовить сообщение: '+to+' — '+message);
 }
 if((m=s.match(/^(?:позвони|набери)\s+(.+)$/iu))){let to=recipient(m[1]);return result('call',{recipient:to},'Позвонить: '+to)}
 if((m=s.match(/^(?:поставь|установи|создай)\s+(?:мне\s+)?(?:будильник|будильничек)\s+(?:на|в)\s+(\d{1,2})(?:[:.](\d{2})|\s+(\d{2}))?(?:\s*(?:утра|вечера|часов|часа|час))?$/iu))||(m=s.match(/^разбуди\s+меня\s+(?:в|на)\s+(\d{1,2})(?:[:.](\d{2})|\s+(\d{2}))?(?:\s*(?:утра|вечера|часов|часа|час))?$/iu))){
  let h=Number(m[1]),min=Number(m[2]||m[3]||0);if(/вечера$/iu.test(s)&&h<12)h+=12;if(/утра$/iu.test(s)&&h===12)h=0;if(h>23||min>59)return fail('Укажи время в формате 08:30.');let time=String(h).padStart(2,'0')+':'+String(min).padStart(2,'0');return result('alarm',{time},'Создать будильник на '+time)
 }
 if((m=s.match(/^(?:напомни(?:\s+мне)?|создай\s+напоминание)\s+(.+)$/iu))){let title=clean(m[1]);return result('reminder',{title},'Создать напоминание: '+title+' (время уточняется в iOS)')}
 if((m=s.match(/^(?:открой|запусти)\s+(?:приложение\s+)?(.+)$/iu))){let app=apps[norm(m[1])];if(!app)return fail('Это приложение пока не добавлено. Попробуй Telegram, YouTube, Safari или Камеру.');return result('open_app',{app},'Открыть '+clean(m[1]))}
 if((m=s.match(/^(?:найди|поищи|загугли)\s+(.+)$/iu)))return result('search',{query:clean(m[1])},'Искать: '+clean(m[1]));
 return fail('Пока понимаю сообщения через Telegram, звонки, будильники, напоминания, поиск и открытие приложений. Например: «Напиши маме, что я скоро дома».')
}
function tgLink(username,message){let u=String(username||'').trim().replace(/^@/,'');if(!/^[a-zA-Z0-9_]{5,32}$/.test(u))return null;return 'https://t.me/'+u+'?text='+encodeURIComponent(message)}
return {parse,recipient,tgLink};
});
