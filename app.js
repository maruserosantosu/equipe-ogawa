/* Ogawa Jiu-Jitsu — app de presença. Na versão 1 os dados ficam no celular; na versão 2 (window.OGAWA_NUVEM) ficam na nuvem (Firebase). */
(function(){
'use strict';
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const FAIXAS={adulto:['Branca','Azul','Roxa','Marrom','Preta'],kids:['Branca','Cinza','Amarela','Laranja','Verde']};
const COR={Branca:'#F4F2EC',Azul:'#1F4FA8',Roxa:'#5B2C83',Marrom:'#6B3E1F',Preta:'#111111',Cinza:'#8A8D93',Amarela:'#E8C12E',Laranja:'#E07A1F',Verde:'#2E7D3A'};
const DAY=864e5, KEY='eo_dados_v1', KEYME='eo_me_v1', KEYLOGO='eo_logo_v1', KEYT='eo_tempo_v1';
const TIPOS={aula:'Aula',treinao:'Treinão',evento:'Evento',particular:'Aula particular'};
const MED={ouro:'🥇 Ouro',prata:'🥈 Prata',bronze:'🥉 Bronze',part:'Participou'};
const INATIVO=180; /* depois de 180 dias sem treinar, o aluno conta como inativo (não aparece mais como sumido) */

/* ---------- Dados ---------- */
const CFG0={equipe:'OGAWA JIU-JITSU',dojos:[],metaK:22,metaA:36,sumido:21,cred:[],aprov:true};
let D={alunos:[],checks:[],part:[],camp:[],mural:[],cfg:{...CFG0}};
let IDX=null;
const NUVEM=window.OGAWA_NUVEM||null; /* versão 2: dados na nuvem */
function load(){if(NUVEM){const s=NUVEM.inicial||{};D={alunos:s.alunos||[],checks:s.checks||[],part:s.part||[],camp:s.camp||[],mural:s.mural||[],cfg:{...CFG0,...(s.cfg||{})}};IDX=null;return}try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&Array.isArray(s.alunos))D={alunos:s.alunos,checks:s.checks||[],part:s.part||[],camp:s.camp||[],mural:s.mural||[],cfg:{...CFG0,...(s.cfg||{})}}}catch(e){}IDX=null}
load();
let me={nome:'',dojo:'',papel:'lider',tipo:'aula',evento:''};
const KEYME2=NUVEM?'eo_me_nuvem':KEYME;
try{me={...me,...JSON.parse(localStorage.getItem(KEYME2)||'{}')}}catch(e){}
/* na nuvem, o nome e o papel vêm do login (não dá para trocar no celular) */
function aplicarLogin(){if(!NUVEM)return;me.nome=NUVEM.membro.nome||me.nome;me.papel=NUVEM.papelApp;const ok=dojosPermitidos();if(!ok.includes(me.dojo))me.dojo=ok[0]||''}
function dojosPermitidos(){if(!NUVEM)return D.cfg.dojos;return NUVEM.gestor||!(NUVEM.membro.dojos||[]).length?D.cfg.dojos:D.cfg.dojos.filter(d=>NUVEM.membro.dojos.includes(d))}
aplicarLogin();
let logo=null;try{logo=localStorage.getItem(KEYLOGO)||null}catch(e){}
let logoImg=null;
function save(){IDX=null;if(NUVEM){try{NUVEM.salvar(D);return true}catch(e){toast('Não consegui salvar na nuvem: '+(e.message||e),true);return false}}try{localStorage.setItem(KEY,JSON.stringify(D));return true}catch(e){toast('Memória do celular cheia. Exporte uma cópia e apague dados antigos.',true);return false}}
function saveMe(){try{localStorage.setItem(KEYME2,JSON.stringify(me))}catch(e){}}
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});

const pad=n=>String(n).padStart(4,'0');
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const dayKey=t=>{const d=new Date(t);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const hm=t=>new Date(t).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
const dmy=t=>new Date(t).toLocaleDateString('pt-BR');
const isoDay=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const byId=id=>D.alunos.find(a=>a.id===id);
const norm=s=>String(s||'').trim().toLowerCase();

function meta(a){return a.cat==='kids'?+D.cfg.metaK:+D.cfg.metaA}
/* Treinos válidos: presenças lidas + aulas particulares aprovadas (ou sem exigência de aprovação) */
function partOk(p){return p.status==='aprovado'||(!D.cfg.aprov&&p.status!=='recusado')}
function idx(){if(!IDX){IDX=new Map();D.checks.forEach(c=>{let l=IDX.get(c.sid);if(!l)IDX.set(c.sid,l=[]);l.push(c)})}return IDX}
function treinos(a){
  const t=(idx().get(a.id)||[]).map(c=>({ts:c.ts,dojo:c.dojo,tipo:c.tipo||'aula',evento:c.evento||'',id:c.id,src:'c'}));
  D.part.forEach(p=>{if(p.alunos.includes(a.id)&&partOk(p))t.push({ts:p.ts,dojo:'Particular',tipo:'particular',evento:'',id:p.id,src:'p'})});
  return t;
}
function desdeGrau(a){return treinos(a).filter(c=>c.ts>(a.ultimoGrau||0)).length}
function ultimo(a){let m=0;treinos(a).forEach(c=>{if(c.ts>m)m=c.ts});return m}
function semTreino(a){return Math.floor((Date.now()-(ultimo(a)||a.criado))/DAY)}
function sumido(a){const d=semTreino(a);return d>D.cfg.sumido&&d<=INATIVO}
function inativo(a){return semTreino(a)>INATIVO}
function haDias(n){return n<=0?'hoje':n===1?'ontem':'há '+n+' dias'}
function medalhas(a){return D.camp.filter(c=>c.sid===a.id).sort((x,y)=>y.ts-x.ts)}
function telLink(c){const t=String(c||'').replace(/[^\d+]/g,'');return t.length>=8?'tel:'+t:''}
function pronto(a){return desdeGrau(a)>=meta(a)}
function onde(a){const c=treinos(a);if(!c.length)return 'Ainda sem treinos';const m={};c.forEach(x=>m[x.dojo]=(m[x.dojo]||0)+1);
  return Object.entries(m).sort((x,y)=>y[1]-x[1]).map(([d,n])=>esc(d)+' '+Math.round(n*100/c.length)+'%').join(' · ')}
/* Quem pode ver os dados pessoais (telefones, nascimento/aniversário, cuidados):
   direção, o professor responsável e quem já deu aula para o aluno nos últimos 12 meses
   (a presença registrada por ele conta como contato; vale também aula particular). */
function temContato(a){if(NUVEM)return NUVEM.gestor||NUVEM.temPriv(a.id);if(me.papel==='lider'||verTudo(a))return true;const eu=norm(me.nome||'');if(!eu)return false;const lim=Date.now()-365*DAY;
  return D.checks.some(c=>c.sid===a.id&&c.ts>lim&&c.por&&norm(c.por)===eu)||D.part.some(p=>p.alunos.includes(a.id)&&p.ts>lim&&norm(p.prof||'')===eu)}
function verTudo(a){return me.papel==='lider'||(me.papel==='resp'&&a.prof&&norm(a.prof)===norm(me.nome))}
function pag(a){
  if(verTudo(a))return a.pag==='pend'?'<span class="pill wa">Pagamento pendente</span>':a.pag==='bolsa'?'<span class="pill ok">Bolsista</span>':'<span class="pill ok">Pagamento em dia</span>';
  return a.pag==='pend'?'<span class="pill wa">Falar com o responsável</span>':'<span class="pill ok">Em dia</span>';
}
function beltBar(a){const g=+a.graus||0;return `<div class="beltbar${a.faixa==='Preta'?' preta':''}" style="background:${COR[a.faixa]||'#ccc'}" role="img" aria-label="Faixa ${esc(a.faixa)}, ${g} graus"><span>${'<b></b>'.repeat(g)}</span></div>`}
function sessao(){return {tipo:me.tipo||'aula',evento:me.tipo==='aula'?'':(me.evento||'').trim()||(me.tipo==='treinao'?'Treinão '+isoDay(Date.now()).slice(0,7):'Evento')}}

/* ---------- Interface geral ---------- */
let atual='ler';
function nav(v){atual=v;document.body.dataset.v=v;
  document.querySelectorAll('main>section').forEach(s=>s.classList.toggle('hidden',s.id!=='v-'+v));
  const tab={novo:'alunos',aluno:'alunos',print:'alunos',part:'alunos',camp:'alunos',post:'mural'}[v]||v;
  document.querySelectorAll('.tabs button').forEach(b=>b.setAttribute('aria-current',String(b.dataset.v===tab)));
  if(v!=='ler')stopCam();
  if(v==='ler')renderAgora(); if(v==='alunos')renderLista(); if(v==='painel')renderPainel(); if(v==='config')fillCfg(); if(v==='print')fillPrint(); if(v==='tempo')tRender(); if(v==='mural')renderMural();
  window.scrollTo(0,0);
}
document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>nav(b.dataset.v));
function opts(sel,list,val,blank){sel.innerHTML=(blank?`<option value="">${esc(blank)}</option>`:'')+list.map(d=>`<option${d===val?' selected':''}>${esc(d)}</option>`).join('')}
function head(){
  $('#who').innerHTML=esc(me.nome||'Sem nome')+'<br>'+esc(me.dojo||'sem dojo');
  $('#teamName').textContent=D.cfg.equipe||'OGAWA JIU-JITSU';
  $('#logoTop').classList.toggle('hidden',!logo);$('#beltTop').classList.toggle('hidden',!!logo);if(logo)$('#logoTop').src=logo;
  $('#dojoNow').textContent=me.dojo?'Dojo de hoje: '+me.dojo:'Antes de começar, abra Ajustes e escolha o dojo.';
  $('#sTipo').value=me.tipo||'aula';$('#sEvento').classList.toggle('hidden',me.tipo==='aula'||!me.tipo);$('#sEvento').value=me.evento||'';
  $('#sEvento').placeholder=me.tipo==='treinao'?'Nome (ex.: Treinão de dezembro)':'Nome do evento';
}
function toast(t,warn){const m=document.createElement('div');m.className='msg '+(warn?'wa':'ok');m.textContent=t;const s=document.querySelector('main>section:not(.hidden)');s.prepend(m);setTimeout(()=>m.remove(),4500)}
let mCb=null;
function ask(txt,cb){$('#mTxt').textContent=txt;mCb=cb;$('#modal').classList.remove('hidden');$('#mYes').focus()}
$('#mNo').onclick=()=>{$('#modal').classList.add('hidden');mCb=null};
$('#mYes').onclick=()=>{$('#modal').classList.add('hidden');const f=mCb;mCb=null;if(f)f()};
$('#sTipo').onchange=()=>{me.tipo=$('#sTipo').value;saveMe();head();renderAgora()};
$('#sEvento').onchange=()=>{me.evento=$('#sEvento').value.trim();saveMe();renderAgora()};

/* ---------- Som (sino) ---------- */
let ac=null,comp=null,somMudo=null;
/* WAV silencioso (0,2 s): tocar um áudio "de mídia" faz o iPhone usar o canal de música,
   que toca mesmo com o botão do silencioso ligado e sai no Bluetooth */
function wavSilencio(){const sr=8000,n=1600,b=new ArrayBuffer(44+n*2),v=new DataView(b),w=(o,t)=>[...t].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));
  w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);
  return URL.createObjectURL(new Blob([b],{type:'audio/wav'}))}
/* Como o som do app convive com a música de outro app (Spotify, YouTube):
   abaixa = abaixa a música só durante o sinal ("transient"); junto = toca por cima, sem mexer ("ambient");
   para = o som do app manda ("playback"; a música para). No iPhone isto depende da versão do sistema. */
const SESSAO={abaixa:'transient',junto:'ambient',para:'playback'};
function mixAtual(){try{return TC.mix||'abaixa'}catch(e){return 'abaixa'}}
let sessaoT=null;
function sessaoSom(tipo){try{if(navigator.audioSession&&navigator.audioSession.type!==tipo)navigator.audioSession.type=tipo}catch(e){}}
function sessaoBase(){const m=mixAtual();sessaoSom(m==='para'?'playback':'ambient')}
function sessaoSinal(){const m=mixAtual();sessaoSom(SESSAO[m]||'ambient');clearTimeout(sessaoT);if(m==='abaixa')sessaoT=setTimeout(sessaoBase,4000)}
function unlockAudio(){
  sessaoBase();
  const mix=mixAtual();
  try{if(mix==='para'){if(!somMudo){somMudo=new Audio(wavSilencio());somMudo.setAttribute('playsinline','');somMudo.loop=false}somMudo.currentTime=0;const p=somMudo.play();if(p&&p.catch)p.catch(()=>{})}}catch(e){}
  try{if(!ac||ac.state==='closed'){ac=new (window.AudioContext||window.webkitAudioContext)();comp=ac.createDynamicsCompressor();comp.threshold.value=-18;comp.ratio.value=6;const mg=ac.createGain();mg.gain.value=0.8;comp.connect(mg);mg.connect(ac.destination)}
    if(ac.state!=='running')ac.resume().catch(()=>{});
    const b=ac.createBuffer(1,1,22050),s=ac.createBufferSource();s.buffer=b;s.connect(ac.destination);s.start(0);}catch(e){}
}
/* antes de cada sinal: se o iPhone "pausou" o som (outro app, ligação, Bluetooth trocado), tenta voltar */
function acordarSom(){sessaoSinal();try{if(ac&&ac.state!=='running')ac.resume().catch(()=>{})}catch(e){}}
function tone(f,t0,dur,vol,type){acordarSom();const o=ac.createOscillator(),g=ac.createGain();o.type=type||'sine';o.frequency.value=f;
  g.gain.setValueAtTime(0.0001,t0);g.gain.exponentialRampToValueAtTime(vol,t0+0.008);g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);o.connect(g);g.connect(comp);o.start(t0);o.stop(t0+dur+0.05)}
function bell(n){ /* sino: parciais de sino com decaimento longo */
  if(!ac)return;n=n||1;const base=620,parts=[[0.5,.35,3.2],[1,1,2.6],[1.19,.55,2.0],[1.56,.45,1.6],[2,.5,1.3],[2.51,.3,1.0],[2.66,.25,.9],[3.01,.2,.7],[4.1,.12,.5]];
  for(let k=0;k<n;k++){const t0=ac.currentTime+0.02+k*0.75;parts.forEach(([r,v,d])=>tone(base*r,t0,d,v*0.45))}
}
/* Sinais no padrão dos cronômetros de luta (recriados, não copiados):
   contagem 3-2-1: bipe agudo curto (~1715 Hz, 0,2 s) a cada 1 s
   começo: sino de ringue batido 3 vezes
   fim: buzina contínua tipo placar de judô (~1000 Hz, quadrada, ~0,9 s) */
