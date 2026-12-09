/* Núcleo: roteador, conteúdo, home e curso */
const V = {}, ACT = {}, BIND = {};
const C = { mods: [], by: {}, topics: {}, order: [], decks: {}, prayers: [], plan: [], books: [], idx: null };
const PAL = ["#6B1D2A", "#1F3A5F", "#3E6B4A", "#6A3D9A", "#B8923A", "#2E6B9A", "#8A3140", "#2F5C4D", "#5B3A29", "#3A2347", "#7A5C1E", "#1E3D34"];
const modColor = m => PAL[(parseInt((m.id.match(/\d+/) || [0])[0]) || 0) % PAL.length];
const view = () => $("#view");

async function loadContent() {
  const j = await (await fetch("data/content.json")).json();
  C.mods = j.modules; C.decks = j.decks; C.prayers = j.prayers; C.plan = j.plan; C.books = j.books;
  C.mods.forEach(m => { C.by[m.id] = m; m.topics.forEach(t => { t.mod = m.id; C.topics[t.id] = t; if (m.kind !== "appendix") C.order.push(t.id); }); });
}
const course = () => C.mods.filter(m => m.kind !== "appendix");
const topicsAll = () => C.order.map(id => C.topics[id]);
const progress = () => { const all = C.order.length, d = C.order.filter(id => S.data.done[id]).length; return { all, d, p: all ? Math.round(d * 100 / all) : 0 }; };
const modProgress = m => { const d = m.topics.filter(t => S.data.done[t.id]).length; return { d, n: m.topics.length, p: m.topics.length ? Math.round(d * 100 / m.topics.length) : 0 }; };
const hourNow = (d = new Date()) => { const m = d.getHours() * 60 + d.getMinutes(); return m < 270 ? "completas" : m < 510 ? "laudes" : m < 990 ? "terca" : m < 1200 ? "vesperas" : "completas"; };
const greet = () => { const h = new Date().getHours(); return h < 5 ? "Boa madrugada" : h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite"; };

/* ---------- Renderização de blocos ---------- */
function tableHtml(b) {
  const rows = b.rows; if (!rows.length) return "";
  const head = b.head ? rows[0] : null, body = b.head ? rows.slice(1) : rows;
  let t = '<div class="tw narrow"><table>' + (head ? "<thead><tr>" + head.map(c => "<th>" + c + "</th>").join("") + "</tr></thead>" : "") + "<tbody>" + body.map(r => "<tr>" + r.map(c => "<td>" + c + "</td>").join("") + "</tr>").join("") + "</tbody></table></div>";
  t += '<div class="cards-table">' + body.map(r => '<div class="ct"><b class="h">' + r[0] + "</b>" + r.slice(1).map((c, i) => c ? "<div>" + (head && head[i + 1] ? "<small>" + head[i + 1] + "</small>" : "") + c + "</div>" : "").join("") + "</div>").join("") + "</div>";
  return t;
}
function blocksHtml(blocks) {
  let h = "";
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    switch (b.t) {
      case "p": h += "<p>" + b.html + "</p>"; break;
      case "h2": h += "<h2>" + b.html + "</h2>"; break;
      case "h3": h += "<h3>" + b.html + "</h3>"; break;
      case "ul": h += "<ul>" + b.items.map(x => "<li>" + x + "</li>").join("") + "</ul>"; break;
      case "quote": h += '<p class="quote">' + b.html + "</p>"; break;
      case "small": h += '<p class="small">' + b.html + "</p>"; break;
      case "box": h += '<div class="box"><b class="bt">' + esc(b.title) + "</b>" + b.html + "</div>"; break;
      case "table": h += tableHtml(b); break;
      case "fig": { const cap = blocks[i + 1] && blocks[i + 1].t === "caption" ? blocks[i + 1].html : ""; if (cap) i++;
        h += '<figure><img loading="lazy" src="' + b.src + '" width="' + b.w + '" height="' + b.h + '" alt="' + esc(plain(cap)) + '" data-act="zoom">' + (cap ? "<figcaption>" + cap + "</figcaption>" : "") + "</figure>"; break; }
      case "caption": h += '<p class="small" style="text-align:center">' + b.html + "</p>"; break;
    }
  }
  return h;
}
function refsHtml(r) {
  if (!r) return "";
  const L = [["livros", "Livros"], ["docs", "Documentos da Igreja"], ["artigos", "Artigos e ensaios"], ["videos", "Vídeos e cursos"], ["sites", "Sites e ferramentas"]];
  return '<div class="refs"><h4>Para aprofundar · referências</h4>' + L.filter(([k]) => r[k] && r[k].length).map(([k, n]) => "<section><b>" + n + "</b><ul>" + r[k].map(x => "<li>" + x + "</li>").join("") + "</ul></section>").join("") + "</div>";
}
function reviewHtml(id, qs) {
  if (!qs || !qs.length) return "";
  return '<div class="review"><h4>Para revisar e refletir</h4>' + qs.map((q, i) => '<div class="q"><b>' + (i + 1) + ".</b> " + q + '<textarea data-bind="ans" data-id="' + id + "_" + i + '" placeholder="Sua resposta (fica salva neste aparelho)">' + esc(S.data.answers[id + "_" + i] || "") + "</textarea></div>").join("") + "</div>";
}

