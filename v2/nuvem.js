/* Ogawa Jiu-Jitsu — versão 2: login, aprovação e dados na nuvem (Firebase).
   Este arquivo cuida só da nuvem. As telas do app são as mesmas da versão 1 (../app.js). */
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail, onAuthStateChanged, signOut, updateProfile } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, doc, getDoc, setDoc, updateDoc, deleteDoc, collection, onSnapshot, serverTimestamp, writeBatch, arrayUnion, arrayRemove, query, where } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCyQ-emtkUh99eBbGF3e6t0zTE1j-oVUic",
  authDomain: "ogawa-teste.firebaseapp.com",
  projectId: "ogawa-teste",
  storageBucket: "ogawa-teste.firebasestorage.app",
  messagingSenderId: "1045374316426",
  appId: "1:1045374316426:web:c4e991a923f2ae2fb16273"
};
const ACAD = "ogawa";                              // cada academia tem o seu espaço separado
const DONOS = ["maruserosantosu@me.com"];          // suporte técnico (dono do projeto de teste)
const DOJOS_PADRAO = ["Handa", "Toyohashi", "Shizuoka"];
const PAPEIS = {
  direcao:  { nome: "Direção", gestor: true, app: "lider" },
  admin:    { nome: "Administrativo", gestor: true, app: "lider" },
  suporte:  { nome: "Suporte técnico", gestor: true, app: "lider" },
  professor:{ nome: "Professor", gestor: false, app: "resp" },
  recepcao: { nome: "Celular da recepção", gestor: false, app: "outro" }
};
/* coleções simples: um documento por item (os alunos são tratados à parte, em duas partes) */
const COLS = { part: "particulares", camp: "campeonatos", mural: "mural" };
/* Ficha do aluno em duas partes:
   - alunos/{id}: o básico (nome, foto, faixa, graus, dojo…) — todos os aprovados veem
   - privados/{id}: dados pessoais — só a direção, os professores do dojo do aluno e quem já registrou presença dele */
const PRIV = ["cont", "emNome", "emTel", "nasc", "peso", "pesoEm", "sexo", "cuidado", "cuidadoOk", "pag", "bolsaDesde", "bolsaAte", "bolsaMotivo", "motivo"];

const app = initializeApp(firebaseConfig);
const auth = getAuth(app); auth.languageCode = "pt";
const db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }), ignoreUndefinedProperties: true });

const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const limpo = o => JSON.parse(JSON.stringify(o));   // tira campos vazios (undefined) antes de gravar
/* texto "canônico" (chaves em ordem) para comparar se um item mudou, não importa a ordem em que a nuvem devolve os campos */
const canon = v => JSON.stringify(v, (k, x) => x && typeof x === "object" && !Array.isArray(x) ? Object.keys(x).sort().reduce((r, c) => (r[c] = x[c], r), {}) : x);
const C = o => canon(limpo(o));
const ref = (...p) => doc(db, "academias", ACAD, ...p);
const col = nome => collection(db, "academias", ACAD, nome);

const ERROS = {
  "auth/invalid-credential": "E-mail ou senha errados.", "auth/invalid-email": "Esse e-mail não parece certo.",
  "auth/user-not-found": "Não existe conta com esse e-mail.", "auth/wrong-password": "Senha errada.",
  "auth/email-already-in-use": "Já existe uma conta com esse e-mail. Use “Entrar” (ou “Esqueci a senha”).",
  "auth/weak-password": "Senha fraca: use pelo menos 6 letras ou números.", "auth/too-many-requests": "Muitas tentativas. Espere alguns minutos.",
  "auth/network-request-failed": "Sem internet ou conexão bloqueada.", "permission-denied": "Sem permissão para isso."
};
const erro = e => ERROS[e && e.code] || ("Erro: " + ((e && (e.code || e.message)) || e));
const msg = (t, ok) => { $("#nMsg").innerHTML = t ? `<div class="msg ${ok ? "ok" : "wa"}">${t}</div>` : ""; };
const telas = ["nEntrar", "nPedir", "nAguardando", "nSem", "nCarregando"];
function tela(id) {
  document.body.classList.toggle("noauth", !!id);
  telas.forEach(t => $("#" + t).classList.toggle("hidden", t !== id));
}