function bipeContagem(){if(!ac)return;const t0=ac.currentTime+0.01;tone(1715,t0,.22,.85,'sine');tone(3430,t0,.2,.12,'sine')}
function sinalInicio(){if(!ac)return;const P=[[1271,.5],[2251,1],[3355,.6],[4578,.4],[4967,.25],[5911,.2]];
  [0,.25,.5].forEach(d=>{const t0=ac.currentTime+0.02+d;P.forEach(([f,v])=>tone(f,t0,1.5,v*0.55,'sine'))})}
function sinalFim(){if(!ac)return;acordarSom();const t0=ac.currentTime+0.02,dur=0.9,o=ac.createOscillator(),g=ac.createGain();o.type='square';o.frequency.value=1000;
  g.gain.setValueAtTime(0.0001,t0);g.gain.exponentialRampToValueAtTime(0.7,t0+0.01);g.gain.setValueAtTime(0.7,t0+dur-0.03);g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
  o.connect(g);g.connect(comp);o.start(t0);o.stop(t0+dur+0.05)}
/* ---- Biblioteca de sons (o professor escolhe na aba Tempo) ---- */
function nota(f,t0,dur,vol,type){tone(f,t0,dur,vol,type)}
function plano(f,t0,dur,vol,type){acordarSom();const o=ac.createOscillator(),g=ac.createGain();o.type=type||'square';o.frequency.value=f;
  g.gain.setValueAtTime(0.0001,t0);g.gain.exponentialRampToValueAtTime(vol,t0+0.01);g.gain.setValueAtTime(vol,t0+dur-0.03);g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);o.connect(g);g.connect(comp);o.start(t0);o.stop(t0+dur+0.05);return o}
const SOM={
  /* RoLa: começo */
  ini:{
    sino:['Sino de ringue (3 batidas)',()=>sinalInicio()],
    apito:['Apito do juiz',()=>{const t=ac.currentTime+0.02;[0,.45].forEach(d=>{const o=plano(2900,t+d,.35,.5,'sine');const l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=28;lg.gain.value=180;l.connect(lg);lg.connect(o.frequency);l.start(t+d);l.stop(t+d+.4)})}],
    bipe:['Bipe longo agudo',()=>{const t=ac.currentTime+0.02;plano(1715,t,.8,.6,'square')}],
  },
  /* RoLa: fim */
  fim:{
    buzina:['Buzina de judô',()=>sinalFim()],
    gongo:['Gongo grave',()=>{const t=ac.currentTime+0.02;[[110,1],[164,.6],[232,.5],[311,.35],[402,.25],[530,.15]].forEach(([f,v])=>nota(f,t,3.5,v*0.7,'sine'))}],
    sirene:['Buzina dupla (3 toques)',()=>{const t=ac.currentTime+0.02;[0,.55,1.1].forEach(d=>{plano(220,t+d,.42,.45,'sawtooth');plano(277,t+d,.42,.35,'sawtooth')})}],
  },
  /* Aula (exercícios e posições): calmos, mas audíveis */
  aula:{
    carrilhao:['Carrilhão',
      ()=>{const t=ac.currentTime+0.02;[1047,1319,1568].forEach((f,i)=>{nota(f,t+i*.18,1.3,.45);nota(f*2,t+i*.18,.6,.08)})},
      ()=>{const t=ac.currentTime+0.02;[1568,1319,1047].forEach((f,i)=>{nota(f,t+i*.22,1.4,.45);nota(f*2,t+i*.22,.6,.08)})}],
    tigela:['Tigela',
      ()=>{const t=ac.currentTime+0.02;[[528,1],[1452,.35],[2700,.15]].forEach(([f,v])=>nota(f,t,3,v*0.6))},
      ()=>{const t=ac.currentTime+0.02;[0,1.2].forEach(d=>[[528,1],[1452,.35],[2700,.15]].forEach(([f,v])=>nota(f,t+d,2.6,v*0.6)))}],
    marimba:['Marimba',
      ()=>{const t=ac.currentTime+0.02;[[784,0],[1175,.2]].forEach(([f,d])=>{nota(f,t+d,.5,.6,'triangle');nota(f*4,t+d,.12,.12)})},
      ()=>{const t=ac.currentTime+0.02;[[1175,0],[784,.2]].forEach(([f,d])=>{nota(f,t+d,.6,.6,'triangle');nota(f*4,t+d,.12,.12)})}],
  }
};
function tocar(grupo,qual,fim){try{if(!ac)return;const g=SOM[grupo],it=g[qual]||g[Object.keys(g)[0]];(grupo==='aula'?(fim?it[2]:it[1]):it[1])()}catch(e){}}
const somIni=()=>tocar('ini',TC.somIni),somFim=()=>tocar('fim',TC.somFim),aulaIni=()=>tocar('aula',TC.somAula,false),aulaFim=()=>tocar('aula',TC.somAula,true);
/* Aviso visual em tela cheia (para quem não ouve) */
function flash(tipo){let el=document.getElementById('flashSinal');if(!el){el=document.createElement('div');el.id='flashSinal';document.body.appendChild(el)}
  el.className='';void el.offsetWidth;el.textContent=tipo==='ini'?'COMEÇA!':tipo==='fim'?'ACABOU!':tipo;el.className=(tipo==='ini'||tipo==='fim')?'fs-'+tipo:'fs-cd';el.onclick=()=>{el.className=''};
  clearTimeout(el._t);el._t=setTimeout(()=>{el.className=''},3500)}
function ding(){if(!ac)return;const t0=ac.currentTime+0.02;/* aviso 30 s: dois toques duplos, fortes */[0,.6].forEach(d=>{tone(1320,t0+d,.3,.85,'triangle');tone(1760,t0+d+.15,.35,.8,'triangle')})}
function beep(ok){try{if(ac){const t0=ac.currentTime+0.01;ok?tone(1250,t0,.18,.6,'sine'):(tone(330,t0,.25,.6,'square'),tone(260,t0+.28,.3,.6,'square'))}}catch(e){}
  try{navigator.vibrate&&navigator.vibrate(ok?120:[80,60,80])}catch(e){}}

/* ---------- Tela acesa ---------- */
let wl=null,wlWant=0;
async function awake(on){wlWant=Math.max(0,wlWant+(on?1:-1));
  try{if(wlWant>0&&!wl&&navigator.wakeLock){wl=await navigator.wakeLock.request('screen');wl.addEventListener('release',()=>{wl=null})}
      else if(wlWant===0&&wl){await wl.release();wl=null}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&wlWant>0&&!wl&&navigator.wakeLock)navigator.wakeLock.request('screen').then(w=>{wl=w;w.addEventListener('release',()=>{wl=null})}).catch(()=>{})});

/* ---------- Registro de presença ---------- */
function registrar(num){
  if(!me.dojo){$('#res').innerHTML='<div class="msg wa">Escolha o dojo de hoje em Ajustes antes de ler.</div>';beep(false);return}
  const a=D.alunos.find(x=>x.num===num);
  if(!a){$('#res').innerHTML=`<div class="msg wa">Cartão nº ${esc(pad(num))} não está cadastrado neste celular.</div>`;beep(false);return}
  const s=sessao();
  const hoje=D.checks.find(c=>c.sid===a.id&&c.dojo===me.dojo&&(c.tipo||'aula')===s.tipo&&(c.evento||'')===s.evento&&dayKey(c.ts)===dayKey(Date.now()));
  if(hoje){mostrar(a,'Já registrado hoje às '+hm(hoje.ts),false);beep(false);renderAgora();return}
  D.checks.push({id:uid(),sid:a.id,dojo:me.dojo,ts:Date.now(),por:me.nome||'',tipo:s.tipo,evento:s.evento});
  if(save()){mostrar(a,(s.tipo==='aula'?'Presença registrada':TIPOS[s.tipo]+': presença registrada'),true);beep(true);
    const b=$('#camBox');if(b){b.classList.remove('flash');void b.offsetWidth;b.classList.add('flash')}renderAgora()}
}
function mostrar(a,titulo,novo){
  const n=desdeGrau(a),m=meta(a),falta=Math.max(0,m-n);
  $('#res').innerHTML=`<div class="res"><div class="hd ${novo?'ok':'wa'}">${novo?'✓':'!'} ${esc(titulo)}</div><div class="bd">
  <div class="muted">${esc(me.dojo)} · ${hm(Date.now())} · Nº ${esc(pad(a.num))}</div>
  ${fotoHTML(a,'fotoG')}${diasNiver(a)===0?`<div class="niver">🎂 Hoje é aniversário! ${idade(a)} anos</div>`:''}<h3 class="nm">${esc(a.nome)}</h3>
  <div>${idTxt(a)}${a.cat==='kids'?'Criança':'Adulto'}${a.dojo!==me.dojo?' · <span class="pill wa">Visitante de '+esc(a.dojo)+'</span>':''}</div>${beltBar(a)}${cuidHTML(a)}
  <div>Faixa ${esc(a.faixa)} · ${esc(a.graus)} grau(s)</div>
  <div class="muted">Responsável: ${esc(a.prof)} · ${esc(a.dojo)}</div>
  <div class="prog"><i style="width:${Math.min(100,n*100/m)}%"></i></div>
  <div><b>${n} de ${m}</b> treinos para o próximo grau${falta?' · faltam '+falta:' · <span class="pill wa">Pronto para o grau</span>'}</div>
  <div class="muted">Onde treina: ${onde(a)}</div>${pag(a)}</div></div>`;
}
function renderAgora(){
  const s=sessao();
  const l=D.checks.filter(c=>c.dojo===me.dojo&&(c.tipo||'aula')===s.tipo&&(c.evento||'')===s.evento&&dayKey(c.ts)===dayKey(Date.now())).sort((x,y)=>y.ts-x.ts);
  const al=l.map(c=>({c,a:byId(c.sid)})).filter(x=>x.a);
  const k=al.filter(x=>x.a.cat==='kids').length;
  $('#agora').innerHTML=`<h3 class="h3">Na aula agora${s.tipo!=='aula'?' · '+esc(s.evento):''}</h3>
  <div class="cnt"><span><b>${al.length}</b> total</span><span><b>${k}</b> crianças</span><span><b>${al.length-k}</b> adultos</span></div>
  ${al.length?al.map(({c,a})=>`<div class="li" data-id="${esc(a.id)}" role="button" tabindex="0"><span class="sw" style="background:${COR[a.faixa]}"></span><div><div class="n">${a.cuidado?'⚠️ ':''}${esc(a.nome)}</div><div class="muted">${esc(a.faixa)} · ${esc(a.dojo)}${a.cuidado?' · atenção no treino':''}</div></div><div class="r">${hm(c.ts)}</div></div>`).join(''):'<p class="muted">Ninguém registrado ainda nesta aula.</p>'}`;
  document.querySelectorAll('#agora .li').forEach(el=>el.onclick=()=>abrir(el.dataset.id));
}
function lerTexto(t){const m=/(?:EQ-|#a)(\d+)\s*$/.exec(String(t||'').trim());return m?parseInt(m[1],10):null}
$('#numBtn').onclick=()=>{const v=parseInt($('#numIn').value,10);if(v>0){unlockAudio();registrar(v);$('#numIn').value=''}};
$('#numIn').onkeydown=e=>{if(e.key==='Enter')$('#numBtn').click()};

/* ---------- Câmera ao vivo ---------- */
let stream=null,timer=null,det=null,last={n:null,t:0},busy=false,torchOn=false;
const video=$('#video'),cv=document.createElement('canvas'),cx=cv.getContext('2d',{willReadFrequently:true});
async function startCam(){
  unlockAudio();
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){toast('Este navegador não abre a câmera. Use o Safari (iPhone) ou o Chrome (Android).',true);return}
  try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:960}},audio:false})}
  catch(e){toast('Sem permissão para a câmera. Libere a câmera para este app nos ajustes do celular.',true);return}
  video.srcObject=stream;$('#camOff').classList.add('hidden');$('#camOn').classList.remove('hidden');
  try{await video.play()}catch(e){}
  const tr=stream.getVideoTracks()[0];
  try{const cap=tr.getCapabilities&&tr.getCapabilities();$('#torch').classList.toggle('hidden',!(cap&&cap.torch))}catch(e){}
  if(!det&&'BarcodeDetector' in window){try{const f=await BarcodeDetector.getSupportedFormats();if(f.includes('qr_code'))det=new BarcodeDetector({formats:['qr_code']})}catch(e){det=null}}
  clearInterval(timer);timer=setInterval(scan,130);awake(true);
}
function stopCam(){if(!stream&&!timer)return;clearInterval(timer);timer=null;if(stream){stream.getTracks().forEach(t=>t.stop());stream=null;awake(false)}video.srcObject=null;
  $('#camOn').classList.add('hidden');$('#camOff').classList.remove('hidden');torchOn=false}
async function scan(){
  if(busy||!stream||video.readyState<2)return;busy=true;
  try{
    let txt=null;
    if(det){const r=await det.detect(video);if(r&&r[0])txt=r[0].rawValue}
    else{const w=video.videoWidth,h=video.videoHeight;if(w){const k=Math.min(1,720/Math.max(w,h));cv.width=w*k|0;cv.height=h*k|0;
      cx.drawImage(video,0,0,cv.width,cv.height);const d=cx.getImageData(0,0,cv.width,cv.height);const r=jsQR(d.data,cv.width,cv.height,{inversionAttempts:'dontInvert'});if(r)txt=r.data}}
    if(txt){const n=lerTexto(txt);
      if(n===null)$('#camSt').textContent='Este QR não é um cartão da equipe';
      else if(!(n===last.n&&Date.now()-last.t<5000)){last={n,t:Date.now()};registrar(n);$('#camSt').textContent='Lido nº '+pad(n)+' · pode ler o próximo'}}
  }catch(e){}
  busy=false;
}
$('#torch').onclick=async()=>{try{torchOn=!torchOn;await stream.getVideoTracks()[0].applyConstraints({advanced:[{torch:torchOn}]})}catch(e){}};
$('#startCam').onclick=startCam;$('#stopCam').onclick=stopCam;
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopCam();else acordarSom()});

/* ---------- Alunos ---------- */
let VISTA='nome';try{VISTA=localStorage.getItem('eo_vista')||'nome'}catch(e){}
const ORDEM_FX=[...FAIXAS.kids.map(f=>'kids|'+f),...FAIXAS.adulto.map(f=>'adulto|'+f)];
function liHTML(a){return `<div class="li" data-id="${esc(a.id)}" tabindex="0" role="button">${a.foto?`<img class="av" src="${a.foto}" alt="" style="border-color:${COR[a.faixa]||'#ccc'}">`:`<span class="sw" style="background:${COR[a.faixa]||'#ccc'}"></span>`}
  <div><div class="n">${esc(a.nome)}</div><div class="muted">Nº ${esc(pad(a.num))} · ${VISTA==='dojo'?esc(a.faixa)+(a.graus?' · '+a.graus+' grau(s)':''):esc(a.dojo)}</div></div>
  <div class="r">${desdeGrau(a)}/${meta(a)}<br>${a.cuidado&&temContato(a)?'<span class="pill wa" title="Atenção no treino">⚠️</span> ':''}${diasNiver(a)===0&&temContato(a)?'<span class="pill">🎂 Hoje</span> ':''}${pronto(a)?'<span class="pill wa">Grau</span>':sumido(a)?'<span class="pill wa">Sumido</span>':''}</div></div>`}