/* ---------- Home ---------- */
V.hoje = () => {
  const now = new Date(), li = L.info(now), pg = progress(), st = S.streak(), my = D.mysteryOfDay(now), mys = D.mysteries[my], nxt = R.next();
  const hn = D.hours.find(x => x.id === hourNow(now)), refl = D.reflections[(now.getDate() + now.getMonth() * 3) % D.reflections.length];
  const last = S.data.lastRead && C.topics[S.data.lastRead];
  const next = last || C.topics[C.order.find(id => !S.data.done[id])] || C.topics[C.order[0]];
  const fe = li.feasts.map(f => '<span class="chip">⭐ ' + esc(f.name) + "</span>").join(" ");
  const ups = L.upcoming(4, addDays(now, 1));
  const doneToday = S.data.rosaries[dayKey(now)];
  return '<div class="hero"><span class="cross">✝</span><small>' + fmtLong(now) + "</small><h1>" + (S.data.name ? greet() + ", " + esc(S.data.name) : greet()) + "</h1><p>" + esc(li.name) + "</p>" +
    '<div class="row" style="margin-top:10px"><span class="chip"><i style="background:' + li.color + '"></i>' + li.season + " · " + li.cname + '</span><span class="chip">Ano ' + li.cycle + " · Ciclo " + li.wcycle + "</span> " + fe + "</div></div>" +
    '<div class="grid2 stack">' +
    '<a class="card" style="text-decoration:none;color:inherit" href="#/orar/terco"><div class="row between"><b style="font-family:var(--serif);font-size:1.3rem">📿 Santo Terço</b>' + (doneToday ? '<span class="tag">rezado hoje ✓</span>' : "") + '</div><p class="mute" style="margin:6px 0 10px">Mistérios ' + mys.name + " de hoje</p><span class=\"btn sm gold\">Rezar agora</span></a>" +
    '<a class="card" style="text-decoration:none;color:inherit" href="#/orar/horas/' + hn.id + '"><div class="row between"><b style="font-family:var(--serif);font-size:1.3rem">' + hn.icon + " " + hn.name + '</b></div><p class="mute" style="margin:6px 0 10px">' + hn.when + '</p><span class="btn sm">Abrir roteiro</span></a></div>' +
    '<div class="card"><div class="row"><div class="ring" style="--p:' + pg.p + '"><b>' + pg.p + '%</b></div><div class="grow" style="flex:1"><h3 style="margin-bottom:2px">Seu curso</h3><p class="mute" style="margin:0 0 8px">' + pg.d + " de " + pg.all + " seções concluídas · sequência de " + st + (st === 1 ? " dia" : " dias") + '</p><a class="btn sm" href="#/curso/' + next.mod + "/" + next.id + '">' + (last ? "Continuar" : "Começar") + ": " + esc(next.title.slice(0, 34)) + "</a></div></div></div>" +
    (nxt ? '<div class="card row between"><div><b>Próximo lembrete</b><div class="mute">' + esc(nxt.label) + " às " + nxt.time + '</div></div><a class="btn sm ghost" href="#/mais/lembretes">Ajustar</a></div>' : '<div class="card row between"><div><b>Lembretes de oração</b><div class="mute">Ative avisos para o terço, a Liturgia das Horas e o estudo.</div></div><a class="btn sm" href="#/mais/lembretes">Ativar</a></div>') +
    '<div class="card"><h3>Reflexão do dia</h3><p class="mute" style="margin:0 0 6px"><b>' + esc(refl[0]) + '</b></p><p class="read" style="margin:0">' + esc(refl[1]) + '</p><div class="row" style="margin-top:10px"><a class="btn sm ghost" href="' + esc(S.data.links.liturgia) + '" target="_blank" rel="noopener">Leituras da Missa de hoje ↗</a><a class="btn sm ghost" href="#/orar/lectio">Lectio Divina</a></div></div>' +
    '<div class="card"><h3>Orações do dia</h3><div class="hrs">' + D.hours.map(h => '<a class="h ' + (h.id === hn.id ? "now" : "") + '" href="#/orar/horas/' + h.id + '"><span>' + h.icon + "</span><b>" + h.name + '</b><span class="mute">' + h.time + (S.data.hoursDone[dayKey(now) + h.id] ? " ✓" : "") + "</span></a>").join("") + "</div></div>" +
    '<div class="card"><h3>Próximas celebrações</h3>' + ups.map(u => '<div class="item"><div class="ico">🕯️</div><div class="grow"><div class="t">' + esc(u.name) + '</div><div class="mute">' + fmtShort(u.d) + " · " + esc(u.type) + "</div></div></div>").join("") + '<a class="mute" href="#/mais/calendario">Ver calendário litúrgico →</a></div>';
};