/* ======================= LOGIN ======================= */
let eu = null, membro = null, appPronto = false, escutas = [];
const ehDono = u => !!(u && DONOS.includes((u.email || "").toLowerCase()));
let dojosCfg = DOJOS_PADRAO.slice();

async function lerDojos() { try { const c = await getDoc(ref("config", "geral")); if (c.exists() && (c.data().dojos || []).length) dojosCfg = c.data().dojos; } catch (e) {} }
function chk(el, marcados, nome) {
  el.innerHTML = dojosCfg.map(d => `<label><input type="checkbox" name="${nome}" value="${esc(d)}"${marcados.includes(d) ? " checked" : ""}> ${esc(d)}</label>`).join("");
}
const lidos = el => [...el.querySelectorAll("input:checked")].map(i => i.value);

onAuthStateChanged(auth, async u => {
  escutas.forEach(f => f()); escutas = []; eu = u; membro = null;
  if (!u) { if (appPronto) { location.reload(); return; } await lerDojos(); tela("nEntrar"); return; }
  tela("nCarregando");
  escutas.push(onSnapshot(ref("membros", u.uid), async snap => {
    if (!snap.exists()) {
      if (ehDono(u)) {
        try { await setDoc(ref("membros", u.uid), { nome: u.displayName || "Suporte técnico", email: u.email, papel: "suporte", dojos: [], criado: serverTimestamp(), aprovadoPor: "automático (dono do projeto)" }); }
        catch (e) { msg(erro(e)); }
        return;
      }
      if (appPronto) { location.reload(); return; }
      tela("nSem"); return;
    }
    const antes = membro; membro = snap.data();
    if (membro.papel === "pendente" || !PAPEIS[membro.papel]) {
      if (appPronto) { location.reload(); return; }
      $("#nAgNome").textContent = membro.nome || ""; tela("nAguardando"); return;
    }
    if (!appPronto) { iniciarDados(); return; }
    // papel ou dojos mudaram com o app aberto: recarrega para aplicar as permissões novas
    if (antes && (antes.papel !== membro.papel || JSON.stringify(antes.dojos || []) !== JSON.stringify(membro.dojos || []))) location.reload();
  }, e => { msg(erro(e)); tela("nEntrar"); }));
});

$("#nFEntrar").onsubmit = async e => {
  e.preventDefault(); msg("Entrando…", true);
  try { await signInWithEmailAndPassword(auth, $("#nEmail").value.trim(), $("#nSenha").value); msg(""); } catch (x) { msg(erro(x)); }
};
$("#nEsqueci").onclick = async () => {
  const em = $("#nEmail").value.trim();
  if (!em) { msg("Escreva o seu e-mail no campo acima e toque de novo em “Esqueci a senha”."); return; }
  try { await sendPasswordResetEmail(auth, em); msg("Enviamos um e-mail para " + esc(em) + " com o link para criar uma senha nova. Veja também a caixa de spam.", true); } catch (x) { msg(erro(x)); }
};
$("#nIrPedir").onclick = () => { chk($("#nPDojos"), [], "pd"); tela("nPedir"); msg(""); };
$("#nVoltar").onclick = () => { tela("nEntrar"); msg(""); };
$("#nFPedir").onsubmit = async e => {
  e.preventDefault();
  const nome = $("#nPNome").value.trim(), ds = lidos($("#nPDojos"));
  if (!ds.length) { msg("Marque pelo menos um dojo."); return; }
  msg("Enviando…", true);
  try {
    const c = await createUserWithEmailAndPassword(auth, $("#nPEmail").value.trim(), $("#nPSenha").value);
    try { await updateProfile(c.user, { displayName: nome }); } catch (_) {}
    await setDoc(ref("membros", c.user.uid), { nome, email: c.user.email, papel: "pendente", dojos: ds, criado: serverTimestamp() });
    msg("");
  } catch (x) { msg(erro(x)); }
};
$("#nRepedir").onclick = async () => {
  if (!eu) return;
  try { await setDoc(ref("membros", eu.uid), { nome: eu.displayName || eu.email, email: eu.email, papel: "pendente", dojos: [], criado: serverTimestamp() }); } catch (x) { msg(erro(x)); }
};
document.querySelectorAll("[data-nsair]").forEach(b => b.onclick = () => signOut(auth));

