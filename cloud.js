(()=>{'use strict';
const A=window.FQA,{t,E,B,P}=A,CONFIG='flagquest-cloud-config',BIND='fq-family-binding',SESSION='fq-family-session',IDS=['learn','kid2'];
const clone=x=>JSON.parse(JSON.stringify(x)),canonical=x=>x===undefined?'undefined':JSON.stringify(x,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v),equal=(a,b)=>canonical(a)===canonical(b),own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const keys=()=>[...new Set([...A.profileKeys,'profile-name'])];
function get(key,def=null){try{return JSON.parse(localStorage.getItem(key)||'null')??def}catch{return def}}
function put(key,value){localStorage.setItem(key,JSON.stringify(value))}
function configuration(){let c=get(CONFIG);return c&&/^[a-z][a-z0-9-]{3,29}$/.test(c.projectId)&&/^AIza[0-9A-Za-z_-]{20,}$/.test(c.apiKey)?c:null}
function bound(){return familyBinding&&IDS.includes(activeProfile)}
function metaKey(id,b=familyBinding){return profilePrefix(id,b)+'cloud-sync-v2'}
function readSnapshot(id,b=familyBinding){let values={};for(let k of keys()){let raw=localStorage.getItem(profilePrefix(id,b)+k);if(raw!==null){let v=JSON.parse(raw);values[k]=v}}return {version:2,profile:id,values}}
function validate(raw,id){if(!raw||![1,2].includes(raw.version)||raw.profile!==id||!raw.values||typeof raw.values!=='object'||Array.isArray(raw.values)||Object.keys(raw.values).some(k=>!keys().includes(k))||canonical(raw).length>650000)throw Error('Invalid backup');if(own(raw.values,'profile-name')&&(typeof raw.values['profile-name']!=='string'||raw.values['profile-name'].length>24))throw Error('Invalid name');return {version:2,profile:id,values:raw.values}}
function empty(id){return {version:2,profile:id,values:{}}}
function restore(s,id,b=familyBinding){s=validate(s,id);let prefix=profilePrefix(id,b),before=keys().map(k=>[k,localStorage.getItem(prefix+k)]);try{for(let k of keys()){if(own(s.values,k))put(prefix+k,s.values[k]);else localStorage.removeItem(prefix+k)}}catch(err){for(let [k,v] of before){try{if(v===null)localStorage.removeItem(prefix+k);else localStorage.setItem(prefix+k,v)}catch{}}throw err}}
const setKeys=new Set(['seen','studied-v1','badges','favorites','favorite-games']);
const sensitiveKeys=new Set(['stars','correct-total','built','memory-win','mastery','learning-v1','quiz-state','game-saves-v1']);
const latestKeys=new Set(['best-streak']);
function mergeSnapshots(base,local,remote){
let result={},conflicts=[];const b=base.values,l=local.values,r=remote.values;
for(let k of new Set([...Object.keys(b),...Object.keys(l),...Object.keys(r)])){let x=b[k],y=l[k],z=r[k],v;
if(equal(y,z)){if(!equal(x,y)&&sensitiveKeys.has(k)){conflicts.push(k);continue}v=y}else if(equal(x,y))v=z;else if(equal(x,z))v=y;
else if(setKeys.has(k)&&[x??[],y,z].every(Array.isArray)&&(x??[]).every(a=>y.some(q=>equal(q,a))&&z.some(q=>equal(q,a))))v=[...new Map([...y,...z].map(a=>[canonical(a),a])).values()];
else if(latestKeys.has(k)&&[y,z].every(Number.isFinite))v=Math.max(y,z);
else{conflicts.push(k);continue}
if(v!==undefined)result[k]=v}
return {snapshot:{version:2,profile:local.profile,values:result},conflicts}
}
function decide(base,local,remote){if(equal(local,remote))return {kind:'same',snapshot:local};if(base===null){if(equal(local,empty(local.profile)))return {kind:'pull',snapshot:remote};return {kind:'conflict',conflicts:['initial']}}if(equal(local,base))return {kind:'pull',snapshot:remote};if(equal(remote,base))return {kind:'push',snapshot:local};let m=mergeSnapshots(base,local,remote);return m.conflicts.length?{kind:'conflict',conflicts:m.conflicts}:{kind:'merge',snapshot:m.snapshot}}
let authSession=null,refreshing=null,working=false,timer=null,indicator=null,state='local',message='',blocked=new Set(),reloadPending=false;
function report(kind,msg){state=kind;message=msg;if(indicator){indicator.dataset.state=kind;indicator.textContent='☁ '+msg}}
function errorText(e){if(e?.status===401||e?.status===403)return t('Sesión o permisos pendientes','Session or permissions needed');return t('Sin conexión · cambios guardados aquí','Offline · changes saved here')}
async function request(url,options={}){let r=await fetch(url,{cache:'no-store',...options}),j=await r.json().catch(()=>({}));if(!r.ok){let e=new Error(j?.error?.message||'Request failed');e.status=r.status;e.code=j?.error?.status;throw e}return j}
async function signIn(conf,email,password){let v=await request('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key='+encodeURIComponent(conf.apiKey),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password,returnSecureToken:true})});if(!v.localId||!v.idToken||!v.refreshToken)throw Error('Invalid login');return {projectId:conf.projectId,uid:v.localId,idToken:v.idToken,refreshToken:v.refreshToken,expires:Date.now()+Number(v.expiresIn||3600)*1000}}
function savedSession(){return get(SESSION)}
async function token(){let conf=configuration(),s=savedSession();if(!conf||!familyBinding||!s||s.projectId!==familyBinding.projectId||s.uid!==familyBinding.uid||conf.projectId!==s.projectId)throw Object.assign(Error('No session'),{status:401});if(authSession&&authSession.uid===s.uid&&authSession.expires>Date.now()+60000)return authSession.idToken;
if(!refreshing)refreshing=(async()=>{let v=await request('https://securetoken.googleapis.com/v1/token?key='+encodeURIComponent(conf.apiKey),{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'refresh_token',refresh_token:s.refreshToken}).toString()});if(v.user_id!==s.uid||!v.id_token||!v.refresh_token)throw Error('Invalid refresh');let current=savedSession();if(!current||current.uid!==s.uid||current.projectId!==s.projectId)throw Error('Session changed');authSession={uid:s.uid,projectId:s.projectId,idToken:v.id_token,expires:Date.now()+Number(v.expires_in||3600)*1000};put(SESSION,{...s,refreshToken:v.refresh_token});return authSession.idToken})().finally(()=>{refreshing=null});return refreshing}
function docURL(id,b=familyBinding){if(!b||!IDS.includes(id))throw Error('Invalid profile');return 'https://firestore.googleapis.com/v1/projects/'+encodeURIComponent(b.projectId)+'/databases/(default)/documents/families/'+encodeURIComponent(b.uid)+'/profiles/'+id}
async function readRemote(id){let tk=await token();try{let d=await request(docURL(id),{headers:{Authorization:'Bearer '+tk}});return {snapshot:validate(JSON.parse(d.fields.payload.stringValue),id),revision:d.updateTime}}catch(e){if(e.status===404)return null;throw e}}
async function writeRemote(id,snapshot,revision){let tk=await token(),u=new URL(docURL(id));if(revision)u.searchParams.set('currentDocument.updateTime',revision);else u.searchParams.set('currentDocument.exists','false');return request(u.href,{method:'PATCH',headers:{Authorization:'Bearer '+tk,'Content-Type':'application/json'},body:JSON.stringify({fields:{schema:{integerValue:'2'},payload:{stringValue:JSON.stringify(validate(snapshot,id))}}})})}
function hasContent(s){return Object.keys(s.values).length>0}
function remember(id,s,revision){put(metaKey(id),{base:s,revision:revision||null})}
function archiveKey(id){return profilePrefix(id)+'cloud-conflict-v2'}
function rememberConflict(id,local,remote,fields){blocked.add(id);report('conflict',t('Hay avances en dos dispositivos · revisar','Progress on two devices · review'));return {local,remote,fields}}
function rehydrate(id,snapshot){if(equal(readSnapshot(id),snapshot))return false;restore(snapshot,id);if(id===activeProfile)reloadPending=true;return true}
async function syncOne(id){
for(let attempt=0;attempt<3;attempt++){
let remote=await readRemote(id),local=readSnapshot(id),meta=get(metaKey(id));
if(!remote){
if(meta?.revision){rememberConflict(id,local,empty(id),['remote-missing']);return false}
if(!hasContent(local)){remember(id,local,null);blocked.delete(id);return true}
try{let d=await writeRemote(id,local,null);remember(id,local,d.updateTime);blocked.delete(id);return true}catch(e){if([409,412].includes(e.status)||e.code==='FAILED_PRECONDITION'||e.code==='ALREADY_EXISTS')continue;throw e}
}
let action=decide(meta?.base??null,local,remote.snapshot);
if(action.kind==='conflict'){rememberConflict(id,local,remote.snapshot,action.conflicts);return false}
if(action.kind==='same'){remember(id,remote.snapshot,remote.revision);blocked.delete(id);return true}
if(action.kind==='pull'){if(!equal(readSnapshot(id),local))continue;rehydrate(id,action.snapshot);remember(id,action.snapshot,remote.revision);blocked.delete(id);return true}
try{
let d=await writeRemote(id,action.snapshot,remote.revision);
remember(id,action.snapshot,d.updateTime);
if(action.kind==='merge'&&!equal(local,action.snapshot)){
let now=readSnapshot(id);
if(equal(now,local))rehydrate(id,action.snapshot);else{let m=mergeSnapshots(local,now,action.snapshot);if(m.conflicts.length){rememberConflict(id,now,action.snapshot,m.conflicts);return false}rehydrate(id,m.snapshot)}
}
blocked.delete(id);return true
}catch(e){if([409,412].includes(e.status)||e.code==='FAILED_PRECONDITION'||e.code==='ALREADY_EXISTS')continue;throw e}
}report('error',t('Cambios pendientes · reintento automático','Pending changes · automatic retry'));return false
}
async function sync(){
if(!bound()||!savedSession()||working||reloadPending||document.visibilityState==='hidden')return;
working=true;report('busy',t('Sincronizando…','Syncing…'));
try{
let allOK=true,ran=false;const run=async()=>{ran=true;for(let id of IDS.filter(x=>x!==activeProfile).concat(activeProfile)){if(!blocked.has(id)){if(!await syncOne(id))allOK=false;if(reloadPending)break}}};
if(navigator.locks?.request)await navigator.locks.request('fq-sync:'+familyBinding.projectId+':'+familyBinding.uid,{ifAvailable:true},async lock=>{if(lock)await run()});else await run();
if(!ran){report('busy',t('Otra pestaña está sincronizando','Another tab is syncing'));return}if(!allOK&&!blocked.size){report('error',t('Cambios pendientes · reintento automático','Pending changes · automatic retry'));return}if(blocked.size)report('conflict',t('Hay avances en dos dispositivos · revisar','Progress on two devices · review'));else report('ok',t('Familia conectada · sincronizado','Family connected · synced'));
if(reloadPending){report('busy',t('Actualizando progreso…','Updating progress…'));location.reload()}
}catch(e){report('error',errorText(e))}finally{working=false}
}
function queue(){if(!bound()||!savedSession())return;clearTimeout(timer);timer=setTimeout(sync,1000)}
A.cloudChanged=id=>{if(IDS.includes(id)&&bound()){if(!blocked.has(id))report('busy',t('Cambios pendientes de sincronizar','Changes pending sync'));queue()}};
function migrateLocal(b){let legacy=get('flagquest-local-profile-names',{});for(let id of IDS){let target=readSnapshot(id,b);if(hasContent(target))continue;let src=readSnapshot(id,null);if(!own(src.values,'profile-name')&&typeof legacy[id]==='string')src.values['profile-name']=legacy[id].trim().slice(0,24);if(hasContent(src))restore(src,id,b)}}
function connect(session,importLocal){let b={uid:session.uid,projectId:session.projectId};if(importLocal)migrateLocal(b);put(BIND,b);put(SESSION,{...b,refreshToken:session.refreshToken});location.reload()}
function disconnect(){localStorage.removeItem(SESSION);localStorage.removeItem(BIND);authSession=null;location.reload()}
function field(label,placeholder,type='text'){let w=E('label','cloud-field',label),i=E('input');i.type=type;i.placeholder=placeholder;i.autocomplete=type==='password'?'current-password':type==='email'?'email':'off';w.append(i);return {w,i}}
function downloadArchive(id,local,remote){let u=URL.createObjectURL(new Blob([JSON.stringify({profile:id,local,remote},null,2)],{type:'application/json'})),a=E('a');a.href=u;a.download='flagquest-conflicto-'+id+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000)}
A.cloudPanel=n=>{
let p=P(),box=E('div','cloud-controls');p.append(E('h2','',t('Familia y sincronización','Family and sync')),E('p','hint',t('Una cuenta adulta por familia. Los niños no necesitan correo ni contraseña. El perfil de pruebas nunca se sube.','One adult account per family. Children need no email or password. The test profile is never uploaded.')),box);n.append(p);
if(activeProfile==='test'){box.append(E('p','hint',t('Modo pruebas: solo local.','Test mode: local only.')));return}
function draw(msg=''){box.replaceChildren();if(msg)box.append(E('p','hint',msg));let conf=configuration(),ss=savedSession();
if(!conf){let proj=field('Firebase project ID','flagquest-family'),api=field('Firebase Web API Key','AIza…');box.append(proj.w,api.w,B(t('Guardar configuración','Save configuration'),()=>{let v={projectId:proj.i.value.trim(),apiKey:api.i.value.trim()};put(CONFIG,v);draw(configuration()?t('Configuración guardada.','Configuration saved.'):t('Configuración inválida.','Invalid configuration.'))},'btn alt'));return}
box.append(E('p','hint','Firebase · '+conf.projectId));
if(!familyBinding||!ss||ss.uid!==familyBinding.uid||ss.projectId!==familyBinding.projectId){let em=field(t('Correo de adulto','Adult email'),'','email'),pw=field(t('Contraseña','Password'),'','password'),label=E('label','cloud-check'),checkbox=E('input');checkbox.type='checkbox';label.append(checkbox,E('span','',t('Importar el progreso local existente a esta familia (solo si es de esta familia).','Import existing local progress to this family (only if it belongs to this family).')));let b=B(t('Conectar familia','Connect family'),async()=>{b.disabled=true;try{let s=await signIn(conf,em.i.value.trim(),pw.i.value);pw.i.value='';if(familyBinding&&(familyBinding.uid!==s.uid||familyBinding.projectId!==s.projectId)){draw(t('Esta cuenta pertenece a otra familia. Desconecta primero.','This account belongs to another family. Disconnect first.'));return}if(!confirm(t('¿Conectar este dispositivo de confianza? Se guardará una sesión de Firebase en este navegador.','Connect this trusted device? A Firebase session will be stored in this browser.')))return;connect(s,checkbox.checked)}catch(e){pw.i.value='';draw(t('No se pudo iniciar sesión. Revisa la cuenta, contraseña y configuración.','Could not sign in. Check account, password and configuration.'))}finally{b.disabled=false}},'btn gold');box.append(em.w,pw.w,label,b);
if(familyBinding)box.append(B(t('Desconectar familia','Disconnect family'),()=>{if(confirm(t('¿Desconectar? El progreso familiar queda guardado por separado en este dispositivo.','Disconnect? Family progress remains separately stored on this device.')))disconnect()},'btn alt'));
else box.append(B(t('Cambiar configuración','Change configuration'),()=>{localStorage.removeItem(CONFIG);draw()},'btn alt'));return}
box.append(E('p','hint',message||t('Sincronización automática al jugar y al abrir la aplicación.','Automatic sync while playing and when opening the app.')),B(t('Sincronizar ahora','Sync now'),async()=>{await sync();draw(message)},'btn gold'));
for(let id of IDS){let row=E('div','learn-panel');row.append(E('h3','',A.profileName(id)));let m=get(metaKey(id));row.append(E('p','hint',m?.revision?t('Última versión en nube: ','Last cloud version: ')+new Date(m.revision).toLocaleString():t('Sin versión en nube confirmada','No confirmed cloud version')));row.append(B(t('Revisar diferencias','Review differences'),async()=>{try{let d=await readRemote(id),local=readSnapshot(id);if(!d){draw(t('Todavía no hay una versión en nube.','No cloud version yet.'));return}let remote=d.snapshot;let desc=s=>t('Estrellas: ','Stars: ')+(s.values.stars||0)+' · '+t('Fichas: ','Cards: ')+(s.values['studied-v1']?.length||0);let panel=E('div','cloud-controls');panel.append(E('p','hint',t('Este dispositivo: ','This device: ')+desc(local)),E('p','hint',t('Nube: ','Cloud: ')+desc(remote)),B(t('Descargar ambas versiones','Download both versions'),()=>downloadArchive(id,local,remote),'btn alt'));
let resolve=async(useLocal)=>{try{if(!equal(readSnapshot(id),local)){draw(t('El progreso local cambió. Revisa de nuevo.','Local progress changed. Review again.'));return}let latest=await readRemote(id);if(latest?.revision!==d.revision){draw(t('La nube cambió. Revisa de nuevo.','Cloud changed. Review again.'));return}if(!confirm(t('¿Elegir esta versión? Guardaremos ambas versiones localmente antes de continuar.','Choose this version? Both versions will be archived locally before continuing.')))return;put(archiveKey(id),{local,remote,date:Date.now()});if(useLocal){let z=await writeRemote(id,local,d.revision);remember(id,local,z.updateTime)}else{if(!equal(readSnapshot(id),local))throw Error('Local changed');rehydrate(id,remote);remember(id,remote,d.revision)}blocked.delete(id);if(reloadPending)location.reload();else{draw(t('Diferencia resuelta.','Difference resolved.'));queue()}}catch(e){draw(errorText(e))}};panel.append(B(t('Conservar versión de este dispositivo','Keep device version'),()=>resolve(true),'btn alt'),B(t('Conservar versión de la nube','Keep cloud version'),()=>resolve(false),'btn alt'));row.append(panel)}catch(e){draw(errorText(e))}},'btn alt'));let archived=get(archiveKey(id));if(archived)row.append(B(t('Descargar última copia de conflicto','Download last conflict copy'),()=>downloadArchive(id,archived.local,archived.remote),'btn alt'));box.append(row)}
box.append(B(t('Volver a iniciar sesión','Sign in again'),()=>{localStorage.removeItem(SESSION);authSession=null;location.reload()},'btn alt'),B(t('Desconectar familia','Disconnect family'),()=>{if(confirm(t('¿Desconectar? Los datos familiares quedan separados y no se publican.','Disconnect? Family data remains separate and is not published.')))disconnect()},'btn alt'))
}draw()
};
A.syncTest={mergeSnapshots,decide,validate,empty,readSnapshot,restore,syncOne};
if(activeProfile!=='test'&&!configuration()&&!familyBinding)fetch('./cloud-config.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(v=>{if(v&&/^[a-z][a-z0-9-]{3,29}$/.test(v.projectId)&&/^AIza[0-9A-Za-z_-]{20,}$/.test(v.apiKey)&&!configuration())put(CONFIG,{projectId:v.projectId,apiKey:v.apiKey})}).catch(()=>{});
if(activeProfile!=='test'){indicator=B('',()=>{switchPage('passport');$('profile-controls')?.scrollIntoView?.({block:'start',behavior:'smooth'})},'fq-sync-status');let nav=document.querySelector('.nav');nav.parentNode.insertBefore(indicator,nav);report(bound()?'busy':'local',bound()?t('Conectando familia…','Connecting family…'):t('Progreso local · conectar familia','Local progress · connect family'));if(bound()){if(savedSession()){queue();setInterval(sync,30000);window.addEventListener('online',queue);window.addEventListener('focus',queue);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')queue()});window.addEventListener('storage',e=>{if(e.key?.startsWith(progressPrefix)&&!e.key.includes('cloud-')){if(!working&&!document.hidden)location.reload()}else if(e.key===BIND||e.key===SESSION&&!savedSession())location.reload()})}else report('error',t('Familia desconectada · vuelve a iniciar sesión','Family disconnected · sign in again'))}}
})();