function grupoHTML(tit,cor,l){return `<div class="grp"><div class="grpT">${cor?`<span class="sw" style="background:${cor}"></span>`:''}<b>${tit}</b><span class="muted">${l.length}</span></div>${l.map(liHTML).join('')}</div>`}
function passos(){const p1=D.cfg.dojos.length>0,p2=!!(me.nome&&me.dojo),p3=D.alunos.some(a=>!a.ex);
  if(p1&&p2&&p3){$('#passos').innerHTML='';return}
  const it=(ok,n,t,btn,acao)=>`<div class="passo${ok?' ok':''}"><span class="pn">${ok?'✓':n}</span><span>${t}</span>${ok?'':`<button class="btn sm dk" data-passo="${acao}">${btn}</button>`}</div>`;
  $('#passos').innerHTML=`<div class="card mt"><h3 class="h3">Primeiros passos</h3>${it(p1,1,'Cadastrar os dojos da equipe','Abrir','cfg')}${it(p2,2,'Seu nome e o dojo de hoje','Abrir','cfg')}${it(p3,3,'Cadastrar o primeiro aluno','Cadastrar','novo')}</div>`;
  document.querySelectorAll('[data-passo]').forEach(b=>b.onclick=()=>b.dataset.passo==='novo'?$('#novoBtn').click():nav('config'))}
document.querySelectorAll('#vista button').forEach(b=>b.onclick=()=>{VISTA=b.dataset.v;try{localStorage.setItem('eo_vista',VISTA)}catch(e){}renderLista()});
function renderLista(){
  passos();document.querySelectorAll('#vista button').forEach(b=>b.setAttribute('aria-selected',b.dataset.v===VISTA));
  opts($('#fDojo'),D.cfg.dojos,$('#fDojo').value,'Todos os dojos');
  const q=norm($('#busca').value),fd=$('#fDojo').value,qn=parseInt(q,10);
  const l=D.alunos.filter(a=>(!fd||a.dojo===fd)&&(!q||norm(a.nome).includes(q)||a.num===qn)).sort((x,y)=>x.nome.localeCompare(y.nome,'pt'));
  let html='';
  if(VISTA==='faixa'){ // por faixa; dentro da faixa, os mais novos primeiro (sem data de nascimento vão para o fim)
    ORDEM_FX.forEach(key=>{const [cat,fx]=key.split('|');const g=l.filter(a=>a.cat===cat&&a.faixa===fx).sort((x,y)=>(y.nasc||-1e15)-(x.nasc||-1e15)||x.nome.localeCompare(y.nome,'pt'));
      if(g.length)html+=grupoHTML(esc(fx)+' · '+(cat==='kids'?'Crianças':'Adultos'),COR[fx],g)});
  }else if(VISTA==='dojo'){
    const ds=[...D.cfg.dojos,...new Set(l.map(a=>a.dojo).filter(d=>!D.cfg.dojos.includes(d)))];
    ds.forEach(d=>{const g=l.filter(a=>a.dojo===d);if(g.length)html+=grupoHTML(esc(d||'Sem dojo'),'',g)});
  }else html=l.map(liHTML).join('');
  $('#lista').innerHTML=l.length?html
  :`<p class="muted" style="padding:10px 4px">${D.alunos.length?'Nenhum aluno encontrado.':'Nenhum aluno ainda. Toque em “+ Novo aluno”.'}</p>`;
  document.querySelectorAll('#lista .li').forEach(el=>{el.onclick=()=>abrir(el.dataset.id);el.onkeydown=e=>{if(e.key==='Enter')abrir(el.dataset.id)}});
}
$('#busca').oninput=renderLista;$('#fDojo').onchange=renderLista;

let editId=null,fotoNova=undefined;
/* Foto: recorta 4:5 no centro, reduz para 300x375 e salva como JPEG leve (sem GPS/EXIF) */
function reduzirFoto(file){return new Promise((ok,er)=>{const img=new Image(),url=URL.createObjectURL(file);
  img.onload=()=>{try{const W=300,H=375,r=W/H;let sw=img.naturalWidth,sh=img.naturalHeight,sx=0,sy=0;
    if(sw/sh>r){const nw=sh*r;sx=(sw-nw)/2;sw=nw}else{const nh=sw/r;sy=Math.max(0,(sh-nh)*0.25);sh=nh}
    const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(img,sx,sy,sw,sh,0,0,W,H);
    let q=0.72,d=c.toDataURL('image/jpeg',q);while(d.length>40000&&q>0.4){q-=0.08;d=c.toDataURL('image/jpeg',q)}
    URL.revokeObjectURL(url);ok(d)}catch(e){er(e)}};
  img.onerror=()=>{URL.revokeObjectURL(url);er(new Error('img'))};img.src=url})}
function fotoPrev(d){$('#nFotoPrev').innerHTML=d?`<img src="${d}" alt="Foto do aluno">`:'Sem foto';$('#nFotoDel').classList.toggle('hidden',!d)}
$('#nFoto').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{fotoNova=await reduzirFoto(f);fotoPrev(fotoNova);toast('Foto pronta: '+Math.round(fotoNova.length*0.75/1024)+' KB')}catch(x){toast('Não consegui ler essa foto. Tente outra.',true)}e.target.value=''};
$('#nFotoDel').onclick=()=>{fotoNova=null;fotoPrev(null)};
function idade(a){if(!a.nasc)return null;const n=new Date(a.nasc),h=new Date();let i=h.getFullYear()-n.getFullYear();if(h.getMonth()<n.getMonth()||(h.getMonth()===n.getMonth()&&h.getDate()<n.getDate()))i--;return i>=0&&i<120?i:null}
/* dias até o próximo aniversário (0 = hoje); null sem data */
function diasNiver(a){if(!a.nasc)return null;const n=new Date(a.nasc),h=new Date();const hoje=new Date(h.getFullYear(),h.getMonth(),h.getDate());
  let p=new Date(h.getFullYear(),n.getMonth(),n.getDate());if(p<hoje)p=new Date(h.getFullYear()+1,n.getMonth(),n.getDate());return Math.round((p-hoje)/DAY)}
/* Categorias de competição (padrão IBJJF/CBJJ). A idade de competição é a idade que o aluno faz no ano (ano atual − ano de nascimento).
   Pesos: limites COM kimono, adulto/master e juvenil. Crianças: o peso varia por evento, então não calculamos. Sempre conferir a tabela do campeonato. */
function idadeComp(a){return a.nasc?new Date().getFullYear()-new Date(a.nasc).getFullYear():null}
function catIdade(a){const i=idadeComp(a);if(i===null)return null;
  if(i<4)return 'Abaixo da idade de competição';
  const k=[['Pré-Mirim',4],['Mirim',7],['Infantil',10],['Infanto-Juvenil',13]];
  for(const [n,ini] of k)if(i<ini+3)return n+' '+(i-ini+1);
  if(i<18)return 'Juvenil '+(i-15);if(i<30)return 'Adulto';
  const m=[30,36,41,46,51,56,61];let t=1;m.forEach((x,j)=>{if(i>=x)t=j+1});return 'Master '+t}
const PESOS={
  M:{ad:[57.5,64,70,76,82.3,88.3,94.3,100.5],ju:[53.5,58.5,64,69,74,79.3,84.3,89.3]},
  F:{ad:[48.5,53.5,58.5,64,69,74,79.3],ju:[44.3,48.3,52.5,56.5,60.5,65,69]}};
const NOMES_PESO=['Galo','Pluma','Pena','Leve','Médio','Meio-Pesado','Pesado','Super-Pesado','Pesadíssimo'];
function catPeso(a){const p=parseFloat(a.peso),i=idadeComp(a);if(!p||i===null)return null;
  if(i<16)return 'peso: ver a tabela do campeonato (criança)';
  if(!a.sexo||!PESOS[a.sexo])return 'marque o sexo para calcular o peso';
  const t=PESOS[a.sexo][i<18?'ju':'ad'];let k=t.findIndex(x=>p<=x);
  if(k<0)return (a.sexo==='F'&&i>=18?'Super-Pesado':NOMES_PESO[t.length])+' (acima de '+String(t[t.length-1]).replace('.',',')+' kg)';
  return NOMES_PESO[k]+' (até '+String(t[k]).replace('.',',')+' kg)'}
function catBox(a){if(!temContato(a))return '';const i=idade(a);if(i===null)return '';
  const ci=catIdade(a),cp=catPeso(a),ano=new Date().getFullYear();
  return `<div class="idBox"><div class="idN">${i}<small> anos</small></div><div class="idC"><b>${esc(ci)}</b><span>Faixa ${esc(a.faixa)}${a.sexo?' · '+(a.sexo==='F'?'Feminino':'Masculino'):''}</span>${a.peso?`<span>${esc(String(a.peso).replace('.',','))} kg${a.pesoEm?' em '+dmy(a.pesoEm):''} · ${esc(cp)}</span>`:'<span class="muted">Sem peso anotado</span>'}<span class="muted" style="font-size:12px">Categoria de competição ${ano} (estimativa: confira a tabela do evento)</span></div></div>`}
function cuidHTML(a){return a.cuidado?`<div class="cuid"><b>⚠️ Atenção no treino</b><div>${esc(a.cuidado)}</div></div>`:''}
function idTxt(a){const i=idade(a);return i===null?'':i+' anos · '}
function fotoHTML(a,cls){return a.foto?`<img class="${cls}" src="${a.foto}" alt="Foto de ${esc(a.nome)}">`:''}
function formNovo(a){
  editId=a?a.id:null;$('#novoT').textContent=a?'Editar aluno':'Novo aluno';
  opts($('#nDojo'),D.cfg.dojos,a?a.dojo:me.dojo);
  $('#nCat').value=a?a.cat:'kids';opts($('#nFaixa'),FAIXAS[$('#nCat').value],a?a.faixa:'Branca');
  fotoNova=undefined;fotoPrev(a&&a.foto);$('#nNasc').value=a&&a.nasc?isoDay(a.nasc):'';
  $('#nNome').value=a?a.nome:'';$('#nGraus').value=a?a.graus:0;$('#nPag').value=a?a.pag:'dia';$('#nProf').value=a?a.prof:me.nome;$('#nCont').value=a?a.cont||'':'';$('#nEmNome').value=a?a.emNome||'':'';$('#nSexo').value=a&&a.sexo||'';$('#nPeso').value=a&&a.peso?a.peso:'';$('#nEmTel').value=a?a.emTel||'':'';$('#nCuidOk').checked=!!(a&&a.cuidadoOk);$('#nCuid').value=a?a.cuidado||'':'';$('#nCuid').disabled=!$('#nCuidOk').checked;
  $('#nFaixaDesde').value=isoDay(a&&a.faixaDesde?a.faixaDesde:Date.now());
  $('#nBDe').value=a&&a.bolsaDesde?isoDay(a.bolsaDesde):isoDay(Date.now());$('#nBAte').value=a&&a.bolsaAte?isoDay(a.bolsaAte):'';$('#nBMot').value=a?a.bolsaMotivo||'':'';
  $('#bolsaBox').classList.toggle('hidden',$('#nPag').value!=='bolsa');
  catTxt();$('#fNovo .mais').open=!!(a&&a.pag==='bolsa');
  $('#profs').innerHTML=[...new Set([...D.alunos.map(x=>x.prof),...D.cfg.cred].filter(Boolean))].map(p=>`<option value="${esc(p)}">`).join('');
  nav('novo');
}
function catTxt(){const n=$('#nNasc').value;let t='Categoria: '+($('#nCat').value==='kids'?'Criança':'Adulto');
  if(n){const i=idade({nasc:new Date(n+'T12:00').getTime()});if(i!==null)t=i+' anos · '+t+' (automática pela idade)'}$('#nCatTxt').textContent=t}
$('#nCat').onchange=()=>{opts($('#nFaixa'),FAIXAS[$('#nCat').value],'Branca');catTxt()};
/* Categoria automática: até 15 anos = Criança, 16 ou mais = Adulto (pode mudar em "Mais detalhes") */
$('#nNasc').onchange=()=>{const n=$('#nNasc').value;if(n){const i=idade({nasc:new Date(n+'T12:00').getTime()});if(i!==null){const c=i<16?'kids':'adulto';if($('#nCat').value!==c){const fx=$('#nFaixa').value;$('#nCat').value=c;opts($('#nFaixa'),FAIXAS[c],FAIXAS[c].includes(fx)?fx:'Branca')}}}catTxt()};
$('#nCuidOk').onchange=()=>{$('#nCuid').disabled=!$('#nCuidOk').checked;if(!$('#nCuidOk').checked&&$('#nCuid').value.trim())toast('Sem autorização, os cuidados não serão salvos.',true)};
$('#nPag').onchange=()=>$('#bolsaBox').classList.toggle('hidden',$('#nPag').value!=='bolsa');
$('#novoBtn').onclick=()=>{if(!D.cfg.dojos.length){nav('config');toast('Primeiro passo: cadastre os dojos da equipe.',true);return}formNovo(null)};
$('#cancelNovo').onclick=()=>editId?abrir(editId):nav('alunos');
$('#fNovo').onsubmit=e=>{
  e.preventDefault();
  const nome=$('#nNome').value.trim();if(!nome)return;
  const base=editId?byId(editId):{id:uid(),num:D.alunos.reduce((m,x)=>Math.max(m,x.num),0)+1,criado:Date.now(),ultimoGrau:0};
  const fd=$('#nFaixaDesde').value?new Date($('#nFaixaDesde').value+'T12:00').getTime():Date.now();
  const day=v=>v?new Date(v+'T12:00').getTime():0;
  const a={...base,nome,cat:$('#nCat').value,faixa:$('#nFaixa').value,graus:+$('#nGraus').value,pag:$('#nPag').value,dojo:$('#nDojo').value,prof:$('#nProf').value.trim()||me.nome||'',cont:$('#nCont').value.trim(),faixaDesde:fd,upd:Date.now()};
  a.nasc=day($('#nNasc').value)||0;{const sx=$('#nSexo').value;if(sx)a.sexo=sx;else delete a.sexo;const pe=parseFloat(String($('#nPeso').value).replace(',','.'));if(pe>0){a.peso=Math.round(pe*10)/10;a.pesoEm=(base.peso===a.peso&&base.pesoEm)?base.pesoEm:Date.now()}else{delete a.peso;delete a.pesoEm}}a.emNome=$('#nEmNome').value.trim();a.emTel=$('#nEmTel').value.trim();{const cu=$('#nCuid').value.trim();if($('#nCuidOk').checked&&cu){a.cuidado=cu;a.cuidadoOk=(base.cuidadoOk&&base.cuidado)?base.cuidadoOk:Date.now()}else{delete a.cuidado;delete a.cuidadoOk}}if(fotoNova!==undefined){if(fotoNova)a.foto=fotoNova;else delete a.foto}
  if(a.pag==='bolsa'){a.bolsaDesde=day($('#nBDe').value)||Date.now();a.bolsaAte=day($('#nBAte').value);a.bolsaMotivo=$('#nBMot').value.trim()}
  const i=D.alunos.findIndex(x=>x.id===a.id);if(i>=0)D.alunos[i]=a;else D.alunos.push(a);
  if(save())abrir(a.id,editId?'Dados atualizados.':'Cadastro salvo. O cartão está pronto abaixo.');
};