/* ======================= DADOS NA NUVEM ======================= */
/* O app trabalha com um objeto D = {alunos, checks, part, camp, mural, cfg}.
   Aqui guardamos como cada item estava da última vez que veio da nuvem (ultimo),
   para mandar só o que mudou quando o app salva. As presenças são agrupadas por mês
   (um documento por mês), para gastar menos leituras. */
const dados = { alunos: [], checks: [], part: [], camp: [], mural: [], cfg: {} };
const ultimo = { part: new Map(), camp: new Map(), mural: new Map(), checks: new Map() };
const pubs = new Map(), privs = new Map();        // como está na nuvem
const ultimoPub = new Map(), ultimoPriv = new Map(); // texto canônico da última versão conhecida
const fontesPriv = new Map();                      // cada consulta de dados pessoais -> Map(id -> doc)
const pedidosAcesso = new Set();
function separa(a) { const pub = {}, priv = {}; Object.entries(limpo(a)).forEach(([k, v]) => { (PRIV.includes(k) ? priv : pub)[k] = v; }); return { pub, priv }; }
function montarAlunos() {
  dados.alunos = [...pubs.values()].map(p => { const pv = privs.get(p.id); if (!pv) return { ...p }; const { dojo, acesso, ...campos } = pv; return { ...p, ...campos }; })
    .sort((a, b) => (a.num || 0) - (b.num || 0));
}
let ultimoCfg = "";
const mesDe = ts => { const d = new Date(ts); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); };
let porMes = new Map();   // mês -> itens (como estão na nuvem)

function iniciarDados() {
  tela("nCarregando");
  const falta = new Set(["cfg", "presencas", "alunos", ...Object.keys(COLS)]);
  const pronto = k => { falta.delete(k); if (!falta.size && !appPronto) abrirApp(); else if (appPronto) enviarParaApp(k); };
  escutas.push(onSnapshot(ref("config", "geral"), s => {
    dados.cfg = s.exists() ? s.data() : { dojos: DOJOS_PADRAO.slice() };
    if (!(dados.cfg.dojos || []).length) dados.cfg.dojos = DOJOS_PADRAO.slice();
    ultimoCfg = C(dados.cfg); pronto("cfg");
  }, falhou));
  escutas.push(onSnapshot(col("alunos"), s => {
    pubs.clear(); ultimoPub.clear();
    s.docs.forEach(d => { const o = { ...d.data(), id: d.id }; pubs.set(d.id, o); ultimoPub.set(d.id, C(o)); });
    montarAlunos(); pronto("alunos");
  }, falhou));
  // dados pessoais: a direção vê todos; o professor, os do(s) seu(s) dojo(s) e os que ele já atendeu
  const p = PAPEIS[membro.papel], consultas = [];
  if (p.gestor) consultas.push(["todos", col("privados")]);
  else if (membro.papel === "professor") {
    (membro.dojos || []).forEach(d => consultas.push(["dojo:" + d, query(col("privados"), where("dojo", "==", d))]));
    consultas.push(["acesso", query(col("privados"), where("acesso", "array-contains", eu.uid))]);
  }
  consultas.forEach(([chave]) => falta.add("priv:" + chave));
  consultas.forEach(([chave, q]) => escutas.push(onSnapshot(q, s => {
    fontesPriv.set(chave, new Map(s.docs.map(d => [d.id, d.data()])));
    privs.clear(); fontesPriv.forEach(m => m.forEach((v, id) => privs.set(id, v)));
    ultimoPriv.clear(); privs.forEach((v, id) => { const { dojo, acesso, ...campos } = v; ultimoPriv.set(id, C(campos)); });
    montarAlunos(); pronto("priv:" + chave);
  }, e => { console.warn("dados pessoais", chave, e); fontesPriv.set(chave, new Map()); pronto("priv:" + chave); })));
  Object.entries(COLS).forEach(([k, nome]) => escutas.push(onSnapshot(col(nome), s => {
    dados[k] = s.docs.map(d => ({ ...d.data(), id: d.id }));
    ultimo[k] = new Map(dados[k].map(o => [o.id, C(o)])); pronto(k);
  }, falhou)));
  escutas.push(onSnapshot(col("presencas"), s => {
    porMes = new Map(s.docs.map(d => [d.id, d.data().itens || []]));
    const vistos = new Map();
    porMes.forEach(l => l.forEach(c => { if (c && c.id) vistos.set(c.id, c); }));
    dados.checks = [...vistos.values()].sort((a, b) => a.ts - b.ts);
    ultimo.checks = new Map(dados.checks.map(c => [c.id, C(c)])); pronto("presencas");
  }, falhou));
}
function falhou(e) { msg(erro(e)); if (!appPronto) tela("nEntrar"); }
function enviarParaApp(k) {
  if (!window.__ogawa || !window.__ogawa.recebido) return;
  const chave = k === "presencas" ? "checks" : (k === "alunos" || k.startsWith("priv:")) ? "alunos" : k;
  clearTimeout(enviarParaApp.t[chave]);
  enviarParaApp.t[chave] = setTimeout(() => window.__ogawa.recebido({ [chave]: dados[chave] }), 120);
}
enviarParaApp.t = {};