/* ---------- Curso ---------- */
V.curso = (p) => {
  if (p[1]) return courseTopic(p[0], p[1]);
  if (p[0]) return courseModule(p[0]);
  const pg = progress(), mods = course(), apps = C.mods.filter(m => m.kind === "appendix");
  return '<div class="pagehead"><div class="kick">Curso completo</div><h1>Fé, Teologia e História</h1><p class="mute">12 módulos, ' + C.order.length + " seções, ilustrações, referências e perguntas de revisão.</p></div>" +
    '<div class="card row"><div class="ring" style="--p:' + pg.p + '"><b>' + pg.p + '%</b></div><div style="flex:1"><b>Progresso geral</b><div class="mute">' + pg.d + " de " + pg.all + ' seções</div><div class="bar" style="margin-top:8px"><i style="width:' + pg.p + '%"></i></div></div></div>' +
    mods.map(m => { const mp = modProgress(m), n = m.kind === "intro" ? "★" : parseInt(m.id.slice(1)); return '<a class="mod" href="#/curso/' + m.id + '"><div class="num" style="background:' + modColor(m) + '">' + n + '</div><div class="body"><span class="tag">' + m.label + "</span><b>" + esc(m.title) + '</b><div class="bar"><i style="width:' + mp.p + '%"></i></div><div class="mute" style="margin-top:4px">' + mp.d + "/" + mp.n + " seções</div></div></a>"; }).join("") +
    '<h3 style="margin-top:22px">Apêndices</h3><div class="card list">' + apps.map(m => '<a class="item" href="#/curso/' + m.id + '"><div class="ico">📎</div><div class="grow"><div class="t">' + esc(m.label + " · " + m.title) + '</div></div><span class="chev">›</span></a>').join("") + "</div>";
};
function courseModule(id) {
  const m = C.by[id]; if (!m) return '<div class="empty">Módulo não encontrado.</div>';
  const mp = modProgress(m), idx = C.mods.indexOf(m), prev = C.mods[idx - 1], nxt = C.mods[idx + 1];
  return '<div class="crumb"><a href="#/curso">← Curso</a></div><div class="pagehead"><div class="kick" style="color:' + modColor(m) + '">' + m.label + "</div><h1>" + esc(m.title) + "</h1></div>" +
    (m.objetivos && m.objetivos.length ? '<div class="card"><h3>Objetivos de aprendizagem</h3><ul class="read" style="margin:0">' + m.objetivos.map(o => "<li>" + esc(o) + "</li>").join("") + "</ul></div>" : "") +
    '<div class="card"><div class="row between"><h3 style="margin:0">Seções</h3><span class="tag">' + mp.p + '%</span></div><div class="bar" style="margin:10px 0"><i style="width:' + mp.p + '%"></i></div>' +
    m.topics.map(t => '<a class="item" href="#/curso/' + m.id + "/" + t.id + '"><div class="ico">' + (S.data.done[t.id] ? '<span class="done-ico">✓</span>' : "📖") + '</div><div class="grow"><div class="t">' + esc(t.title) + '</div><div class="mute">' + t.min + ' min de leitura' + (t.refs ? " · referências" : "") + '</div></div><span class="chev">›</span></a>').join("") + "</div>" +
    (m.review && m.review.length ? '<div class="card"><h3>Revisão do módulo</h3><p class="mute">' + m.review.length + " perguntas para refletir ao final do módulo.</p><a class=\"btn sm\" href=\"#/curso/" + m.id + "/revisao\">Responder perguntas</a></div>" : "") +
    '<div class="pager">' + (prev ? '<a href="#/curso/' + prev.id + '"><small>← Anterior</small>' + esc(prev.title) + "</a>" : "") + (nxt ? '<a href="#/curso/' + nxt.id + '" style="text-align:right"><small>Próximo →</small>' + esc(nxt.title) + "</a>" : "") + "</div>";
}
function courseTopic(mid, tid) {
  const m = C.by[mid]; if (!m) return '<div class="empty">Módulo não encontrado.</div>';
  if (tid === "revisao") return '<div class="crumb"><a href="#/curso/' + m.id + '">← ' + esc(m.title) + '</a></div><div class="pagehead"><h1>Revisão do módulo</h1></div>' + '<div class="read">' + reviewHtml(m.id + "_rev", m.review) + "</div>";
  const t = C.topics[tid]; if (!t) return '<div class="empty">Seção não encontrada.</div>';
  S.data.lastRead = tid; S.save();
  const i = m.topics.indexOf(t), prev = m.topics[i - 1], nxt = m.topics[i + 1];
  const done = !!S.data.done[tid];
  return '<div class="crumb"><a href="#/curso/' + m.id + '">← ' + m.label + " · " + esc(m.title) + "</a></div>" +
    '<div class="pagehead"><div class="kick" style="color:' + modColor(m) + '">' + m.label + " · " + t.min + ' min</div><h1>' + esc(t.title) + "</h1></div>" +
    '<article class="read">' + blocksHtml(t.blocks) + refsHtml(t.refs) + "</article>" +
    '<div class="card"><h3>Minhas anotações</h3><textarea data-bind="note" data-id="' + tid + '" placeholder="Escreva dúvidas, ideias e resumos desta seção…">' + esc(S.data.notes[tid] || "") + "</textarea></div>" +
    '<div class="pager">' + (prev ? '<a href="#/curso/' + m.id + "/" + prev.id + '"><small>← Anterior</small>' + esc(prev.title) + "</a>" : "") + (nxt ? '<a href="#/curso/' + m.id + "/" + nxt.id + '" style="text-align:right"><small>Próxima →</small>' + esc(nxt.title) + "</a>" : m.review && m.review.length ? '<a href="#/curso/' + m.id + '/revisao" style="text-align:right"><small>Fim do módulo →</small>Perguntas de revisão</a>' : "") + "</div>" +
    '<div class="sticky-actions"><button class="btn ' + (done ? "ghost" : "gold") + '" data-act="done" data-id="' + tid + '">' + (done ? "✓ Concluída (toque para desmarcar)" : "Marcar como concluída") + "</button></div>";
}
/* revisão: renderiza também perguntas ao fim do último tópico */
const _courseTopic = courseTopic;