/* ---------- Cartão ---------- */
function rr(x,X,Y,W,H,R){x.beginPath();x.moveTo(X+R,Y);x.arcTo(X+W,Y,X+W,Y+H,R);x.arcTo(X+W,Y+H,X,Y+H,R);x.arcTo(X,Y+H,X,Y,R);x.arcTo(X,Y,X+W,Y,R);x.closePath()}
/* Cartão no tamanho de cartão de crédito (85,6 × 54 mm).
   estilo 'escuro' = fundo escuro (mais bonito); 'eco' = fundo branco (gasta bem menos tinta). */
function desenharCartao(a,op){op=op||{};const eco=op.estilo==='eco';
  const q=qrcode(0,'M');q.addData('EQ-'+pad(a.num));q.make();const mc=q.getModuleCount();
  const c=document.createElement('canvas');c.width=1012;c.height=638;const x=c.getContext('2d');
  if(eco){x.fillStyle='#FFFFFF';x.fillRect(0,0,1012,638)}
  else{x.fillStyle='#0B0D11';x.fillRect(0,0,1012,638);const g=x.createLinearGradient(0,0,1012,638);g.addColorStop(0,'#1A1F29');g.addColorStop(1,'#0B0D11');x.fillStyle=g;x.fillRect(0,0,1012,638)}
  const cor1=eco?'#111111':'#F6F4EF',cor2=eco?'#555555':'#A9AFBA',corD=eco?'#B3262D':'#E8B84A';
  let tx=44;
  if(logoImg&&logoImg.width){const h=96,w=Math.min(200,logoImg.width*h/logoImg.height);x.drawImage(logoImg,40,26,w,h);tx=40+w+22}
  x.fillStyle=cor1;x.font='46px "Archivo Black", "Arial Black", Arial';x.textBaseline='middle';
  let nome=D.cfg.equipe||'OGAWA JIU-JITSU';while(x.measureText(nome).width>1012-tx-40&&nome.length>4)nome=nome.slice(0,-1);x.fillText(nome,tx,74);
  x.fillStyle='#FFFFFF';rr(x,40,160,410,410,22);x.fill();if(eco){x.strokeStyle='#DDDDDD';x.lineWidth=3;rr(x,40,160,410,410,22);x.stroke()}
  const s=Math.floor(300/mc),o=Math.round(40+(410-s*mc)/2),oy=Math.round(160+(410-s*mc)/2);x.fillStyle='#000';
  for(let r=0;r<mc;r++)for(let k=0;k<mc;k++)if(q.isDark(r,k))x.fillRect(o+k*s,oy+r*s,s,s);
  x.textBaseline='alphabetic';
  x.fillStyle=cor2;x.font='30px "DM Sans", Arial';x.fillText('Nº do aluno',496,op.nome?220:250);
  x.fillStyle=cor1;x.font='124px "Archivo Black", "Arial Black", Arial';x.fillText(pad(a.num),486,op.nome?350:386);
  let y=460;
  if(op.nome){const pn=String(a.nome||'').trim().split(/\s+/)[0]||'';x.fillStyle=cor1;x.font='bold 40px "DM Sans", Arial';let t=pn;while(x.measureText(t).width>480&&t.length>2)t=t.slice(0,-1);x.fillText(t,496,420);y=478}
  x.fillStyle=corD;x.font='bold 26px "DM Sans", Arial';x.fillText('Apresente ao professor',496,y);
  x.fillStyle=cor2;x.font='26px "DM Sans", Arial';x.fillText('antes de entrar no tatame.',496,y+36);
  x.fillStyle=eco?'#EEEEEE':'#111';x.fillRect(0,600,1012,38);x.fillStyle='#C62F26';x.fillRect(760,600,170,38);
  return c;
}
function baixar(blob,nome){
  try{const f=new File([blob],nome,{type:blob.type});
    if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f]}).catch(()=>{});return}}catch(e){}
  const u=URL.createObjectURL(blob),l=document.createElement('a');l.href=u;l.download=nome;document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),3000);
}

/* ---------- Ficha do aluno ---------- */
let atualAnt='alunos';
function abrir(id,aviso){
  const a=byId(id);if(!a)return nav('alunos');
  const h=treinos(a).sort((x,y)=>y.ts-x.ts),n=desdeGrau(a),m=meta(a),fx=FAIXAS[a.cat],ult=+a.graus>=4;
  const pend=D.part.filter(p=>p.alunos.includes(a.id)&&!partOk(p)&&p.status!=='recusado');
  const v=$('#v-aluno');
  v.innerHTML=`<button class="btn alt sm" id="back">← Voltar</button>
  ${aviso?`<div class="msg ok mt">${esc(aviso)}</div>`:''}
  <div class="card mt">${fotoHTML(a,'fotoG')}<div class="muted">Nº ${esc(pad(a.num))} · ${a.cat==='kids'?'Criança':'Adulto'}</div><h2 style="font-size:28px;margin:4px 0">${esc(a.nome)}</h2>${catBox(a)}${temContato(a)?cuidHTML(a):''}${(()=>{if(!temContato(a))return '';const dn=diasNiver(a);return dn===0?'<div class="niver">🎂 Hoje é aniversário! '+idade(a)+' anos</div>':a.nasc?'<div class="muted">Aniversário: '+new Date(a.nasc).getDate()+'/'+(new Date(a.nasc).getMonth()+1)+(dn<=7?' · em '+dn+' dia(s)':'')+'</div>':''})()}${beltBar(a)}
  <div>Faixa ${esc(a.faixa)} · ${esc(a.graus)} grau(s)${a.faixaDesde?' · nesta faixa desde '+dmy(a.faixaDesde):''}</div>
  <div class="muted">Responsável: ${esc(a.prof)} · ${esc(a.dojo)}${a.cont&&temContato(a)?' · '+esc(a.cont):''}</div>
  <div class="prog"><i style="width:${Math.min(100,n*100/m)}%"></i></div><div><b>${n} de ${m}</b> treinos desde o último grau</div>
  ${pend.length?`<div class="muted">+ ${pend.length} aula(s) particular(es) aguardando aprovação</div>`:''}
  <div class="muted">Onde treina: ${onde(a)}</div>${pag(a)}
  <div class="muted">Último treino: <b>${ultimo(a)?haDias(semTreino(a))+' ('+dmy(ultimo(a))+')':'nenhum ainda'}</b>${sumido(a)?' · <span class="pill wa">Sumido</span>':inativo(a)?' · <span class="pill wa">Inativo</span>':''}</div>
  ${a.motivo?`<div class="muted">Motivo de ausência anotado: ${esc(a.motivo)}</div>`:''}
  ${a.pag==='bolsa'&&verTudo(a)?`<div class="muted">Bolsa desde ${a.bolsaDesde?dmy(a.bolsaDesde):'—'}${a.bolsaAte?' até '+dmy(a.bolsaAte):''}${a.bolsaMotivo?' · '+esc(a.bolsaMotivo):''}</div>`:''}
  ${a.cont&&temContato(a)&&telLink(a.cont)?`<a class="btn dk" href="${telLink(a.cont)}">Ligar para ${esc(a.cont)}</a>`:''}
  ${!temContato(a)?'<p class="muted">🔒 Telefones, aniversário e cuidados aparecem só para a direção, o professor responsável e quem já deu aula para este aluno.</p>':''}
  ${a.emTel&&temContato(a)?`<div class="emgBox"><b>🚨 Emergência</b><div>${esc(a.emNome||'Responsável')} · ${esc(a.emTel)}</div>${telLink(a.emTel)?`<a class="btn" href="${telLink(a.emTel)}">Ligar para emergência</a>`:''}</div>`:''}
  ${pronto(a)&&me.papel!=='outro'?`<button class="btn" id="grau">${ult?'Trocar para a próxima faixa':'Dar o '+(+a.graus+1)+'º grau'}</button>${ult?'<p class="muted">Confira o tempo mínimo na faixa (regras da IBJJF) antes de trocar.</p>':''}`:''}
  ${me.papel!=='outro'?'<button class="btn alt" id="edit">Editar dados</button>':''}</div>
  <div class="card"><h3 class="h3">Cartão</h3><img class="cimg" id="cimg" alt="Cartão com QR Code do aluno nº ${esc(pad(a.num))}">
  <button class="btn dk" id="dl">Salvar imagem do cartão</button></div>
  ${medalhas(a).length?`<div class="card"><h3 class="h3">Campeonatos (${medalhas(a).length})</h3>${medalhas(a).map(c=>`<div class="hist"><div><span>${esc(dmy(c.ts))} · ${esc(c.nome)}${c.catg?' · '+esc(c.catg):''}</span><b>${esc(MED[c.res]||c.res)}</b></div></div>`).join('')}</div>`:''}
  <div class="card"><h3 class="h3">Treinos (${h.length})</h3><div class="hist">${h.slice(0,50).map(c=>`<div><span>${esc(dmy(c.ts)+' '+hm(c.ts))}</span><span>${esc(c.tipo==='aula'?c.dojo:TIPOS[c.tipo]+(c.evento?' · '+c.evento:'')+(c.tipo!=='particular'?' · '+c.dojo:''))}</span>${c.src==='c'&&me.papel!=='outro'?`<button data-c="${esc(c.id)}" aria-label="Apagar este treino">Apagar</button>`:''}</div>`).join('')||'<p class="muted">Nenhum treino ainda.</p>'}</div></div>
  ${me.papel==='lider'?'<button class="btn alt" id="del">Excluir aluno</button>':''}`;
  if(atual!=='aluno')atualAnt=['novo','part','print'].includes(atual)?'alunos':atual;
  nav('aluno');
  const c=desenharCartao(a);$('#cimg').src=c.toDataURL('image/png');
  $('#dl').onclick=()=>c.toBlob(b=>b&&baixar(b,'cartao-'+pad(a.num)+'.png'),'image/png');
  $('#back').onclick=()=>nav(atualAnt||'alunos');
  const ed=$('#edit');if(ed)ed.onclick=()=>formNovo(a);
  v.querySelectorAll('.hist button').forEach(b=>b.onclick=()=>ask('Apagar este treino?',()=>{D.checks=D.checks.filter(x=>x.id!==b.dataset.c);save();abrir(a.id)}));
  const dl=$('#del');if(dl)dl.onclick=()=>ask('Excluir '+a.nome+' e todo o histórico de treinos?',()=>{D.alunos=D.alunos.filter(x=>x.id!==a.id);D.checks=D.checks.filter(x=>x.sid!==a.id);D.part.forEach(p=>p.alunos=p.alunos.filter(s=>s!==a.id));save();nav('alunos')});
  const g=$('#grau');if(g)g.onclick=()=>ask(ult?'Confirmar troca de faixa de '+a.nome+'?':'Confirmar o '+(+a.graus+1)+'º grau de '+a.nome+'?',()=>{
    const b={...a,ultimoGrau:Date.now(),upd:Date.now()};
    if(ult){const i=fx.indexOf(a.faixa);if(i<fx.length-1){b.faixa=fx[i+1];b.graus=0;b.faixaDesde=Date.now()}}else b.graus=+a.graus+1;
    D.alunos[D.alunos.findIndex(x=>x.id===a.id)]=b;if(save())abrir(a.id,ult?'Nova faixa: '+b.faixa+'.':'Grau registrado.');
  });
}

/* ---------- Aula particular ---------- */
function credenciado(){return D.cfg.cred.some(p=>norm(p)===norm(me.nome))}
$('#partBtn').onclick=()=>{
  if(!me.nome){nav('config');toast('Coloque o seu nome em Ajustes.',true);return}
  if(!credenciado()){toast('Só professores credenciados registram aula particular. O administrador inclui o nome em Ajustes → Equipe.',true);return}
  if(!D.alunos.length){toast('Cadastre os alunos primeiro.',true);return}
  const now=new Date();$('#pData').value=isoDay(now);$('#pHora').value=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');$('#pDur').value=60;$('#pTec').value='';
  $('#partProf').textContent='Professor: '+me.nome;
  $('#partNota').textContent=D.cfg.aprov?'A aula conta como treino depois da aprovação de um administrador.':'A aula conta como treino assim que for registrada.';
  $('#pAlunos').innerHTML=D.alunos.slice().sort((x,y)=>x.nome.localeCompare(y.nome,'pt')).map(a=>`<label><input type="checkbox" value="${esc(a.id)}"> ${esc(a.nome)} <span class="muted">· Nº ${esc(pad(a.num))}</span></label>`).join('');
  nav('part');
};
$('#cancelPart').onclick=()=>nav('alunos');
$('#fPart').onsubmit=e=>{
  e.preventDefault();
  const ids=[...document.querySelectorAll('#pAlunos input:checked')].map(i=>i.value);
  if(!ids.length){toast('Marque pelo menos um aluno.',true);return}
  const dur=parseInt($('#pDur').value,10);if(!(dur>0)){toast('Coloque a duração em minutos.',true);return}
  const ts=new Date($('#pData').value+'T'+($('#pHora').value||'12:00')).getTime();
  if(!(ts>0)){toast('Data inválida.',true);return}
  if(ts>Date.now()+5*60000){toast('A aula não pode estar no futuro.',true);return}
  D.part.push({id:uid(),ts,dur,prof:me.nome,alunos:ids,tec:$('#pTec').value.trim(),status:D.cfg.aprov?'pendente':'aprovado',por:me.nome,criado:Date.now()});
  if(save()){nav('alunos');toast(D.cfg.aprov?'Aula particular registrada. Aguardando aprovação.':'Aula particular registrada.')}
};