/* chamado pelo app a cada save(): manda para a nuvem só o que mudou */
function salvar(D) {
  const ops = [], gestor = window.OGAWA_NUVEM.gestor;
  // alunos: parte básica + parte pessoal
  const vistos = new Set();
  (D.alunos || []).forEach(a => {
    if (!a || !a.id) return; vistos.add(a.id);
    const { pub, priv } = separa(a), pj = C(pub), novo = !ultimoPub.has(a.id);
    if (ultimoPub.get(a.id) !== pj) { ops.push(b => b.set(doc(col("alunos"), a.id), JSON.parse(pj))); ultimoPub.set(a.id, pj); }
    // só grava a parte pessoal quem pode ver (senão apagaria dados que ele não enxerga)
    if (gestor || novo || ultimoPriv.has(a.id)) {
      const vj = C(priv), velho = privs.get(a.id);
      if (ultimoPriv.get(a.id) !== vj || !velho || velho.dojo !== a.dojo) {
        const acesso = (velho && velho.acesso) || (novo && !gestor ? [eu.uid] : []);
        ops.push(b => b.set(doc(col("privados"), a.id), { ...JSON.parse(vj), dojo: a.dojo || "", acesso }));
        ultimoPriv.set(a.id, vj);
      }
    }
  });
  ultimoPub.forEach((_, id) => {
    if (vistos.has(id)) return;
    ops.push(b => b.delete(doc(col("alunos"), id)));
    if (gestor || ultimoPriv.has(id)) ops.push(b => b.delete(doc(col("privados"), id)));
    ultimoPub.delete(id); ultimoPriv.delete(id);
  });
  Object.entries(COLS).forEach(([k, nome]) => {
    const agora = new Map((D[k] || []).filter(o => o && o.id).map(o => [o.id, C(o)]));
    agora.forEach((j, id) => { if (ultimo[k].get(id) !== j) ops.push(b => b.set(doc(col(nome), id), JSON.parse(j))); });
    ultimo[k].forEach((_, id) => { if (!agora.has(id)) ops.push(b => b.delete(doc(col(nome), id))); });
    ultimo[k] = agora;
  });
  // presenças: junta por mês o que entrou e o que saiu, e manda uma operação por mês
  const agoraC = new Map((D.checks || []).filter(c => c && c.id).map(c => [c.id, C(c)]));
  const add = new Map(), rem = new Map();
  const poe = (m, mes, v) => { if (!m.has(mes)) m.set(mes, []); m.get(mes).push(v); };
  agoraC.forEach((j, id) => {
    const velho = ultimo.checks.get(id);
    if (velho === j) return;
    if (velho) { const v = JSON.parse(velho); poe(rem, mesDe(v.ts), v); }
    const n = JSON.parse(j); poe(add, mesDe(n.ts), n);
  });
  ultimo.checks.forEach((j, id) => { if (!agoraC.has(id)) { const v = JSON.parse(j); poe(rem, mesDe(v.ts), v); } });
  rem.forEach((l, mes) => ops.push(b => b.set(doc(col("presencas"), mes), { itens: arrayRemove(...l) }, { merge: true })));
  add.forEach((l, mes) => { for (let i = 0; i < l.length; i += 300) { const parte = l.slice(i, i + 300); ops.push(b => b.set(doc(col("presencas"), mes), { itens: arrayUnion(...parte) }, { merge: true })); } });
  // quem registra a presença de um aluno passa a ver os dados pessoais dele (fica registrado na ficha)
  if (!gestor && membro.papel === "professor") add.forEach(l => l.forEach(c => {
    if (c.sid && !ultimoPriv.has(c.sid) && !pedidosAcesso.has(c.sid)) {
      pedidosAcesso.add(c.sid);
      updateDoc(doc(col("privados"), c.sid), { acesso: arrayUnion(eu.uid) }).catch(e => console.warn("acesso", e));
    }
  }));
  ultimo.checks = agoraC;
  // configuração da equipe (só quem é gestor)
  const cfgJ = C(D.cfg || {});
  if (cfgJ !== ultimoCfg && window.OGAWA_NUVEM.gestor) { ops.push(b => b.set(ref("config", "geral"), JSON.parse(cfgJ))); ultimoCfg = cfgJ; }
  if (!ops.length) return;
  for (let i = 0; i < ops.length; i += 400) {
    const b = writeBatch(db); ops.slice(i, i + 400).forEach(f => f(b));
    b.commit().catch(e => window.__ogawa && window.__ogawa.toast("A nuvem recusou uma gravação: " + erro(e) + " Avise o suporte técnico.", true));
  }
}