/* ---------- Busca ---------- */
const norm = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
function buildIdx() {
  if (C.idx) return C.idx;
  C.idx = [];
  C.mods.forEach(m => m.topics.forEach(t => {
    t.blocks.forEach(b => {
      let txt = "";
      if (b.html) txt = plain(b.html); else if (b.items) txt = b.items.map(plain).join(" • "); else if (b.rows) txt = b.rows.map(r => r.map(plain).join(" — ")).join(" | "); else return;
      if (b.title) txt = b.title + ". " + txt;
      C.idx.push({ m: m.id, t: t.id, mt: m.title, tt: t.title, txt, n: norm(txt) });
    });
  }));
  return C.idx;
}
V.busca = (p) => {
  return '<div class="pagehead"><h1>Buscar no curso</h1></div><div class="searchbox"><input type="search" id="q" placeholder="Ex.: transubstanciação, Lectio Divina, Niceia…" autocomplete="off"></div><div id="results" class="mute">Digite ao menos 3 letras.</div>';
};
V.busca.after = () => { const q = $("#q"); q.focus(); q.addEventListener("input", () => doSearch(q.value)); };
function doSearch(q) {
  const out = $("#results"); q = norm(q.trim());
  if (q.length < 3) { out.innerHTML = "Digite ao menos 3 letras."; return; }
  const toks = q.split(/\s+/).filter(Boolean), res = [];
  for (const e of buildIdx()) { let sc = 0; for (const t of toks) { const k = e.n.indexOf(t); if (k < 0) { sc = 0; break; } sc += 1 + (norm(e.tt).includes(t) ? 2 : 0); } if (sc) res.push({ e, sc }); }
  res.sort((a, b) => b.sc - a.sc);
  const seen = {}, top = [];
  for (const r of res) { const k = r.e.t + r.e.txt.slice(0, 20); if (seen[k]) continue; seen[k] = 1; top.push(r); if (top.length >= 40) break; }
  out.innerHTML = top.length ? top.map(({ e }) => { const i = e.n.indexOf(toks[0]), a = Math.max(0, i - 60), snip = e.txt.slice(a, a + 200); let s = esc(snip); toks.forEach(t => { s = s.replace(new RegExp("(" + t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "ig"), "<mark>$1</mark>"); });
    return '<a class="card" style="display:block;text-decoration:none;color:inherit" href="#/curso/' + e.m + "/" + e.t + '"><div class="tag">' + esc(e.mt) + "</div><b style=\"display:block;margin:4px 0\">" + esc(e.tt) + '</b><div class="mute">' + (a ? "…" : "") + s + "…</div></a>"; }).join("") : "Nada encontrado.";
}