/* ---------- Cronômetro ---------- */
const T0={aq:15,tec:30,dri:15,rol:30,round:5,aviso:true,modo:'aula',somIni:'sino',somFim:'buzina',somAula:'carrilhao',mix:'abaixa'};
let TC={...T0};try{TC={...T0,...JSON.parse(localStorage.getItem(KEYT)||'{}')}}catch(e){}
const saveT=()=>{try{localStorage.setItem(KEYT,JSON.stringify(TC))}catch(e){}};
const ETAPAS=[['aq','Aquecimento'],['tec','Técnica'],['dri','Drill'],['rol','Rola']];
let tm={run:false,end:0,left:0,idx:0,round:1,fase:'pronto',restStart:0,warned:false,int:null};
function fases(){return ETAPAS.filter(([k])=>+TC[k]>0).map(([k,n])=>({k,n,ms:+TC[k]*60000}))}
function fmt(ms){ms=Math.max(0,ms);const s=Math.ceil(ms/1000),m=Math.floor(s/60);return String(m).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
function tReset(){clearInterval(tm.int);if(tm.cd)tm.cd.forEach(clearTimeout);if(tm.run)awake(false);tm={run:false,end:0,left:0,idx:0,round:1,fase:'pronto',restStart:0,warned:false,int:null};
  tm.left=TC.modo==='aula'?(fases()[0]?fases()[0].ms:0):TC.round*60000;tRender()}
function tStart(){
  unlockAudio();
  if(tm.run){tm.left=tm.end-Date.now();tm.run=false;tm.paus=true;clearInterval(tm.int);awake(false);tRender();return} // pausar
  if(TC.modo==='aula'&&tm.fase==='fim'){tReset()}
  if(TC.modo==='rola'&&(tm.fase==='descanso')){tm.round++;tm.left=TC.round*60000;tm.fase='luta'}
  if(TC.modo==='aula'&&!fases().length){toast('Coloque o tempo de pelo menos uma etapa.',true);return}
  const novo=tm.fase==='pronto'||(TC.modo==='rola'&&tm.fase==='luta'&&tm.left===TC.round*60000&&!tm.paus);
  if(tm.cd){tm.cd.forEach(clearTimeout);tm.cd=null;const el=document.getElementById('flashSinal');if(el)el.className='';tRender();return} // cancelar a contagem
  if(novo&&!tm.cdOk){ /* contagem 3-2-1 antes de começar */
    tm.cd=[0,1,2].map(i=>setTimeout(()=>{bipeContagem();flash(String(3-i))},i*1000));
    tm.cd.push(setTimeout(()=>{tm.cd=null;tm.cdOk=true;tStart();tm.cdOk=false},3000));
    $('#tStart').textContent='Cancelar';return}
  if(tm.fase==='pronto')tm.fase=TC.modo==='aula'?'etapa':'luta';
  if(!(tm.left>0))tm.left=TC.modo==='aula'?fases()[tm.idx].ms:TC.round*60000;
  if(novo){if(TC.modo==='rola'||(fases()[tm.idx]||{}).k==='rol')somIni();else aulaIni();flash('ini')}
  tm.end=Date.now()+tm.left;tm.run=true;tm.paus=false;tm.warned=tm.left<=30000;clearInterval(tm.int);tm.int=setInterval(tick,200);awake(true);tRender();
}
/* troca de etapa na aula: som de fim da etapa anterior e, logo depois, som de começo da nova */
function troca(ant,nova){(ant==='rol'?somFim:aulaFim)();flash('fim');setTimeout(()=>{(nova==='rol'?somIni:aulaIni)();flash('ini')},ant==='rol'?1300:1600)}
function tick(){
  if(!tm.run){if(tm.fase==='descanso')tRender();return}
  const left=tm.end-Date.now();
  if(TC.aviso&&!tm.warned&&left<=30000&&left>0){tm.warned=true;ding()}
  if(left<=0){
    if(TC.modo==='aula'){
      const f=fases();
      if(tm.idx<f.length-1){const ant=f[tm.idx].k;tm.idx++;tm.left=f[tm.idx].ms;tm.end=Date.now()+tm.left;tm.warned=false;troca(ant,f[tm.idx].k)}
      else{tm.run=false;tm.fase='fim';tm.left=0;clearInterval(tm.int);awake(false);(f[tm.idx].k==='rol'?somFim:aulaFim)();flash('fim')}
    }else{
      tm.run=false;tm.fase='descanso';tm.left=0;tm.restStart=Date.now();somFim();flash('fim');awake(false);
      clearInterval(tm.int);tm.int=setInterval(tick,500);
    }
    try{navigator.vibrate&&navigator.vibrate([300,150,300])}catch(e){}
  }
  tRender();
}
function tRender(){
  const ck=$('#clock');if(!ck)return;
  const f=fases();
  $('#mAula').setAttribute('aria-selected',String(TC.modo==='aula'));$('#mRola').setAttribute('aria-selected',String(TC.modo==='rola'));
  $('#tCfgAula').classList.toggle('hidden',TC.modo!=='aula');$('#tCfgRola').classList.toggle('hidden',TC.modo!=='rola');$('#tSkip').classList.toggle('hidden',TC.modo!=='aula');
  const left=tm.run?tm.end-Date.now():tm.left;
  ck.className='clock'+(tm.run?(left<=30000?' last':' run'):'')+(tm.fase==='fim'||tm.fase==='descanso'?' done':'')+(!tm.run&&tm.left>0&&tm.fase!=='pronto'?' paused':'');
  if(TC.modo==='aula'){
    const cur=f[tm.idx];
    $('#tPhase').textContent=tm.fase==='fim'?'Aula encerrada':(cur?cur.n:'Sem etapas');
    $('#tDigits').textContent=tm.fase==='fim'?'00:00':fmt(left);
    $('#tNext').textContent=tm.fase==='fim'?'Bom treino!':(f[tm.idx+1]?'Depois: '+f[tm.idx+1].n+' ('+fmt(f[tm.idx+1].ms)+')':'Última etapa');
    $('#tStart').textContent=tm.run?'Pausar':tm.fase==='fim'?'Nova aula':tm.fase==='pronto'?'Iniciar aula':'Continuar';
  }else{
    if(tm.fase==='descanso'){$('#tPhase').textContent='Fim do round '+tm.round;$('#tDigits').textContent='00:00';
      $('#tNext').textContent='Descanso: '+fmt(Date.now()-tm.restStart);$('#tStart').textContent='Iniciar round '+(tm.round+1)}
    else{$('#tPhase').textContent='Round '+tm.round;$('#tDigits').textContent=fmt(left);$('#tNext').textContent=TC.round+' min por round';
      $('#tStart').textContent=tm.run?'Pausar':tm.fase==='pronto'?'Iniciar round 1':'Continuar'}
  }
  $('#rMin').textContent=TC.round;$('#tAviso').checked=!!TC.aviso;
  $('#tSteps').innerHTML=ETAPAS.map(([k,n])=>`<div class="stepper"><span>${n}</span><button data-k="${k}" data-d="-1" aria-label="Menos 1 minuto em ${n}">−</button><b>${+TC[k]}</b><span class="u">min</span><button data-k="${k}" data-d="1" aria-label="Mais 1 minuto em ${n}">+</button></div>`).join('')+
    `<p class="muted">Total da aula: <b>${f.reduce((s,x)=>s+x.ms,0)/60000} min</b></p>`;
  document.querySelectorAll('#tSteps button').forEach(b=>b.onclick=()=>{const k=b.dataset.k;TC[k]=Math.max(0,Math.min(120,+TC[k]+(+b.dataset.d)));saveT();if(!tm.run&&tm.fase==='pronto')tReset();else tRender()});
}
$('#tStart').onclick=tStart;
$('#tReset').onclick=()=>{if(tm.run||tm.fase!=='pronto')ask('Zerar o cronômetro?',tReset);else tReset()};
$('#tSkip').onclick=()=>{const f=fases();if(TC.modo!=='aula'||tm.fase==='fim')return;
  if(tm.idx<f.length-1){tm.idx++;tm.left=f[tm.idx].ms;tm.warned=false;if(tm.run)tm.end=Date.now()+tm.left;if(tm.fase==='pronto')tm.fase='etapa';unlockAudio();((f[tm.idx].k==='rol')?somIni:aulaIni)();tRender()}};
$('#mAula').onclick=()=>{if(TC.modo==='aula')return;const go=()=>{TC.modo='aula';saveT();tReset()};tm.run?ask('Parar o cronômetro e trocar para Aula?',go):go()};
$('#mRola').onclick=()=>{if(TC.modo==='rola')return;const go=()=>{TC.modo='rola';saveT();tReset()};tm.run?ask('Parar o cronômetro e trocar para Rola?',go):go()};
document.querySelectorAll('#tCfgRola .stepper button').forEach(b=>b.onclick=()=>{TC.round=Math.max(1,Math.min(15,TC.round+(+b.dataset.r)));saveT();if(!tm.run)tReset()});
$('#tAviso').onchange=()=>{TC.aviso=$('#tAviso').checked;saveT()};
$('#tTest').onclick=()=>{unlockAudio();setTimeout(()=>{if(!ac||ac.state!=='running')toast('O celular bloqueou o som. Confira o modo silencioso e o volume, e toque em Testar de novo.',true)},500);[0,1,2].forEach(i=>setTimeout(()=>{bipeContagem();flash(String(3-i))},50+i*1000));setTimeout(()=>{somIni();flash('ini')},3050);setTimeout(()=>{somFim();flash('fim')},6000)};
$('#tMix').value=TC.mix||'abaixa';$('#tMix').onchange=()=>{TC.mix=$('#tMix').value;saveT();unlockAudio();setTimeout(()=>{bipeContagem()},80)};
/* escolha dos sons */
function somUI(){[['sIni','ini','somIni'],['sFim','fim','somFim'],['sAula','aula','somAula']].forEach(([id,g,k])=>{const el=$('#'+id);if(!el)return;
  el.innerHTML=Object.entries(SOM[g]).map(([v,it])=>`<option value="${v}"${TC[k]===v?' selected':''}>${it[0]}</option>`).join('');
  el.onchange=()=>{TC[k]=el.value;saveT();unlockAudio();setTimeout(()=>tocar(g,el.value,false),60)}})}
somUI();
document.querySelectorAll('[data-ouvir]').forEach(b=>b.onclick=()=>{unlockAudio();const [g,fim]=b.dataset.ouvir.split(':');const k={ini:'somIni',fim:'somFim',aula:'somAula'}[g];setTimeout(()=>tocar(g,TC[k],fim==='1'),60)});

/* ---------- Impressão de cartões ---------- */
$('#toPrint').onclick=()=>nav('print');$('#prBack').onclick=()=>nav('alunos');
/* Escolha dos cartões: marca quem vai imprimir. Cada aluno guarda quantas vezes o cartão foi impresso (vias). */
let prEsc=new Set(),prVistos=new Set();
const via=a=>+a.cartoes||(a.cartao?1:0);
function fillPrint(){opts($('#prDojo'),D.cfg.dojos,$('#prDojo').value,'Todos os dojos');$('#sheet').innerHTML='';$('#prMarcar').classList.add('hidden');renderPrSel()}
function prFiltrados(){const fd=$('#prDojo').value,so=$('#prNovos').checked;return D.alunos.filter(a=>(!fd||a.dojo===fd)&&(!so||!via(a))).sort((x,y)=>x.num-y.num)}
function renderPrSel(){const l=prFiltrados();
  l.forEach(a=>{if(!prVistos.has(a.id)){prVistos.add(a.id);if(!via(a))prEsc.add(a.id)}}); // quem nunca teve cartão já vem marcado
  $('#prSel').innerHTML=l.length?l.map(a=>{const v=via(a);return `<label class="prIt"><input type="checkbox" data-id="${esc(a.id)}"${prEsc.has(a.id)?' checked':''}><span class="n">${esc(pad(a.num))}</span><span class="nm">${esc(a.nome)}</span><span class="pill ${v?'':'ok'}">${v?(v+1)+'ª via':'novo'}</span></label>`}).join(''):'<p class="muted">Nenhum aluno nesse filtro.</p>';
  $('#prSel').querySelectorAll('input').forEach(i=>i.onchange=()=>{i.checked?prEsc.add(i.dataset.id):prEsc.delete(i.dataset.id);prConta()});prConta()}
function prConta(){const n=prFiltrados().filter(a=>prEsc.has(a.id)).length;$('#prConta').textContent=n+' escolhido(s) · '+Math.ceil(n/10)+' folha(s) A4'}
$('#prDojo').onchange=renderPrSel;$('#prNovos').onchange=renderPrSel;
$('#prTodos').onclick=()=>{prFiltrados().forEach(a=>prEsc.add(a.id));renderPrSel()};
$('#prNenhum').onclick=()=>{prFiltrados().forEach(a=>prEsc.delete(a.id));renderPrSel()};
let prLista=[];
$('#prGo').onclick=()=>{
  const l=prFiltrados().filter(a=>prEsc.has(a.id));
  $('#sheet').innerHTML='';prLista=l;$('#prMarcar').classList.toggle('hidden',!l.length);
  if(!l.length){toast('Marque pelo menos um aluno na lista.',true);return}
  const op={estilo:$('#prEstilo').value,nome:$('#prNome').checked};
  l.forEach(a=>{const i=new Image();i.alt='Cartão nº '+pad(a.num);i.src=desenharCartao(a,op).toDataURL('image/png');$('#sheet').appendChild(i)});
  toast(l.length+' cartão(ões) · '+Math.ceil(l.length/10)+' folha(s) A4');
};
$('#prMarcar').onclick=()=>{if(!prLista.length)return;ask('Marcar estes '+prLista.length+' cartões como impressos? O app conta as vias (1ª, 2ª…) de cada aluno.',()=>{const t=Date.now();prLista.forEach(a=>{const x=byId(a.id);if(x){x.cartoes=via(x)+1;x.cartao=t;prEsc.delete(x.id)}});if(save()){toast('Marcados como impressos.');$('#prMarcar').classList.add('hidden');renderPrSel()}})};
$('#prPrint').onclick=()=>{if(!$('#sheet').children.length)$('#prGo').click();setTimeout(()=>window.print(),400)};

/* ---------- Painel ---------- */
function renderPainel(){
  const lim=Date.now()-30*DAY,rec=D.checks.filter(c=>c.ts>lim),recP=D.part.filter(p=>p.ts>lim&&partOk(p));
  const ativos=D.alunos.filter(a=>ultimo(a)>lim),sum=D.alunos.filter(sumido),prt=D.alunos.filter(pronto),pend=D.alunos.filter(a=>a.pag==='pend');
  const ds=D.cfg.dojos,porA=ds.map(d=>[d,D.alunos.filter(a=>a.dojo===d).length]),porT=ds.map(d=>[d,rec.filter(c=>c.dojo===d).length]);
  if(recP.length)porT.push(['Particular',recP.reduce((s,p)=>s+p.alunos.length,0)]);
  const novos=D.alunos.filter(a=>a.criado>lim).length,kids=D.alunos.filter(a=>a.cat==='kids').length;
  const bars=arr=>{const mx=Math.max(1,...arr.map(x=>x[1]));return arr.map(([d,v])=>`<div class="bar"><span>${esc(d)}</span><i style="width:${v*100/mx}%"></i><span class="v">${v}</span></div>`).join('')||'<p class="muted">Cadastre os dojos em Ajustes.</p>'};
  const lst=(arr,t)=>arr.length?arr.slice(0,15).map(a=>`<div class="li" data-id="${esc(a.id)}" role="button" tabindex="0"><span class="sw" style="background:${COR[a.faixa]}"></span><div><div class="n">${esc(a.nome)}</div><div class="muted">${esc(a.dojo)} · ${esc(t(a))}</div></div></div>`).join('')+(arr.length>15?`<p class="muted">e mais ${arr.length-15}</p>`:''):'<p class="muted">Ninguém por enquanto.</p>';
  // eventos
  const ev={};D.checks.filter(c=>c.tipo&&c.tipo!=='aula').forEach(c=>{const k=(c.evento||TIPOS[c.tipo])+'|'+dayKey(c.ts);(ev[k]=ev[k]||{nome:c.evento||TIPOS[c.tipo],ts:c.ts,ids:new Set()}).ids.add(c.sid)});
  const evs=Object.values(ev).sort((a,b)=>b.ts-a.ts).slice(0,5);
  const pendP=D.part.filter(p=>p.status==='pendente');
  $('#painel').innerHTML=`${exBanner()}${avisosHTML()}${semanasHTML()}<div class="kpis"><div class="kpi"><b>${D.alunos.length}</b><span>alunos (${kids} crianças · ${D.alunos.length-kids} adultos)</span></div><div class="kpi"><b>${ativos.length}</b><span>treinaram nos últimos 30 dias</span></div>
  <div class="kpi"><b>${novos}</b><span>novos nos últimos 30 dias</span></div><div class="kpi"><b>${rec.length+recP.reduce((s,p)=>s+p.alunos.length,0)}</b><span>treinos nos últimos 30 dias</span></div>
  <div class="kpi"><b>${prt.length}</b><span>prontos para o grau</span></div><div class="kpi"><b>${sum.length}</b><span>sumidos (${D.cfg.sumido}+ dias)</span></div></div>
  ${me.papel==='lider'&&pendP.length?`<div class="card"><h3 class="h3">Aulas particulares para aprovar (${pendP.length})</h3>${pendP.map(p=>`<div class="apr"><b>${esc(dmy(p.ts)+' '+hm(p.ts))}</b> · ${esc(p.dur)} min · prof. ${esc(p.prof)}<div class="muted">Alunos: ${esc(p.alunos.map(i=>(byId(i)||{}).nome).filter(Boolean).join(', '))}</div><div class="muted">Técnicas: ${esc(p.tec)}</div>
    ${norm(p.prof)===norm(me.nome)?'<p class="muted">Você deu esta aula: outro administrador precisa aprovar.</p>':`<div class="row"><button class="btn sm" data-ok="${esc(p.id)}">Aprovar</button><button class="btn sm dk" data-no="${esc(p.id)}">Recusar</button></div>`}</div>`).join('')}</div>`:''}
  ${me.papel==='lider'?criseHTML():''}
  ${anosHTML()}
  ${campHTML()}
  ${me.papel==='lider'?bolsasHTML():''}
  <div class="card"><h3 class="h3">Alunos por dojo de origem</h3>${bars(porA)}</div>
  <div class="card"><h3 class="h3">Treinos por dojo (30 dias)</h3>${bars(porT)}</div>
  ${evs.length?`<div class="card"><h3 class="h3">Treinões e eventos</h3>${evs.map(e=>{const al=[...e.ids].map(byId).filter(Boolean),k=al.filter(a=>a.cat==='kids').length;const nao=D.alunos.filter(a=>!e.ids.has(a.id)&&ultimo(a)>e.ts-60*DAY);
    return `<div class="apr"><b>${esc(e.nome)}</b> · ${esc(dmy(e.ts))}<div class="cnt"><span><b>${al.length}</b> foram</span><span><b>${k}</b> crianças</span><span><b>${al.length-k}</b> adultos</span></div><details><summary class="muted">Não foram (${nao.length})</summary>${nao.map(a=>`<div class="li" data-id="${esc(a.id)}" role="button" tabindex="0"><div><div class="n">${esc(a.nome)}</div><div class="muted">${esc(a.dojo)}${a.motivo?' · '+esc(a.motivo):''}</div></div></div>`).join('')||'<p class="muted">Todos foram.</p>'}</details></div>`}).join('')}</div>`:''}
  <div class="card"><h3 class="h3">Prontos para o grau</h3>${lst(prt,a=>desdeGrau(a)+' treinos')}</div>
  <div class="card"><h3 class="h3">Sumidos: chamar de volta</h3>${sum.length?sum.slice(0,20).map(a=>`<div class="apr"><div class="li" data-id="${esc(a.id)}" role="button" tabindex="0" style="border:0;padding:0"><span class="sw" style="background:${COR[a.faixa]}"></span><div><div class="n">${esc(a.nome)}</div><div class="muted">${esc(a.dojo)} · ${ultimo(a)?'último treino '+dmy(ultimo(a)):'nunca treinou'}</div></div></div>
    ${me.papel!=='outro'?`<select data-mot="${esc(a.id)}" aria-label="Motivo da ausência de ${esc(a.nome)}" class="mt"><option value="">Motivo da ausência…</option>${['Trabalho','Escola/estudo','Lesão','Doença','Viagem','Mudança','Dinheiro','Horário','Desânimo','Não respondeu'].map(m=>`<option${a.motivo===m?' selected':''}>${m}</option>`).join('')}</select>`:''}</div>`).join(''):'<p class="muted">Ninguém por enquanto.</p>'}</div>
  ${me.papel==='lider'?`<div class="card"><h3 class="h3">Pagamento pendente (${pend.length})</h3>${lst(pend,a=>'resp. '+a.prof)}</div>`:''}`;
  document.querySelectorAll('#painel .li, #painel [data-ver]').forEach(el=>el.onclick=()=>abrir(el.dataset.id||el.dataset.ver));
  const ws=$('#wkDojo');if(ws)ws.onchange=()=>{painelDojo=ws.value;renderPainel()};
  document.querySelectorAll('#painel [data-ok]').forEach(b=>b.onclick=()=>{const p=D.part.find(x=>x.id===b.dataset.ok);if(p){p.status='aprovado';p.aprovPor=me.nome;p.aprovEm=Date.now();save();renderPainel();toast('Aula aprovada.')}});
  document.querySelectorAll('#painel [data-no]').forEach(b=>b.onclick=()=>ask('Recusar esta aula particular?',()=>{const p=D.part.find(x=>x.id===b.dataset.no);if(p){p.status='recusado';p.aprovPor=me.nome;p.aprovEm=Date.now();save();renderPainel()}}));
  document.querySelectorAll('#painel [data-mot]').forEach(s=>s.onchange=()=>{const a=byId(s.dataset.mot);if(a){a.motivo=s.value;a.upd=Date.now();save();toast('Motivo anotado.')}});
}


/* ---------- Painel: avisos, gráficos, anos, crise, bolsas, campeonatos ---------- */
let painelDojo='';
function exBanner(){return D.alunos.some(a=>a.ex)?'<div class="msg wa">Dados de exemplo carregados para demonstração. Para apagar: Ajustes → Demonstração.</div>':''}
function avisosHTML(){
  const it=[];
  D.alunos.forEach(a=>{
    if(pronto(a)&&!inativo(a)){
      if(+a.graus>=4)it.push({o:1,ic:'🎖️',t:'Hora de trocar de faixa',s:esc(a.nome)+' · '+esc(a.faixa)+' com 4 graus · confira o tempo mínimo da IBJJF',id:a.id,c:'gold'});
      else it.push({o:2,ic:'🥋',t:'Pronto para o grau',s:esc(a.nome)+' completou '+desdeGrau(a)+' de '+meta(a)+' treinos',id:a.id,c:'gold'});
    }
    {const dn=diasNiver(a);if(dn!==null&&dn<=7&&!inativo(a)&&temContato(a)){const nd=new Date(a.nasc),ida=idade(a)+(dn?1:0);
      it.push({o:dn?3:-1,ic:'🎂',t:dn?'Aniversário em '+dn+' dia(s) · '+nd.getDate()+'/'+(nd.getMonth()+1):'Aniversário hoje',s:esc(a.nome)+' · '+esc(a.dojo)+' · faz '+ida+' anos',id:a.id,c:'gold'})}}
    if(sumido(a))it.push({o:0,d:semTreino(a),ic:'⚠️',t:'Sem treinar '+haDias(semTreino(a)),s:esc(a.nome)+' · '+esc(a.dojo)+(a.motivo?' · motivo: '+esc(a.motivo):''),id:a.id,c:'red',tel:temContato(a)?telLink(a.cont):''});
  });
  if(!it.length)return `<div class="card"><h3 class="h3">Avisos</h3><p class="muted">Nenhum aviso agora. Aniversários da semana, alunos prontos para o grau e quem sumiu do treino aparecem aqui.</p></div>`;
  it.sort((x,y)=>x.o-y.o||(y.d||0)-(x.d||0));
  const show=it.slice(0,12);
  return `<div class="card"><h3 class="h3">Avisos (${it.length})</h3>${show.map(x=>`<div class="aviso ${x.c}"><div class="ic">${x.ic}</div><div class="tx"><b>${x.t}</b><div class="muted">${x.s}</div>
    <div class="row av">${x.tel?`<a class="btn sm" href="${x.tel}">📞 Contato</a>`:''}<button class="btn sm dk" data-ver="${esc(x.id)}">Ver ficha</button></div></div></div>`).join('')}
    ${it.length>12?`<p class="muted">e mais ${it.length-12} aviso(s) nas listas abaixo.</p>`:''}</div>`;
}
function semanasHTML(){
  const W=12,now=new Date(),st=new Date(now.getFullYear(),now.getMonth(),now.getDate()-now.getDay()).getTime();
  const wk=Array(W).fill(0),fd=painelDojo;
  const ok=c=>!fd||c.dojo===fd;
  D.checks.forEach(c=>{if(!ok(c))return;const i=Math.floor((st+7*DAY-c.ts)/(7*DAY));if(i>=0&&i<W)wk[W-1-i]++});
  const mx=Math.max(1,...wk);
  const lab=i=>{const d=new Date(st-(W-1-i)*7*DAY);return d.getDate()+'/'+(d.getMonth()+1)};
  return `<div class="card"><div class="cardhd"><h3 class="h3">Presenças por semana</h3><select id="wkDojo" aria-label="Dojo do gráfico">${['',...D.cfg.dojos].map(d=>`<option value="${esc(d)}"${d===fd?' selected':''}>${d?esc(d):'Todos os dojos'}</option>`).join('')}</select></div>
  <div class="vbars">${wk.map((v,i)=>`<div class="vb${i===W-1?' cur':''}"><b>${v}</b><i style="height:${Math.round(v*100/mx)}%"></i><span>${lab(i)}</span></div>`).join('')}</div>
  <p class="muted">Últimas 12 semanas. A última barra é a semana atual (ainda em andamento).</p></div>`;
}
function anosHTML(){
  const now=new Date(),Y=now.getFullYear(),yrs=[Y-2,Y-1,Y];
  const span=Date.now()-new Date(Y,0,1).getTime();
  const r=yrs.map(y=>{const a=new Date(y,0,1).getTime(),b=a+span;
    const cs=D.checks.filter(c=>c.ts>=a&&c.ts<b),pp=D.part.filter(p=>partOk(p)&&p.ts>=a&&p.ts<b);
    const ativos=new Set(cs.map(c=>c.sid));pp.forEach(p=>p.alunos.forEach(x=>ativos.add(x)));
    const porD={};D.cfg.dojos.forEach(d=>porD[d]=0);cs.forEach(c=>{const al=byId(c.sid);const d=al?al.dojo:c.dojo;if(d in porD)porD[d]++});
    return {y,t:cs.length+pp.reduce((s,p)=>s+p.alunos.length,0),at:ativos.size,nv:D.alunos.filter(x=>x.criado>=a&&x.criado<b).length,
      md:D.camp.filter(c=>c.ts>=a&&c.ts<b&&c.res!=='part').length,porD};});
  if(!r.some(x=>x.t))return '';
  const mx=Math.max(1,...r.map(x=>x.t));
  const pct=(n,o)=>o?Math.round((n-o)*100/o):null;
  const cur=r[2],prev=r[1];
  const dj=D.cfg.dojos.map(d=>[d,pct(cur.porD[d],prev.porD[d])]).filter(x=>x[1]!==null).sort((x,y)=>x[1]-y[1]);
  const fmtP=p=>p===null?'—':(p>0?'+':'')+p+'%';
  return `<div class="card"><h3 class="h3">Comparação dos anos</h3><p class="muted">De 1º de janeiro até hoje, em cada ano. Assim a comparação é justa.</p>
  <div class="ybars">${r.map(x=>`<div class="yb"><b>${x.t}</b><i style="height:${Math.round(x.t*100/mx)}%"></i><span>${x.y}</span></div>`).join('')}</div>
  <table class="tb"><tr><th></th>${r.map(x=>`<th>${x.y}</th>`).join('')}</tr>
  <tr><td>Treinos</td>${r.map(x=>`<td>${x.t}</td>`).join('')}</tr>
  <tr><td>Alunos ativos</td>${r.map(x=>`<td>${x.at}</td>`).join('')}</tr>
  <tr><td>Alunos novos</td>${r.map(x=>`<td>${x.nv}</td>`).join('')}</tr>
  <tr><td>Medalhas</td>${r.map(x=>`<td>${x.md}</td>`).join('')}</tr></table>
  ${dj.length?`<h3 class="h3 mt">Treinos por dojo: ${cur.y} × ${prev.y}</h3>${dj.map(([d,p])=>`<div class="bar2"><span>${esc(d)}</span><b class="${p<0?'neg':'pos'}">${fmtP(p)}</b></div>`).join('')}
  <p class="muted">Dojo com número vermelho treinou menos que no ano passado: vale conversar com o professor de lá.</p>`:''}</div>`;
}
function criseHTML(){
  const now=Date.now();
  const rows=D.cfg.dojos.map(d=>{
    const al=D.alunos.filter(a=>a.dojo===d);if(!al.length)return null;
    const ids=new Set(al.map(a=>a.id));
    const aula=c=>(c.tipo||'aula')==='aula';
    const t30=D.checks.filter(c=>aula(c)&&ids.has(c.sid)&&c.ts>now-30*DAY).length;
    const tPrev=D.checks.filter(c=>aula(c)&&ids.has(c.sid)&&c.ts<=now-30*DAY&&c.ts>now-120*DAY).length/3;
    const queda=tPrev>=8?Math.round((1-t30/tPrev)*100):0;
    const pend=al.filter(a=>a.pag==='pend'&&!inativo(a)),sum=al.filter(sumido);
    const fam=[...new Set([...pend,...sum])];
    const alerta=(queda>=25)||(fam.length>=4&&fam.length/al.length>=.2);
    return {d,t30,tPrev:Math.round(tPrev),queda,pend,sum,fam,alerta};
  }).filter(Boolean).sort((x,y)=>(y.alerta-x.alerta)||(y.queda-x.queda));
  if(!rows.length)return '';
  const al=rows.filter(r=>r.alerta);
  return `<div class="card ${al.length?'crise':''}"><h3 class="h3">Alerta de crise ${al.length?'· '+al.length+' dojo(s)':''}</h3>
  <p class="muted">Compara as aulas normais dos últimos 30 dias com a média dos 3 meses anteriores, e junta pagamentos pendentes e alunos sumidos de cada dojo. Só a direção vê esta parte.</p>
  ${rows.map(r=>`<div class="apr"><div class="row" style="align-items:center"><b>${r.alerta?'⚠️ ':''}${esc(r.d)}</b><span class="${r.queda>=25?'neg':r.queda<=-5?'pos':'muted'}" style="text-align:right">${r.queda>0?'queda de '+r.queda+'%':r.queda<0?'alta de '+(-r.queda)+'%':'estável'}</span></div>
    <div class="muted">${r.t30} treinos nos últimos 30 dias (média antes: ${r.tPrev}/mês) · ${r.pend.length} pagamento(s) pendente(s) · ${r.sum.length} sumido(s)</div>
    ${r.alerta&&r.fam.length?`<details><summary class="muted">Famílias para conversar (${r.fam.length})</summary>${r.fam.map(a=>`<div class="li" data-id="${esc(a.id)}" role="button" tabindex="0"><span class="sw" style="background:${COR[a.faixa]}"></span><div><div class="n">${esc(a.nome)}</div><div class="muted">${a.pag==='pend'?'pagamento pendente':''}${a.pag==='pend'&&sumido(a)?' · ':''}${sumido(a)?'sem treinar '+haDias(semTreino(a)):''}${a.motivo?' · '+esc(a.motivo):''} · prof. ${esc(a.prof)}</div></div></div>`).join('')}</details>`:''}</div>`).join('')}
  ${al.length?'<p class="muted"><b>Próximo passo:</b> o coordenador chama o professor desse dojo; o professor conversa com as famílias para entender o que está acontecendo. Se for preciso, a equipe pode oferecer bolsa. Os dados mostram onde olhar; a conversa mostra como ajudar.</p>':''}</div>`;
}
function bolsasHTML(){
  const b=D.alunos.filter(a=>a.pag==='bolsa');if(!b.length)return '';
  const lim=Date.now()-30*DAY,tr=b.filter(a=>ultimo(a)>lim);
  return `<div class="card"><h3 class="h3">Bolsas</h3><div class="cnt"><span><b>${b.length}</b> bolsistas</span><span><b>${tr.length}</b> continuam treinando</span></div>
  ${b.slice().sort((x,y)=>(y.bolsaDesde||0)-(x.bolsaDesde||0)).map(a=>`<div class="li" data-id="${esc(a.id)}" role="button" tabindex="0"><span class="sw" style="background:${COR[a.faixa]}"></span><div><div class="n">${esc(a.nome)}</div><div class="muted">${esc(a.dojo)} · desde ${a.bolsaDesde?dmy(a.bolsaDesde):'—'}${a.bolsaAte?' até '+dmy(a.bolsaAte):''}${a.bolsaMotivo?' · '+esc(a.bolsaMotivo):''}</div></div><div class="r">${ultimo(a)>lim?'<span class="pill ok">Treinando</span>':'<span class="pill wa">Parou</span>'}</div></div>`).join('')}</div>`;
}
function campHTML(){
  if(!D.camp.length)return '';
  const Y=new Date().getFullYear(),a0=new Date(Y,0,1).getTime();
  const tab=(from,to)=>{const m={};D.camp.filter(c=>c.ts>=from&&c.ts<to).forEach(c=>{const al=byId(c.sid);const d=c.dojo||(al&&al.dojo)||'?';const x=m[d]=m[d]||{ouro:0,prata:0,bronze:0,part:0};x[c.res]=(x[c.res]||0)+1});
    return Object.entries(m).sort((p,q)=>(q[1].ouro*3+q[1].prata*2+q[1].bronze)-(p[1].ouro*3+p[1].prata*2+p[1].bronze))};
  const t=tab(a0,Infinity),tp=tab(new Date(Y-1,0,1).getTime(),a0);
  const mx=Math.max(1,...t.map(([,x])=>x.ouro+x.prata+x.bronze));
  const rec=D.camp.slice().sort((x,y)=>y.ts-x.ts).slice(0,6);
  return `<div class="card"><h3 class="h3">Campeonatos por dojo · ${Y}</h3>
  ${t.length?t.map(([d,x])=>`<div class="bar"><span>${esc(d)}</span><i style="width:${(x.ouro+x.prata+x.bronze)*100/mx}%;background:var(--gold)"></i><span class="v">${x.ouro+x.prata+x.bronze}</span></div><div class="muted" style="margin:-4px 0 8px">🥇 ${x.ouro} · 🥈 ${x.prata} · 🥉 ${x.bronze}</div>`).join(''):'<p class="muted">Nenhuma medalha registrada neste ano ainda.</p>'}
  ${tp.length?`<p class="muted">Ano passado: ${tp.map(([d,x])=>esc(d)+' '+(x.ouro+x.prata+x.bronze)).join(' · ')}</p>`:''}
  <p class="muted">O que funciona no dojo que mais ganha pode ser levado para todos.</p>
  <h3 class="h3 mt">Resultados recentes</h3>${rec.map(c=>{const al=byId(c.sid);return `<div class="li" data-id="${esc(c.sid)}" role="button" tabindex="0"><div><div class="n">${esc(al?al.nome:'?')} · ${esc(MED[c.res]||c.res)}</div><div class="muted">${esc(c.nome)} · ${esc(dmy(c.ts))}${c.catg?' · '+esc(c.catg):''}</div></div></div>`}).join('')}</div>`;
}

/* ---------- Campeonatos (registro) ---------- */
$('#campBtn').onclick=()=>{
  if(me.papel==='outro'){toast('Só professores e administradores registram resultados.',true);return}
  if(!D.alunos.length){toast('Cadastre os alunos primeiro.',true);return}
  $('#cpData').value=isoDay(Date.now());$('#cpCat').value='';
  $('#cpAluno').innerHTML=D.alunos.slice().sort((x,y)=>x.nome.localeCompare(y.nome,'pt')).map(a=>`<option value="${esc(a.id)}">${esc(a.nome)} · Nº ${esc(pad(a.num))}</option>`).join('');
  $('#cpNomes').innerHTML=[...new Set(D.camp.map(c=>c.nome))].map(n=>`<option value="${esc(n)}">`).join('');
  nav('camp');
};
$('#cancelCamp').onclick=()=>nav('alunos');
$('#fCamp').onsubmit=e=>{
  e.preventDefault();
  const nome=$('#cpNome').value.trim(),sid=$('#cpAluno').value,ts=new Date($('#cpData').value+'T12:00').getTime();
  if(!nome||!sid||!(ts>0)){toast('Preencha o campeonato, a data e o aluno.',true);return}
  const al=byId(sid);
  D.camp.push({id:uid(),nome,ts,sid,dojo:al?al.dojo:'',res:$('#cpRes').value,catg:$('#cpCat').value.trim(),por:me.nome,criado:Date.now()});
  if(save()){toast('Resultado salvo: '+(al?al.nome:'')+' · '+MED[$('#cpRes').value]+'. Pode registrar o próximo.');$('#cpCat').value=''}
};

/* ---------- Mural dos professores ---------- */
const MTIPO={seminario:'📣 Seminário',treino:'🥋 Treino de professores',aviso:'📌 Aviso'};
function renderMural(){
  const l=D.mural.slice().sort((x,y)=>(y.quando||y.criado)-(x.quando||x.criado));
  const eu=me.nome||'';
  $('#mNovo').classList.toggle('hidden',me.papel!=='lider');
  $('#muralList').innerHTML=l.length?l.map(p=>{const li=(p.lido||[]).includes(eu),vo=(p.vou||[]).includes(eu);
    return `<div class="card post"><div class="muted">${esc(MTIPO[p.tipo]||'Aviso')}${p.quando?' · '+esc(dmy(p.quando))+(p.hora?' '+esc(p.hora):''):''}${p.local?' · '+esc(p.local):''}</div>
    <h3 class="h3" style="margin-top:4px">${esc(p.titulo)}</h3><p class="ptx">${esc(p.texto)}</p><div class="muted">Publicado por ${esc(p.por||'—')} em ${esc(dmy(p.criado))}</div>
    <div class="row mt"><button class="btn sm ${li?'':'dk'}" data-li="${esc(p.id)}">${li?'✓ Li':'Marcar como lido'} · ${(p.lido||[]).length}</button>${p.tipo!=='aviso'?`<button class="btn sm ${vo?'':'dk'}" data-vo="${esc(p.id)}">${vo?'✓ Vou':'Vou participar'} · ${(p.vou||[]).length}</button>`:''}</div>
    ${me.papel==='lider'?`<details class="mt"><summary class="muted">Quem leu / quem vai</summary><p class="muted">Leram: ${esc((p.lido||[]).join(', ')||'ninguém ainda')}</p>${p.tipo!=='aviso'?`<p class="muted">Vão: ${esc((p.vou||[]).join(', ')||'ninguém ainda')}</p>`:''}<button class="btn sm alt" data-apaga="${esc(p.id)}">Apagar publicação</button></details>`:''}</div>`}).join('')
    :'<div class="card"><p class="muted">Nenhuma publicação ainda.</p></div>';
  const tg=(k,id)=>{if(!eu){nav('config');toast('Coloque o seu nome em Ajustes.',true);return}const p=D.mural.find(x=>x.id===id);if(!p)return;p[k]=p[k]||[];const i=p[k].indexOf(eu);if(i>=0)p[k].splice(i,1);else p[k].push(eu);if(k==='vou'&&i<0&&!(p.lido||[]).includes(eu))(p.lido=p.lido||[]).push(eu);p.upd=Date.now();save();renderMural()};
  document.querySelectorAll('#muralList [data-li]').forEach(b=>b.onclick=()=>tg('lido',b.dataset.li));
  document.querySelectorAll('#muralList [data-vo]').forEach(b=>b.onclick=()=>tg('vou',b.dataset.vo));
  document.querySelectorAll('#muralList [data-apaga]').forEach(b=>b.onclick=()=>ask('Apagar esta publicação?',()=>{D.mural=D.mural.filter(x=>x.id!==b.dataset.apaga);save();renderMural()}));
}
$('#mNovo').onclick=()=>{$('#poTit').value='';$('#poTxt').value='';$('#poData').value='';$('#poHora').value='';$('#poLocal').value='';nav('post')};
$('#cancelPost').onclick=()=>nav('mural');
$('#fPost').onsubmit=e=>{
  e.preventDefault();
  const titulo=$('#poTit').value.trim();if(!titulo)return;
  D.mural.push({id:uid(),tipo:$('#poTipo').value,titulo,texto:$('#poTxt').value.trim(),quando:$('#poData').value?new Date($('#poData').value+'T12:00').getTime():0,hora:$('#poHora').value,local:$('#poLocal').value.trim(),por:me.nome,criado:Date.now(),lido:[],vou:[]});
  if(save()){nav('mural');toast('Publicado no mural.')}
};

/* ---------- Dados de exemplo (demonstração) ---------- */
function rng(seed){let x=seed>>>0;return()=>{x^=x<<13;x>>>=0;x^=x>>17;x^=x<<5;x>>>=0;return x/4294967296}}
function carregarExemplo(){
  apagarExemplo(true);
  const R=rng(20261209),pick=l=>l[Math.floor(R()*l.length)],now=Date.now();
  const DJ=['Handa','Toyohashi','Shizuoka'];
  const novos=DJ.filter(d=>!D.cfg.dojos.includes(d));D.cfg.dojos=[...D.cfg.dojos,...novos];D.cfg.exDojos=novos;
  const peso={Handa:1.6,Toyohashi:1,Shizuoka:1.5};
  const PROF={Handa:'Prof. Exemplo A',Toyohashi:'Prof. Exemplo C',Shizuoka:'Prof. Exemplo D'};
  let num=9001,n=0;const alunos=[],checks=[],ano0=new Date(new Date().getFullYear(),0,1).getTime();
  DJ.forEach(d=>{const qt=Math.round(12*peso[d]);
    for(let i=0;i<qt;i++){
      n++;const kids=R()<.55,cat=kids?'kids':'adulto';
      // alunos entram ao longo de 3 anos, mais nos anos recentes (equipe crescendo)
      let ini=now-Math.floor(Math.pow(R(),1.15)*1080)*DAY;if(d==='Toyohashi'&&ini>ano0)ini=ano0-Math.floor(R()*300+20)*DAY;
      const saiu=R()<.15?ini+Math.floor(R()*Math.max(60,(now-ini)/DAY-200))*DAY:0;
      const fx=FAIXAS[cat],fi=Math.min(fx.length-1,Math.floor(R()*(kids?3:3)));
      const a={id:'ex'+n,num:num++,nome:'Aluno Exemplo '+String(n).padStart(2,'0'),cat,faixa:fx[fi],graus:Math.floor(R()*4),pag:'dia',dojo:d,prof:PROF[d],cont:'000-0000-0000',
        faixaDesde:ini,criado:ini,ultimoGrau:0,upd:now,ex:true};
      const freq=(kids?1.6:2.2)*(.6+R()*.8); // treinos por semana
      for(let t=ini;t<(saiu||now);t+=DAY){
        const dow=new Date(t).getDay();if(dow===0)continue;
        let p=freq/6;
        // crise no dojo Toyota: famílias de crianças afetadas nas últimas 6 semanas
        if(d==='Handa'&&t>now-35*DAY)p*=kids?.08:.3;
        if(d==='Toyohashi'&&t>ano0)p*=.5; // exemplo de dojo que treinou menos este ano
        if(R()<p){const vis=R()<.05?pick(DJ):d;checks.push({id:'exc'+checks.length,sid:a.id,dojo:vis,ts:t+(18+Math.floor(R()*3))*3600e3,por:'',tipo:'aula',evento:'',ex:true})}
      }
      alunos.push(a);
    }});
  // ajustar grau: alguns prontos, alguns com 4 graus prontos para trocar faixa
  const byS={};checks.forEach(c=>(byS[c.sid]=byS[c.sid]||[]).push(c.ts));
  alunos.forEach((a,i)=>{const ts=(byS[a.id]||[]).sort((x,y)=>x-y),m=a.cat==='kids'?+D.cfg.metaK:+D.cfg.metaA;
    let k=Math.max(0,ts.length-Math.floor(R()*m*.9)-1);
    if(i%9===0){k=Math.max(0,ts.length-m-1)}
    if(i%17===0){a.graus=4;k=Math.max(0,ts.length-m-2)}
    a.ultimoGrau=ts.length?ts[k]-1:0;});
  // sumidos recentes (fora a crise)
  alunos.filter(a=>a.dojo!=='Handa').slice(0,40).forEach((a,i)=>{if(i%7===3){const lim=now-(25+i)*DAY;for(let j=checks.length-1;j>=0;j--)if(checks[j].sid===a.id&&checks[j].ts>lim)checks.splice(j,1)}});
  // crise: pagamentos pendentes e motivos no dojo Toyota; bolsas
  const toy=alunos.filter(a=>a.dojo==='Handa'&&a.cat==='kids');
  toy.forEach((a,i)=>{if(i%2===0){a.pag='pend';a.motivo=i%4===0?'Trabalho':'Dinheiro'}});
  toy.slice(1,4).forEach((a,i)=>{a.pag='bolsa';a.bolsaDesde=now-(10+i*6)*DAY;a.bolsaAte=now+90*DAY;a.bolsaMotivo='Pais dispensados da fábrica';
    for(let t=now-10*DAY;t<now;t+=4*DAY)checks.push({id:'exb'+checks.length,sid:a.id,dojo:'Handa',ts:t+19*3600e3,por:'',tipo:'aula',evento:'',ex:true})});
  const sp=alunos.find(a=>a.dojo==='Shizuoka'&&a.cat==='kids');if(sp){sp.pag='bolsa';sp.bolsaDesde=now-400*DAY;sp.bolsaMotivo='Família com dificuldade'}
  // campeonatos nos 3 anos
  const Y=new Date().getFullYear(),CN=['Copa Aichi','Campeonato Japonês','Open de Nagoya','Copa Shizuoka','Open de Toyohashi'];
  const camp=[];
  [Y-2,Y-1,Y].forEach(y=>CN.forEach((cn,ci)=>{const ts=new Date(y,1+ci*2,10+ci).getTime();if(ts>now)return;
    alunos.filter(a=>a.criado<ts&&R()<(a.dojo==='Handa'?.35:a.dojo==='Shizuoka'?.3:.15)).forEach(a=>{const r=R();
      camp.push({id:'exm'+camp.length,nome:cn+' '+y,ts,sid:a.id,dojo:a.dojo,res:r<.25?'ouro':r<.5?'prata':r<.75?'bronze':'part',catg:'',ex:true})})}));
  // treinão recente
  const tz=now-12*DAY;alunos.filter(a=>R()<.5&&a.criado<tz).forEach(a=>checks.push({id:'ext'+checks.length,sid:a.id,dojo:'Handa',ts:tz+15*3600e3,por:'',tipo:'treinao',evento:'Treinão de exemplo',ex:true}));
  alunos.forEach(a=>{const age=a.cat==='kids'?4+R()*11.9:16+R()*30;a.nasc=now-Math.floor(age*365.25)*DAY});
  D.alunos.push(...alunos);D.checks.push(...checks);D.camp.push(...camp);
  D.mural.push({id:'exp1',tipo:'seminario',titulo:'Seminário de faixas pretas (exemplo)',texto:'Revisão das posições padrão da equipe e do tempo de aula. Tragam kimono branco.',quando:now+20*DAY,hora:'10:00',local:'Dojo Handa',por:'Direção (exemplo)',criado:now-2*DAY,lido:['Prof. Exemplo A','Prof. Exemplo B','Prof. Exemplo D'],vou:['Prof. Exemplo A','Prof. Exemplo D'],ex:true},
    {id:'exp2',tipo:'treino',titulo:'Treino de professores (exemplo)',texto:'Treino fechado só para professores, com foco nas aulas kids.',quando:now+6*DAY,hora:'20:00',local:'Dojo Shizuoka',por:'Direção (exemplo)',criado:now-1*DAY,lido:['Prof. Exemplo B'],vou:['Prof. Exemplo B'],ex:true},
    {id:'exp3',tipo:'aviso',titulo:'Nova regra de graduação em teste (exemplo)',texto:'Durante o teste, 22 treinos por grau para crianças e 36 para adultos.',quando:0,hora:'',local:'',por:'Direção (exemplo)',criado:now-5*DAY,lido:['Prof. Exemplo A','Prof. Exemplo C','Prof. Exemplo E'],vou:[],ex:true});
  return save();
}
function apagarExemplo(quiet){
  const ex=new Set(D.alunos.filter(a=>a.ex).map(a=>a.id));
  D.alunos=D.alunos.filter(a=>!a.ex);D.checks=D.checks.filter(c=>!c.ex&&!ex.has(c.sid));D.camp=D.camp.filter(c=>!c.ex&&!ex.has(c.sid));D.mural=D.mural.filter(p=>!p.ex);
  D.part.forEach(p=>p.alunos=p.alunos.filter(s=>!ex.has(s)));
  if(D.cfg.exDojos&&D.cfg.exDojos.length){const usados=new Set(D.alunos.map(a=>a.dojo));D.cfg.dojos=D.cfg.dojos.filter(d=>!D.cfg.exDojos.includes(d)||usados.has(d));if(me.dojo&&!D.cfg.dojos.includes(me.dojo)){me.dojo='';saveMe()}}
  D.cfg.exDojos=[];
  if(!quiet)save();
}
$('#exLoad').onclick=()=>ask('Carregar cerca de 60 alunos de exemplo, com 3 anos de treinos, campeonatos e mural? Os seus alunos de verdade não são alterados.',()=>{
  if(carregarExemplo()){if(!me.dojo){me.dojo='Handa';saveMe()}head();$('#exMsg').textContent='Dados de exemplo carregados. Veja o Painel e o Mural.';toast('Dados de exemplo carregados.')}});
$('#exDel').onclick=()=>ask('Apagar só os dados de exemplo? Os seus alunos de verdade continuam.',()=>{apagarExemplo();head();$('#exMsg').textContent='Dados de exemplo apagados.';toast('Dados de exemplo apagados.')});

/* ---------- Ajustes ---------- */
const lista=s=>[...new Set(String(s||'').split(',').map(x=>x.trim()).filter(Boolean))];
const DOJOS_OGAWA=['Handa','Toyohashi','Shizuoka']; // lista inicial (Maru vai completar)
function fillCfg(){fillMe();if($('#cEquipe'))fillEq();if($('#dojoChips'))fillDojos();if(NUVEM&&NUVEM.ajustes)NUVEM.ajustes()}
function fillDojos(){const usados=d=>D.alunos.filter(a=>a.dojo===d).length;
  $('#dojoChips').innerHTML=D.cfg.dojos.length?D.cfg.dojos.map((d,i)=>`<span class="chip">${esc(d)}<small>${usados(d)}</small><button type="button" data-del="${i}" aria-label="Tirar ${esc(d)}">×</button></span>`).join(''):'<p class="muted">Nenhum dojo ainda.</p>';
  document.querySelectorAll('#dojoChips [data-del]').forEach(b=>b.onclick=()=>{const d=D.cfg.dojos[+b.dataset.del];
    if(usados(d)){toast('Esse dojo tem '+usados(d)+' aluno(s). Mude os alunos de dojo antes de tirar.',true);return}
    ask('Tirar o dojo '+d+' da lista?',()=>{D.cfg.dojos=D.cfg.dojos.filter(x=>x!==d);if(me.dojo===d){me.dojo='';saveMe()}save();fillCfg();head()})})}
function addDojos(lst){const novos=lst.map(x=>x.trim()).filter(x=>x&&!D.cfg.dojos.some(d=>norm(d)===norm(x)));if(!novos.length){toast('Esses dojos já estão na lista.');return}
  D.cfg.dojos=[...D.cfg.dojos,...novos];if(save()){fillMe.keep=true;fillMe();fillMe.keep=false;fillDojos();head();toast('Dojo(s) adicionado(s): '+novos.join(', '))}}
$('#dojoAdd').onclick=()=>{addDojos(lista($('#dojoNovo').value));$('#dojoNovo').value=''};
$('#dojoNovo').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('#dojoAdd').click()}};
$('#dojoOgawa').onclick=()=>addDojos(DOJOS_OGAWA);
function fillMe(){const nm=$('#cNome').value,dj=$('#cDojo').value,pp=$('#cPapel').value,keep=fillMe.keep;
  $('#cNome').value=keep?nm:me.nome;opts($('#cDojo'),dojosPermitidos(),keep?(dj||me.dojo):me.dojo,'Escolha…');$('#cPapel').value=keep?pp:me.papel;
  if(NUVEM){$('#cNome').disabled=true;$('#cPapel').disabled=true}}