function abrirApp() {
  appPronto = true;
  const p = PAPEIS[membro.papel];
  window.OGAWA_NUVEM = {
    inicial: limpo(dados), salvar, gestor: !!p.gestor, papelApp: p.app, papel: membro.papel,
    membro: { nome: membro.nome || eu.email, email: eu.email, dojos: membro.dojos || [] },
    ajustes: renderAjustes,
    temPriv: id => privs.has(id)   // este usuário pode ver os dados pessoais deste aluno?
  };
  const s = document.createElement("script"); s.src = "../app.js";
  s.onload = () => {
    tela(null);
    if (p.gestor) {
      escutarPedidos();
      // fichas antigas (gravadas antes da divisão em duas partes): separa os dados pessoais
      if ([...pubs.values()].some(o => PRIV.some(k => k in o))) salvar(window.__ogawa.D);
    }
  };
  document.body.appendChild(s);
}

/* ======================= AJUSTES: CONTA E EQUIPE ======================= */
let membros = [];
function escutarPedidos() {
  escutas.push(onSnapshot(col("membros"), s => {
    membros = s.docs.map(d => ({ id: d.id, ...d.data() }));
    const n = membros.filter(m => m.papel === "pendente").length;
    const tab = document.querySelector('.tabs button[data-v="config"]');
    if (tab) { let b = tab.querySelector(".nBadge"); if (!b) { b = document.createElement("span"); b.className = "nBadge"; tab.appendChild(b); } b.textContent = n; b.style.display = n ? "" : "none"; }
    if (!$("#v-config").classList.contains("hidden")) renderAjustes();
  }));
}
const opPapel = sel => Object.entries(PAPEIS).map(([k, p]) => `<option value="${k}"${k === sel ? " selected" : ""}>${p.nome}</option>`).join("");
function renderAjustes() {
  const box = $("#nuvemCfg"); if (!box) return;
  const p = PAPEIS[membro.papel];
  let h = `<div class="card"><h3 class="h3">Sua conta</h3>
    <div><b>${esc(membro.nome)}</b> · <span class="pill ok">${esc(p.nome)}</span></div>
    <div class="muted">${esc(eu.email)}${(membro.dojos || []).length ? " · " + esc(membro.dojos.join(", ")) : ""}</div>
    <label for="nMeuNome">Seu nome (aparece como professor responsável e no registro de presença)</label>
    <div class="row2"><input id="nMeuNome" value="${esc(membro.nome)}" autocomplete="name"><button class="btn dk sm" id="nSalvaNome" type="button">Salvar</button></div>
    <button class="btn alt mt" id="nSair">Sair desta conta</button></div>`;
  if (p.gestor) {
    const pend = membros.filter(m => m.papel === "pendente"), ok = membros.filter(m => m.papel !== "pendente").sort((a, b) => (a.nome || "").localeCompare(b.nome || "", "pt"));
    h += `<div class="card"><h3 class="h3">Pedidos de acesso${pend.length ? ` <span class="nBadge">${pend.length}</span>` : ""}</h3>
      <p class="muted">Antes de aprovar, confirme pelo LINE ou pessoalmente que o pedido é mesmo daquela pessoa.</p>
      ${pend.length ? pend.map(m => `<div class="mem" data-uid="${esc(m.id)}"><div><b>${esc(m.nome)}</b><div class="muted">${esc(m.email)}</div></div>
        <label>Papel</label><select data-papel>${opPapel("professor")}</select>
        <label>Dojos</label><div class="chk" data-dojos>${(D_dojos()).map(d => `<label><input type="checkbox" value="${esc(d)}"${(m.dojos || []).includes(d) ? " checked" : ""}> ${esc(d)}</label>`).join("")}</div>
        <div class="row2 mt"><button class="btn" data-aprovar>Aprovar</button><button class="btn alt" data-recusar>Recusar</button></div></div>`).join("") : '<p class="muted">Nenhum pedido agora.</p>'}</div>
      <div class="card"><h3 class="h3">Equipe com acesso</h3>
      ${ok.map(m => `<div class="mem" data-uid="${esc(m.id)}"><div><b>${esc(m.nome)}</b>${m.id === eu.uid ? " (você)" : ""} · <span class="pill">${esc((PAPEIS[m.papel] || {}).nome || m.papel)}</span>
        <div class="muted">${esc(m.email)} · ${(m.dojos || []).length ? esc(m.dojos.join(", ")) : "todos os dojos"}${m.aprovadoPor ? " · aprovado por " + esc(m.aprovadoPor) : ""}</div></div>
        ${m.id === eu.uid ? "" : `<div class="row2 mt"><select data-papel aria-label="Mudar papel">${opPapel(m.papel)}</select><button class="btn alt sm" data-remover>Remover</button></div>`}</div>`).join("")}</div>`;
  }
  box.innerHTML = h;
  $("#nSair").onclick = () => signOut(auth);
  $("#nSalvaNome").onclick = async () => {
    const n = $("#nMeuNome").value.trim(); if (!n || n === membro.nome) return;
    try { await updateDoc(ref("membros", eu.uid), { nome: n }); try { await updateProfile(eu, { displayName: n }); } catch (_) {}
      membro.nome = n; window.OGAWA_NUVEM.membro.nome = n; window.__ogawa.recebido({}); window.__ogawa.toast("Nome salvo: " + n); }
    catch (x) { window.__ogawa.toast(erro(x), true); }
  };
  box.querySelectorAll(".mem").forEach(el => {
    const m = membros.find(x => x.id === el.dataset.uid); if (!m) return;
    const ap = el.querySelector("[data-aprovar]");
    if (ap) ap.onclick = async () => {
      const papel = el.querySelector("[data-papel]").value, ds = lidos(el.querySelector("[data-dojos]"));
      if (papel === "professor" && !ds.length) { window.__ogawa.toast("Marque pelo menos um dojo para o professor.", true); return; }
      try { await updateDoc(ref("membros", m.id), { papel, dojos: ds, aprovadoPor: membro.nome || eu.email, aprovadoEm: serverTimestamp() }); window.__ogawa.toast(m.nome + " aprovado(a) como " + PAPEIS[papel].nome + "."); } catch (x) { window.__ogawa.toast(erro(x), true); }
    };
    const rc = el.querySelector("[data-recusar]");
    if (rc) rc.onclick = async () => { if (!confirm("Recusar o pedido de " + m.nome + "?")) return; try { await deleteDoc(ref("membros", m.id)); } catch (x) { window.__ogawa.toast(erro(x), true); } };
    const sp = el.querySelector("[data-papel]");
    if (sp && !ap) sp.onchange = async () => { try { await updateDoc(ref("membros", m.id), { papel: sp.value }); window.__ogawa.toast("Papel de " + m.nome + " mudado para " + PAPEIS[sp.value].nome + "."); } catch (x) { window.__ogawa.toast(erro(x), true); } };
    const rm = el.querySelector("[data-remover]");
    if (rm) rm.onclick = async () => { if (!confirm("Remover o acesso de " + m.nome + "? A pessoa perde o acesso na hora.")) return; try { await deleteDoc(ref("membros", m.id)); window.__ogawa.toast("Acesso de " + m.nome + " removido."); } catch (x) { window.__ogawa.toast(erro(x), true); } };
  });
}
const D_dojos = () => (window.__ogawa && window.__ogawa.D.cfg.dojos) || dojosCfg;