/* ---------- Ações globais ---------- */
ACT.done = el => { const id = el.dataset.id; if (S.data.done[id]) delete S.data.done[id]; else { S.data.done[id] = Date.now(); S.bump(); UI.toast("Seção concluída. Muito bem!"); } S.save(); route(); };
ACT.close = () => UI.close();
ACT.modalbg = (el, e) => { if (e.target === el) UI.close(); };
ACT.search = () => { location.hash = "#/busca"; };
ACT.zoom = el => { const z = $("#zoom"); z.querySelector("img").src = el.src; z.classList.add("open"); };
ACT.zoomclose = () => $("#zoom").classList.remove("open");
BIND.note = el => { S.data.notes[el.dataset.id] = el.value; S.save(); S.bump(); };
BIND.ans = el => { S.data.answers[el.dataset.id] = el.value; S.save(); };

/* ---------- Roteador ---------- */
function setTabs(cur) {
  const T = [["hoje", "Hoje", '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>'], ["curso", "Curso", '<path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2z"/><path d="M4 21V5"/><path d="M9 7h6M9 11h6"/>'],
    ["orar", "Orar", '<path d="M12 3v18M7 8h10"/>'], ["estudar", "Estudar", '<path d="M12 3l10 5-10 5L2 8z"/><path d="M6 10.5V16c0 1.5 3 3 6 3s6-1.500 6-3v-5.500"/>'], ["mais", "Mais", '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>']];
  $("#tabs").innerHTML = T.map(([k, n, svg]) => '<a href="#/' + k + '" class="' + ((cur === k || (cur === "busca" && k === "curso")) ? "on" : "") + '"><svg viewBox="0 0 24 24">' + svg + "</svg>" + n + "</a>").join("");
}
function route() {
  UI.close();
  const parts = (location.hash.replace(/^#\/?/, "") || "hoje").split("/").map(decodeURIComponent);
  const fn = V[parts[0]] || V.hoje;
  let out;
  try { out = fn(parts.slice(1)); } catch (e) { console.error(e); out = '<div class="empty">Ops, algo deu errado ao abrir esta tela.<br><small>' + esc(e.message) + "</small></div>"; }
  view().innerHTML = out;
  if (fn.after) { try { fn.after(parts.slice(1)); } catch (e) { console.error(e); } }
  window.scrollTo(0, 0); setTabs(parts[0]);
  document.title = "Holy · " + ({ hoje: "Hoje", curso: "Curso", orar: "Orar", estudar: "Estudar", mais: "Mais", busca: "Busca" }[parts[0]] || "");
}
document.addEventListener("click", e => { const el = e.target.closest("[data-act]"); if (!el) return; const f = ACT[el.dataset.act]; if (f) f(el, e); });
document.addEventListener("input", e => { const b = e.target.dataset && e.target.dataset.bind; if (b && BIND[b]) BIND[b](e.target); });
document.addEventListener("change", e => { const b = e.target.dataset && e.target.dataset.bind; if (b && BIND[b]) BIND[b](e.target); });
window.addEventListener("hashchange", () => { if (typeof route === "function") route(); });