function fillEq(){
  $('#cEquipe').value=D.cfg.equipe;$('#cMk').value=D.cfg.metaK;$('#cMa').value=D.cfg.metaA;$('#cSum').value=D.cfg.sumido;
  $('#cCred').value=D.cfg.cred.join(', ');$('#cAprov').checked=!!D.cfg.aprov;
  $('#logoPrev').classList.toggle('hidden',!logo);$('#logoNone').classList.toggle('hidden',!!logo);if(logo)$('#logoPrev').src=logo}
$('#saveMe').onclick=()=>{me={...me,nome:$('#cNome').value.trim(),dojo:$('#cDojo').value,papel:$('#cPapel').value};aplicarLogin();saveMe();head();toast('Salvo.')};
$('#saveEq').onclick=()=>{
  D.cfg={...D.cfg,equipe:$('#cEquipe').value.trim()||'OGAWA JIU-JITSU',metaK:Math.max(1,parseInt($('#cMk').value,10)||22),metaA:Math.max(1,parseInt($('#cMa').value,10)||36),
    sumido:Math.max(1,parseInt($('#cSum').value,10)||21),cred:lista($('#cCred').value),aprov:$('#cAprov').checked};
  if(save()){fillMe.keep=true;fillMe();fillMe.keep=false;fillEq();head();toast('Equipe salva.')}
};
$('#logoIn').onchange=e=>{
  const f=e.target.files[0];if(!f)return;const img=new Image();
  img.onload=()=>{const k=Math.min(1,512/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);
    c.getContext('2d').drawImage(img,0,0,c.width,c.height);try{logo=c.toDataURL('image/png');localStorage.setItem(KEYLOGO,logo);setLogoImg();fillEq();head();toast('Logo salvo.')}catch(err){toast('Imagem muito grande. Tente outra.',true)}
    URL.revokeObjectURL(img.src);e.target.value=''};
  img.onerror=()=>{toast('Não consegui abrir essa imagem.',true);e.target.value=''};img.src=URL.createObjectURL(f);
};
$('#logoDel').onclick=()=>{logo=null;logoImg=null;try{localStorage.removeItem(KEYLOGO)}catch(e){}fillEq();head()};
function setLogoImg(){if(!logo){logoImg=null;return}const i=new Image();i.onload=()=>{logoImg=i};i.src=logo}
setLogoImg();
$('#exp').onclick=()=>baixar(new Blob([JSON.stringify({app:'ogawa-jiujitsu',v:2,em:Date.now(),...D,logo})],{type:'application/json'}),'ogawa-copia-'+isoDay(Date.now())+'.json');
$('#imp').onchange=e=>{
  const f=e.target.files[0];if(!f)return;const r=new FileReader();
  r.onload=()=>{try{
    const s=JSON.parse(r.result);if(!s||!Array.isArray(s.alunos)||!Array.isArray(s.checks))throw 0;
    let na=0,nc=0,np=0;
    s.alunos.forEach(a=>{if(!a||!a.id)return;const i=D.alunos.findIndex(x=>x.id===a.id);if(i<0){D.alunos.push(a);na++}else if((a.upd||0)>(D.alunos[i].upd||0))D.alunos[i]=a});
    const ids=new Set(D.checks.map(c=>c.id));s.checks.forEach(c=>{if(c&&c.id&&!ids.has(c.id)){D.checks.push(c);nc++}});
    (s.part||[]).forEach(p=>{if(!p||!p.id)return;const i=D.part.findIndex(x=>x.id===p.id);if(i<0){D.part.push(p);np++}else if((p.aprovEm||0)>(D.part[i].aprovEm||0))D.part[i]=p});
    (s.camp||[]).forEach(c=>{if(c&&c.id&&!D.camp.some(x=>x.id===c.id))D.camp.push(c)});
    (s.mural||[]).forEach(p=>{if(!p||!p.id)return;const i=D.mural.findIndex(x=>x.id===p.id);if(i<0)D.mural.push(p);else{const q=D.mural[i];q.lido=[...new Set([...(q.lido||[]),...(p.lido||[])])];q.vou=[...new Set([...(q.vou||[]),...(p.vou||[])])]}});
    if(!D.cfg.dojos.length&&s.cfg)D.cfg={...CFG0,...s.cfg};
    if(!logo&&s.logo){logo=s.logo;try{localStorage.setItem(KEYLOGO,logo)}catch(err){}setLogoImg()}
    if(save()){$('#bkMsg').textContent=`Importado: ${na} aluno(s), ${nc} treino(s) e ${np} aula(s) particular(es) novos.`;fillCfg();head()}
  }catch(err){$('#bkMsg').textContent='Arquivo inválido. Use uma cópia exportada por este app.'}e.target.value=''};
  r.readAsText(f);
};
$('#wipe').onclick=()=>ask('Apagar TODOS os alunos, presenças e aulas particulares deste celular?',()=>ask('Tem certeza? Isso não pode ser desfeito.',()=>{D={alunos:[],checks:[],part:[],camp:[],mural:[],cfg:{...D.cfg,exDojos:[]}};save();toast('Dados apagados.')}));

