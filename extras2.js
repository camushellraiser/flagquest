(()=>{'use strict';
const A=window.FQA,{t,E,B,P}=A,L=A.learningTest,btn=(s,f,cl='btn')=>B(s,f,cl),obj=k=>{let v=load(k,{});return v&&typeof v==='object'&&!Array.isArray(v)?v:{}};
function panel(title,sub){let p=P();p.classList.add('learn-panel');p.append(E('h2','',title));if(sub)p.append(E('p','hint',sub));return p}
function link(label,url){let a=E('a','',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a}
function difficulty(){return load('learning-level','standard')}
A.choiceCount=()=>difficulty()==='initial'?2:difficulty()==='advanced'?4:3;
A.quizLength=()=>difficulty()==='initial'?5:difficulty()==='advanced'?15:10;
A.shortRound=()=>difficulty()==='initial'?3:difficulty()==='advanced'?7:5;
A.memoryPairs=()=>difficulty()==='initial'?4:difficulty()==='advanced'?8:6;
A.gameSave=(id,state)=>{let all=obj('game-saves-v1');all[id]={version:1,state,updated:Date.now()};save('game-saves-v1',all)};
A.gameRead=id=>{let x=obj('game-saves-v1')[id];return x?.version===1?x.state:null};
A.gameClear=id=>{let all=obj('game-saves-v1');delete all[id];save('game-saves-v1',all)};
A.saveQuiz=()=>save('quiz-state',{version:1,mode,quizRegion,round:round.map(c=>c.code),qi,score,locked,opts:opts.map(c=>c.code),chosen:chosen?.code||null});
A.clearQuiz=()=>save('quiz-state',null);
function validQuiz(s){return s?.version===1&&['easy','region','all','seen'].includes(s.mode)&&regions.includes(s.quizRegion)&&Array.isArray(s.round)&&s.round.length>0&&s.round.every(c=>byCode[c])&&Number.isInteger(s.qi)&&s.qi>=0&&s.qi<s.round.length&&Number.isInteger(s.score)&&s.score>=0&&s.score<=s.round.length&&Array.isArray(s.opts)&&s.opts.includes(s.round[s.qi])&&s.opts.every(c=>byCode[c])&&(!s.locked||s.opts.includes(s.chosen))}
A.resumeQuiz=()=>{let s=load('quiz-state',null);if(!validQuiz(s))return false;switchPage('play');mode=s.mode;quizRegion=s.quizRegion;round=s.round.map(k=>byCode[k]);qi=s.qi;score=s.score;locked=!!s.locked;opts=s.opts.map(k=>byCode[k]);correct=round[qi];chosen=s.chosen?byCode[s.chosen]:null;$('intro').hidden=$('end').hidden=true;$('board').hidden=false;renderQuestion();return true};
const accessories=[['hat','🧢','Gorra de explorador','Explorer cap',1],['medal','🏅','Medalla viajera','Traveler medal',5],['crown','👑','Corona del atlas','Atlas crown',10],['rocket','🚀','Insignia espacial','Space badge',20],['gem','💎','Gema mundial','World gem',35],['trophy','🏆','Trofeo legendario','Legendary trophy',50]];
const awards=[['first','🌍','Primeros pasos','First steps',()=>A.studiedPool().size>=5,()=>t('Visita 5 fichas','Visit 5 cards')],['twenty','🧭','Explorador del mundo','World explorer',()=>A.studiedPool().size>=20,()=>t('Visita 20 fichas','Visit 20 cards')],['fifty','🗺️','Gran atlas','Great atlas',()=>A.studiedPool().size>=50,()=>t('Visita 50 fichas','Visit 50 cards')],['writer','✍️','Maestro de palabras','Word master',()=>countries.filter(c=>L.learned(c,'writing')).length>=5,()=>t('Domina la escritura de 5 países','Master spelling of 5 countries')],['visual','🏅','Experto en banderas','Flag expert',()=>countries.filter(c=>L.learned(c,'visual')).length>=10,()=>t('Domina 10 banderas','Master 10 flags')],['world','🌐','Atlas completo','Complete atlas',()=>A.studiedPool().size===countries.length,()=>t('Visita las 195 fichas','Visit all 195 cards')]];
function certificate(a){let cv=document.createElement('canvas');cv.width=1600;cv.height=1100;let cx=cv.getContext('2d');cx.fillStyle='#f9f7ee';cx.fillRect(0,0,1600,1100);cx.strokeStyle='#223b79';cx.lineWidth=24;cx.strokeRect(32,32,1536,1036);cx.strokeStyle='#d7ac4b';cx.lineWidth=5;cx.strokeRect(66,66,1468,968);cx.textAlign='center';cx.fillStyle='#223b79';cx.font='bold 35px sans-serif';cx.fillText('FLAGQUEST',800,145);cx.font='bold 76px Georgia';cx.fillText(t('Diploma de exploración','Exploration certificate'),800,280);cx.font='30px sans-serif';cx.fillText(t('Reconocemos el esfuerzo y la curiosidad de','We celebrate the effort and curiosity of'),800,365);cx.font='bold 65px sans-serif';cx.fillText(A.profileName(activeProfile).slice(0,28),800,465,1250);cx.fillStyle='#ad791d';cx.font='bold 54px sans-serif';cx.fillText(t(a[2],a[3]),800,580,1250);cx.fillStyle='#223b79';cx.font='32px sans-serif';cx.fillText(a[5](),800,650,1300);cx.font='27px sans-serif';cx.fillText(new Date().toLocaleDateString(lang==='es'?'es-MX':'en-US',{dateStyle:'long'}),800,745);cx.font='bold 45px sans-serif';cx.fillText('★ ★ ★',800,860);cx.font='22px sans-serif';cx.fillText('FlagQuest · Developed by Aldo Lizares',800,978);return cv}
function showDiploma(a){
if(!a[4]())return;
let d=E('dialog','fqextradialog'),p=E('div','detailinner center'),cv=certificate(a);cv.className='certificate-preview';
function download(){cv.toBlob(blob=>{if(!blob)return;let u=URL.createObjectURL(blob),ln=E('a');ln.href=u;ln.download='flagquest-diploma.png';document.body.append(ln);ln.click();ln.remove();setTimeout(()=>URL.revokeObjectURL(u),30000)},'image/png')}
function print(){let w=window.open('','_blank');if(!w){alert(t('Permite ventanas emergentes para imprimir.','Allow pop-ups to print.'));return}let im=w.document.createElement('img');im.style.width='100%';w.document.body.append(im);im.onload=()=>w.print();im.src=cv.toDataURL('image/png')}
p.append(btn('×',()=>d.close(),'close'),E('h2','',t('Tu diploma','Your certificate')),cv,btn(t('Descargar PNG','Download PNG'),download,'btn gold'),btn(t('Imprimir','Print'),print,'btn alt'));d.append(p);document.body.append(d);d.addEventListener('close',()=>d.remove());d.showModal()
}
A.homeExtras=n=>{
let resume=panel(t('Continúa tu partida','Resume your game')),state=load('quiz-state',null);
if(validQuiz(state))resume.append(btn(t('Quiz · pregunta ','Quiz · question ')+(state.qi+1)+'/'+state.round.length,A.resumeQuiz,'btn gold'));
for(let [id,data] of Object.entries(obj('game-saves-v1'))){let g=A.games.find(x=>x[0]===id);if(g&&data?.version===1)resume.append(btn(g[1]+' '+t(g[2],g[3]),()=>{switchPage('lab');A.launch(id)},'btn alt'))}
if(resume.children.length>1)n.insertBefore(resume,n.children[2]||null);
let p=panel(t('Mi colección de accesorios','My accessories'),t('Desbloquea accesorios al avanzar, sin compras.','Unlock accessories as you progress, no purchases.')),g=E('div','achievement-grid'),selected=load('accessory','');
for(let [id,emoji,es,en,rank] of accessories){let b=btn('',()=>{save('accessory',id);switchPage('home')},'achievement-item'+(selected===id?' selected':''));b.append(E('span','big',emoji),E('b','',t(es,en)),E('small','',t('Nivel ','Level ')+rank));b.disabled=L.rank()<rank;g.append(b)}
p.append(g,btn(t('Sin accesorio','No accessory'),()=>{save('accessory','');switchPage('home')},'chip'));n.append(p);
let chosen=accessories.find(x=>x[0]===selected&&L.rank()>=x[4]),hero=n.querySelector('.learn-hero');if(hero&&chosen)hero.append(E('span','learn-accessory',chosen[1]));
let q=panel(t('Diplomas y logros','Certificates and achievements'),t('Tus logros reflejan tu aprendizaje.','Your achievements reflect your learning.')),ag=E('div','achievement-grid');
for(let a of awards){let b=btn('',()=>showDiploma(a),'achievement-item');b.append(E('span','big',a[4]()?a[1]:'🔒'),E('b','',t(a[2],a[3])),E('small','',a[5]()));b.disabled=!a[4]();ag.append(b)}q.append(ag);n.append(q)
};
let datasets={};
function getData(path){if(!datasets[path])datasets[path]=fetch('./'+path).then(r=>{if(!r.ok)throw Error();return r.json()}).catch(()=>{delete datasets[path];return null});return datasets[path]}
const imageCache=new Map();
function wikiApi(host,params){let u=new URL('https://'+host+'/w/api.php');for(let [k,v] of Object.entries({format:'json',origin:'*',...params}))u.searchParams.set(k,v);return fetch(u.href).then(r=>{if(!r.ok)throw Error();return r.json()})}
function plain(s){let doc=new DOMParser().parseFromString(String(s||''),'text/html');return doc.body.textContent.trim()}
function loadPhoto(title){
if(imageCache.has(title))return imageCache.get(title);
let promise=wikiApi('en.wikipedia.org',{action:'query',titles:title,redirects:1,prop:'pageimages|info',inprop:'url',piprop:'thumbnail|name',pithumbsize:700,pilicense:'free'}).then(async x=>{
let p=Object.values(x.query?.pages||{})[0];if(!p||p.missing!==undefined||!p.thumbnail?.source||!p.pageimage)return null;
let z=await wikiApi('commons.wikimedia.org',{action:'query',titles:'File:'+p.pageimage,prop:'imageinfo',iiprop:'url|extmetadata'}),m=Object.values(z.query?.pages||{})[0]?.imageinfo?.[0];if(!m?.descriptionurl||!m?.extmetadata)return null;
let lic=plain(m.extmetadata.LicenseShortName?.value),artist=plain(m.extmetadata.Artist?.value);if(!lic||!artist||!/^(CC |Public domain|PD|CC0|GFDL)/i.test(lic))return null;return {src:p.thumbnail.source,page:p.fullurl,file:m.descriptionurl,lic,artist}
}).catch(()=>{imageCache.delete(title);return null});imageCache.set(title,promise);return promise
}
A.atlasExtras=(c,root)=>{
let p=panel(t('Cronología de la bandera','Flag timeline'),t('Las fechas distinguen antecedentes, adopción y cambios; no todas representan el mismo acto legal.','Dates distinguish earlier use, adoption and changes; they do not all represent the same legal act.')),body=E('div','culture-card');
p.append(body,link(t('Fuente: cronología comparativa','Source: comparative chronology'),'https://en.wikipedia.org/wiki/List_of_sovereign_states_by_date_of_current_flag_adoption'),E('p','hint',t('Consulta también la historia particular de la bandera.','Also explore this flag’s individual history.')),link(t('Consultar historia','Read flag history'),'https://en.wikipedia.org/w/index.php?search='+encodeURIComponent('Flag of '+name(c,'en'))));root.append(p);
getData('flag-history.json').then(h=>{if(!body.isConnected)return;let ys=h?.years?.[c.code];body.replaceChildren();if(c.code==='af'){body.append(E('p','hint',t('Afganistán tiene diseños asociados con distintas etapas y autoridades. La bandera que muestra la app no representa todas ellas.','Afghanistan has designs associated with different periods and authorities. The displayed flag does not represent all of them.')));return}if(!ys){body.append(E('p','hint',t('Cronología no disponible.','Timeline unavailable.')));return}let g=E('div','learn-metrics');for(let i of [0,1,2])if(ys[i]){let m=E('div','learn-metric');m.append(E('strong','',String(ys[i])),E('span','',i===0?t('Adopción según la cronología','Adoption in chronology'):i===1?t('Antecedente o primer uso','Earlier or first use'):t('Último cambio registrado','Last recorded change')));g.append(m)}body.append(g)});
let q=panel(t('Lugares para descubrir','Places to discover')),card=E('div','culture-card');q.append(card,link(t('Explorar patrimonio en UNESCO','Explore UNESCO heritage'),'https://whc.unesco.org/en/list/'));root.append(q);
getData('landmarks.json').then(rows=>{if(!card.isConnected)return;let row=rows?.[c.code];if(!row){card.append(E('p','hint',t('Lugar no disponible.','Place unavailable.')));return}let [es,en,title]=row;let area=E('div');let b=btn(t('Ver fotografía','View photograph'),async()=>{b.disabled=true;b.textContent=t('Cargando…','Loading…');let img=await loadPhoto(title);if(!area.isConnected)return;area.replaceChildren();if(!img){area.append(E('p','hint',t('No se encontró una fotografía libre con crédito disponible.','No freely licensed photograph with credit was available.')));b.disabled=false;b.textContent=t('Reintentar','Retry');return}let im=E('img','culture-photo');im.src=img.src;im.alt=t(es,en);im.loading='lazy';let credit=E('p','culture-credit',img.artist+' · '+img.lic+' · ');credit.append(link(t('Archivo y licencia','File and license'),img.file));area.append(im,credit);b.hidden=true},'btn alt');card.replaceChildren(E('h3','',t(es,en)),b,area,link(t('Conoce este lugar','Learn about this place'),'https://en.wikipedia.org/w/index.php?search='+encodeURIComponent(title)))})
};
A.extrasTest={validQuiz,accessories,awards};
switchPage('home');
})();