/* ---------- Versão 2 (nuvem): ajustes da tela ---------- */
function refrescar(){IDX=null;aplicarLogin();head();
  if(atual==='ler')renderAgora();else if(atual==='alunos')renderLista();else if(atual==='painel')renderPainel();else if(atual==='mural')renderMural();else if(atual==='config'){if($('#dojoChips'))fillDojos()}}
if(NUVEM){
  ['cardDemo','cardWipe'].forEach(id=>{const e=document.getElementById(id);if(e)e.remove()});
  if(!NUVEM.gestor){['cardEq','cardDojos'].forEach(id=>{const e=document.getElementById(id);if(e)e.remove()})}
  const bk=document.getElementById('cardBk');if(bk){if(NUVEM.gestor)$('#bkTxt').textContent='Os dados ficam na nuvem. "Exportar" baixa uma cópia de tudo. "Importar" traz para a nuvem os alunos e treinos de uma cópia da versão 1 (sem apagar nada).';else bk.remove()}
  $('#verTxt').textContent='Ogawa Jiu-Jitsu · versão 2 (nuvem) · teste';
  {const mn=document.getElementById('muralNota');if(mn)mn.textContent='O mural fica na nuvem: todos os professores aprovados veem as publicações na hora.'}
}
/* ---------- Início ---------- */
head();tReset();renderAgora();
if(!D.cfg.dojos.length||!me.dojo)$('#res').innerHTML='<div class="msg wa">Primeiro passo: em Ajustes, coloque seu nome, os dojos da equipe e o dojo de hoje.</div>';
if(!NUVEM&&'serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
window.__ogawa={get D(){return D},carregarExemplo,apagarExemplo,tm:()=>tm,TC:()=>TC,registrar,lerTexto,abrir,
  /* a nuvem chama isto quando chegam dados novos de outro celular */
  recebido(novo){Object.keys(novo).forEach(k=>{D[k]=k==='cfg'?{...CFG0,...novo.cfg}:novo[k]});refrescar()},toast};
})();
