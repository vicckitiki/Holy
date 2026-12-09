/* Estudar e Mais */
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

V.estudar = (p) => {
  const sub = p[0];
  if (sub === "cartoes") return cartoesView(p[1]);
  if (sub === "quiz") return quizView(p[1]);
  if (sub === "plano") return planoView();
  if (sub === "biblia") return bibliaView();
  if (sub === "livros") return livrosView();
  const due = Object.keys(C.decks).reduce((a, k) => a + dueCards(k).length, 0);
  const items = [["#/estudar/cartoes", "🗂️", "Cartões de memória", due + " cartões para revisar hoje (hebraico, grego, latim e glossário)"], ["#/estudar/quiz", "❓", "Quiz de vocabulário", "Teste seus conhecimentos em perguntas de múltipla escolha"],
    ["#/estudar/plano", "🗓️", "Plano de estudos de 12 meses", "Roteiro mensal com estudo, leituras, Bíblia e prática"], ["#/estudar/biblia", "✝️", "Planos de leitura bíblica", "Crie um plano e acompanhe dia a dia"], ["#/estudar/livros", "📚", "Biblioteca do curso", C.books.length + " livros recomendados, com status de leitura"]];
  return '<div class="pagehead"><div class="kick">Aprofundamento</div><h1>Estudar</h1><p class="mute">Ferramentas para fixar o conteúdo e manter a constância.</p></div><div class="card list">' +
    items.map(([h, i, t, d]) => '<a class="item" href="' + h + '"><div class="ico">' + i + '</div><div class="grow"><div class="t">' + t + '</div><div class="mute">' + d + '</div></div><span class="chev">›</span></a>').join("") + "</div>" +
    '<a class="card" style="display:block;text-decoration:none;color:inherit" href="#/curso"><b style="font-family:var(--serif);font-size:1.2rem">Continuar o curso →</b><div class="mute">Leia, anote e responda às perguntas de revisão.</div></a>';
};

/* ---------- Cartões (repetição espaçada) ---------- */
const INTERVALS = [0, 1, 3, 7, 14, 30, 60];
let FC = null;
function dueCards(deck) { const now = Date.now(); return (C.decks[deck] || []).map((c, i) => ({ k: deck + "|" + i, i, c })).filter(x => { const s = S.data.cards[x.k]; return !s || s.due <= now; }); }
function cartoesView(deck) {
  if (!deck) return '<div class="crumb"><a href="#/estudar">← Estudar</a></div><div class="pagehead"><h1>Cartões de memória</h1><p class="mute">Vire o cartão, avalie sua lembrança e deixe o app agendar a próxima revisão.</p></div><div class="card list">' +
    Object.keys(C.decks).map(k => { const n = C.decks[k].length, d = dueCards(k).length, known = C.decks[k].filter((c, i) => (S.data.cards[k + "|" + i] || {}).b >= 3).length; return '<a class="item" href="#/estudar/cartoes/' + k + '"><div class="ico">🗂️</div><div class="grow"><div class="t">' + D.quizTitles[k] + '</div><div class="mute">' + n + " cartões · " + d + " para revisar · " + known + ' dominados</div></div><span class="chev">›</span></a>'; }).join("") + "</div>";
  if (!FC || FC.deck !== deck) { const q = shuffle(dueCards(deck)).slice(0, 15); FC = { deck, q, i: 0, flip: false, ok: 0, total: q.length }; }
  if (!FC.total) return '<div class="crumb"><a href="#/estudar/cartoes">← Cartões</a></div><div class="card empty"><h3>Tudo em dia! 🎉</h3><p>Nenhum cartão para revisar agora neste baralho.</p><a class="btn" href="#/estudar/cartoes">Escolher outro baralho</a></div>';
  if (FC.i >= FC.q.length) { const ok = FC.ok, tot = FC.total; const r = '<div class="crumb"><a href="#/estudar/cartoes">← Cartões</a></div><div class="card empty"><div style="font-size:3rem">✨</div><h2>Sessão concluída</h2><p>Você acertou ' + ok + " de " + tot + ' cartões.</p><a class="btn" href="#/estudar/cartoes">Voltar aos baralhos</a></div>'; S.bump(); FC = null; return r; }
  const x = FC.q[FC.i], c = x.c;
  return '<div class="crumb"><a href="#/estudar/cartoes">← ' + D.quizTitles[deck] + '</a></div><div class="row between"><span class="tag">' + (FC.i + 1) + " / " + FC.q.length + '</span><div class="bar" style="flex:1;margin-left:12px"><i style="width:' + Math.round(FC.i * 100 / FC.q.length) + '%"></i></div></div>' +
    '<div class="flash"><div class="flip ' + (FC.flip ? "on" : "") + '" data-act="flip"><div class="face"><div><b>' + esc(c.f) + '</b><p class="mute">Toque para ver o significado</p></div></div><div class="face back"><div><p style="font:700 1.5rem var(--serif);margin:0 0 8px">' + esc(c.b) + "</p>" + (c.n ? '<p style="opacity:.85;margin:0;font-size:.92rem">' + esc(c.n) + "</p>" : "") + "</div></div></div></div>" +
    (FC.flip ? '<div class="grid2"><button class="btn ghost" data-act="rate" data-r="0" style="border-color:#B33;color:#B33">Errei</button><button class="btn ghost" data-act="rate" data-r="1">Difícil</button><button class="btn" data-act="rate" data-r="2">Acertei</button><button class="btn gold" data-act="rate" data-r="3">Fácil</button></div>' : '<button class="btn block" data-act="flip">Mostrar resposta</button>');
}
ACT.flip = () => { FC.flip = !FC.flip; refresh(); };
ACT.rate = el => {
  const r = +el.dataset.r, x = FC.q[FC.i], s = S.data.cards[x.k] || { b: 0, due: 0 };
  if (r === 0) { s.b = 0; s.due = Date.now() + 10 * 60000; FC.q.push(x); FC.total = FC.total; } else { s.b = Math.min(6, s.b + (r === 1 ? 0 : r === 2 ? 1 : 2)); s.due = Date.now() + INTERVALS[Math.max(1, s.b)] * 86400000; FC.ok++; }
  S.data.cards[x.k] = s; S.save(); FC.i++; FC.flip = false; refresh();
};

/* ---------- Quiz ---------- */
let QZ = null;
function quizView(deck) {
  if (!deck) return '<div class="crumb"><a href="#/estudar">← Estudar</a></div><div class="pagehead"><h1>Quiz de vocabulário</h1><p class="mute">Dez perguntas por rodada. Qual é o significado do termo?</p></div><div class="card list">' +
    Object.keys(C.decks).map(k => '<a class="item" href="#/estudar/quiz/' + k + '"><div class="ico">❓</div><div class="grow"><div class="t">' + D.quizTitles[k] + '</div><div class="mute">Melhor resultado: ' + (S.data.quizBest[k] ?? "—") + (S.data.quizBest[k] != null ? "/10" : "") + '</div></div><span class="chev">›</span></a>').join("") + "</div>";
  if (!QZ || QZ.deck !== deck) { const pool = C.decks[deck].filter(c => c.b.length < 90), qs = shuffle(pool).slice(0, 10).map(c => ({ c, opts: shuffle([c, ...shuffle(pool.filter(x => x !== c)).slice(0, 3)]) })); QZ = { deck, qs, i: 0, score: 0, ans: null }; }
  if (QZ.i >= QZ.qs.length) { const sc = QZ.score; S.data.quizBest[deck] = Math.max(S.data.quizBest[deck] || 0, sc); S.bump(); S.save(); const out = '<div class="crumb"><a href="#/estudar/quiz">← Quiz</a></div><div class="card empty"><div style="font-size:3rem">' + (sc >= 8 ? "🏆" : sc >= 5 ? "👏" : "📖") + '</div><h2>' + sc + " / 10</h2><p>" + (sc >= 8 ? "Excelente!" : sc >= 5 ? "Bom trabalho. Revise os cartões para fixar." : "Continue estudando; use os cartões de memória.") + '</p><a class="btn" href="#/estudar/quiz/' + deck + '" data-act="qrestart">Jogar de novo</a></div>'; return out; }
  const q = QZ.qs[QZ.i];
  return '<div class="crumb"><a href="#/estudar/quiz">← Quiz</a></div><div class="row between"><span class="tag">' + (QZ.i + 1) + "/10</span><span class=\"tag\">Acertos: " + QZ.score + "</span></div>" +
    '<div class="card" style="margin-top:12px"><p class="mute" style="margin:0">Qual é o significado de…</p><h2 style="font-size:2rem;margin:.2em 0">' + esc(q.c.f) + "</h2></div>" +
    q.opts.map((o, i) => { let cls = ""; if (QZ.ans !== null) cls = o === q.c ? "ok" : (i === QZ.ans ? "bad" : ""); return '<button class="opt ' + cls + '" data-act="qans" data-i="' + i + '" ' + (QZ.ans !== null ? "disabled" : "") + ">" + esc(o.b) + "</button>"; }).join("") +
    (QZ.ans !== null ? (q.c.n ? '<p class="mute">' + esc(q.c.n) + "</p>" : "") + '<button class="btn block" data-act="qnext">' + (QZ.i === 9 ? "Ver resultado" : "Próxima →") + "</button>" : "");
}
ACT.qans = el => { const q = QZ.qs[QZ.i], i = +el.dataset.i; QZ.ans = i; if (q.opts[i] === q.c) QZ.score++; refresh(); };
ACT.qnext = () => { QZ.i++; QZ.ans = null; refresh(); };
ACT.qrestart = (el, e) => { e.preventDefault(); QZ = null; refresh(); };

/* ---------- Plano de estudos ---------- */
function linkSections(h) {
  return h.replace(/\b(\d{1,2})\.(\d)\b/g, (m, a, b) => { const t = C.topics["m" + a + "-" + b]; return t && t.title.startsWith(a + "." + b) ? '<a href="#/curso/m' + a + "/m" + a + "-" + b + '">' + m + "</a>" : m; });
}
function planoView() {
  const start = S.data.studyStart ? new Date(S.data.studyStart + "T12:00") : null;
  const cur = start ? Math.max(0, Math.min(11, Math.floor(diffDays(new Date(), start) / 30.4))) : -1;
  const labels = ["Estudo do livro", "Leitura complementar", "Bíblia", "Prática e entregável"];
  const total = C.plan.length * 4, done = Object.keys(S.data.planChecks).filter(k => S.data.planChecks[k]).length;
  return '<div class="crumb"><a href="#/estudar">← Estudar</a></div><div class="pagehead"><div class="kick">Roteiro</div><h1>Plano de 12 meses</h1><p class="mute">Marque o que já fez em cada mês. Ajuste o ritmo à sua vida: o importante é a constância.</p></div>' +
    '<div class="card"><div class="row between"><b>Progresso</b><span class="tag">' + Math.round(done * 100 / total) + '%</span></div><div class="bar" style="margin:10px 0"><i style="width:' + Math.round(done * 100 / total) + '%"></i></div>' +
    '<label class="mute">Data de início do plano</label><input type="date" data-bind="studyStart" value="' + (S.data.studyStart || "") + '"></div>' +
    C.plan.map((r, mi) => '<div class="card" ' + (mi === cur ? 'style="border-color:var(--gold)"' : "") + '><div class="row between"><h3 style="margin:0">Mês ' + (mi + 1) + (mi === cur ? ' <span class="badge">agora</span>' : "") + "</h3></div>" +
      labels.map((lb, li) => { const k = mi + "-" + li; return '<label class="row" style="align-items:flex-start;padding:7px 0;border-top:1px dashed var(--line)"><input type="checkbox" data-bind="pchk" data-k="' + k + '" ' + (S.data.planChecks[k] ? "checked" : "") + ' style="margin-top:5px"><span><b class="mute" style="font-size:.72rem;text-transform:uppercase;letter-spacing:.05em">' + lb + "</b><br>" + (li === 0 ? linkSections(r[li + 1] || "") : (r[li + 1] || "")) + "</span></label>"; }).join("") + "</div>").join("");
}
BIND.studyStart = el => { S.data.studyStart = el.value; S.save(); refresh(); };
BIND.pchk = el => { S.data.planChecks[el.dataset.k] = el.checked; if (el.checked) S.bump(); S.save(); };

/* ---------- Bíblia: planos de leitura ---------- */
function bookList(sel) {
  const all = [...D.bible.at, ...D.bible.nt];
  if (sel === "all") return all; if (sel === "at") return D.bible.at; if (sel === "nt") return D.bible.nt;
  return sel.map(a => all.find(b => b[0] === a)).filter(Boolean);
}
function schedule(plan, days) {
  const ch = []; bookList(plan.books).forEach(([a, n, c]) => { for (let i = 1; i <= c; i++) ch.push([a, i]); });
  const out = [], per = ch.length / days;
  for (let d = 0; d < days; d++) {
    const a = Math.floor(d * per), b = Math.max(a + 1, Math.floor((d + 1) * per)), part = ch.slice(a, Math.min(b, ch.length)); if (!part.length) { out.push("—"); continue; }
    const segs = []; part.forEach(([bk, n]) => { const l = segs[segs.length - 1]; if (l && l.b === bk && l.e === n - 1) l.e = n; else segs.push({ b: bk, s: n, e: n }); });
    out.push(segs.map(s => s.b + " " + (s.s === s.e ? s.s : s.s + "–" + s.e)).join("; "));
  }
  return out;
}
function bibliaView() {
  const bp = S.data.bplans;
  return '<div class="crumb"><a href="#/estudar">← Estudar</a></div><div class="pagehead"><div class="kick">Palavra de Deus</div><h1>Planos de leitura bíblica</h1><p class="mute">Crie um plano e leia um pouco a cada dia. Use a Bíblia católica de sua preferência (veja o <a href="#/curso/m1/m1-3">módulo 1.3</a>).</p></div>' +
    bp.map(pl => { const plan = D.biblePlans.find(x => x.id === pl.planId), sch = schedule(plan, pl.days), idx = Math.max(0, Math.min(pl.days - 1, diffDays(new Date(), new Date(pl.start + "T12:00")))), nd = Object.keys(pl.checks).filter(k => pl.checks[k]).length;
      const win = sch.map((s, i) => [s, i]).filter(([s, i]) => i >= Math.max(0, idx - 1) && i <= idx + 5);
      return '<div class="card"><div class="row between"><h3 style="margin:0">' + esc(pl.name) + '</h3><button class="btn sm ghost" data-act="bdel" data-id="' + pl.id + '">Excluir</button></div><p class="mute">' + pl.days + " dias · início " + new Date(pl.start + "T12:00").toLocaleDateString("pt-BR") + " · " + nd + " dias lidos</p><div class=\"bar\" style=\"margin-bottom:10px\"><i style=\"width:" + Math.round(nd * 100 / pl.days) + '%"></i></div>' +
        '<div class="mute" style="margin-bottom:4px">Hoje (dia ' + (idx + 1) + "):</div><div style=\"font:700 1.3rem var(--serif);margin-bottom:8px\">" + esc(sch[idx]) + "</div>" +
        win.map(([s, i]) => '<label class="row" style="padding:6px 0;border-top:1px dashed var(--line)"><input type="checkbox" data-bind="bchk" data-id="' + pl.id + '" data-d="' + i + '" ' + (pl.checks[i] ? "checked" : "") + "><span><b>Dia " + (i + 1) + "</b> · " + esc(s) + (i === idx ? ' <span class="badge">hoje</span>' : "") + "</span></label>").join("") + "</div>"; }).join("") +
    '<div class="card"><h3>Novo plano</h3><label class="mute">Escolha</label><select id="bpsel">' + D.biblePlans.map(p => '<option value="' + p.id + '">' + p.name + " (" + p.days + " dias)</option>").join("") + '</select><label class="mute" style="display:block;margin-top:10px">Duração em dias</label><input type="text" inputmode="numeric" id="bpdays" value="' + D.biblePlans[0].days + '"><label class="mute" style="display:block;margin-top:10px">Data de início</label><input type="date" id="bpstart" value="' + dayKey() + '"><button class="btn block gold" style="margin-top:12px" data-act="bnew">Criar plano</button></div>' +
    '<div class="card"><p class="mute" style="margin:0">Dica: comece pelo Evangelho de Marcos e, em seguida, pelos Atos dos Apóstolos. Reze antes de ler e use a Lectio Divina em um trecho por dia.</p></div>';
}
V.estudar.after = (p) => { const s = $("#bpsel"); if (s) s.addEventListener("change", () => { $("#bpdays").value = D.biblePlans.find(x => x.id === s.value).days; }); };
ACT.bnew = () => { const pid = $("#bpsel").value, plan = D.biblePlans.find(x => x.id === pid), days = Math.max(3, Math.min(730, parseInt($("#bpdays").value) || plan.days)); S.data.bplans.push({ id: uid(), planId: pid, name: plan.name, days, start: $("#bpstart").value || dayKey(), checks: {} }); S.save(); UI.toast("Plano criado."); refresh(); };
ACT.bdel = el => { if (confirm("Excluir este plano?")) { S.data.bplans = S.data.bplans.filter(x => x.id !== el.dataset.id); S.save(); refresh(); } };
BIND.bchk = el => { const pl = S.data.bplans.find(x => x.id === el.dataset.id); pl.checks[el.dataset.d] = el.checked; if (el.checked) S.bump(); S.save(); };

/* ---------- Livros ---------- */
let bkFilter = "all";
function livrosView() {
  const st = k => (S.data.books[k] || {}).s || "";
  const list = C.books.filter(b => bkFilter === "all" || st(b.id) === bkFilter);
  const cnt = k => C.books.filter(b => st(b.id) === k).length;
  return '<div class="crumb"><a href="#/estudar">← Estudar</a></div><div class="pagehead"><div class="kick">Leituras</div><h1>Biblioteca do curso</h1><p class="mute">Livros citados nos módulos. Marque o que quer ler, está lendo ou já leu.</p></div>' +
    '<div class="seg">' + [["all", "Todos"], ["quero", "Quero ler (" + cnt("quero") + ")"], ["lendo", "Lendo (" + cnt("lendo") + ")"], ["lido", "Lidos (" + cnt("lido") + ")"]].map(([k, n]) => '<button class="' + (bkFilter === k ? "on" : "") + '" data-act="bkf" data-k="' + k + '">' + n + "</button>").join("") + "</div>" +
    list.map(b => '<div class="card" style="padding:12px 14px"><div style="font-size:.93rem">' + b.html + '</div><div class="row" style="margin-top:8px;justify-content:space-between"><a class="mute" href="#/curso/' + b.m + "/" + b.t + '">' + esc(C.by[b.m].label) + '</a><select data-bind="bks" data-id="' + b.id + '" style="width:auto;padding:6px 10px"><option value="">—</option><option value="quero" ' + (st(b.id) === "quero" ? "selected" : "") + '>Quero ler</option><option value="lendo" ' + (st(b.id) === "lendo" ? "selected" : "") + '>Lendo</option><option value="lido" ' + (st(b.id) === "lido" ? "selected" : "") + ">Lido</option></select></div></div>").join("") || '<div class="empty">Nenhum livro nesta lista.</div>';
}
ACT.bkf = el => { bkFilter = el.dataset.k; refresh(); };
BIND.bks = el => { S.data.books[el.dataset.id] = { s: el.value }; if (el.value === "lido") S.bump(); S.save(); };

/* ================= MAIS ================= */
V.mais = (p) => {
  const sub = p[0];
  if (sub === "lembretes") return lembretesView();
  if (sub === "diario") return diarioView();
  if (sub === "calendario") return calendarioView();
  if (sub === "config") return configView();
  const tot = Object.values(S.data.rosaries).reduce((a, b) => a + b, 0), pg = progress();
  const items = [["#/mais/lembretes", "🔔", "Lembretes de oração e estudo", "Terço, Liturgia das Horas, Angelus e mais"], ["#/mais/diario", "📓", "Diário espiritual", S.data.diary.length + " anotações"], ["#/mais/calendario", "🗓️", "Calendário litúrgico", "Tempos, cores e celebrações"], ["#/mais/config", "⚙️", "Configurações e backup", "Aparência, links e dados"]];
  return '<div class="pagehead"><h1>Mais</h1></div><div class="card"><div class="grid2"><div class="stat"><b>' + S.streak() + '</b><span class="mute">dias seguidos</span></div><div class="stat"><b>' + tot + '</b><span class="mute">terços rezados</span></div><div class="stat"><b>' + pg.d + '</b><span class="mute">seções concluídas</span></div><div class="stat"><b>' + Object.keys(S.data.cards).length + '</b><span class="mute">cartões estudados</span></div></div></div>' +
    '<div class="card list">' + items.map(([h, i, t, d]) => '<a class="item" href="' + h + '"><div class="ico">' + i + '</div><div class="grow"><div class="t">' + t + '</div><div class="mute">' + d + '</div></div><span class="chev">›</span></a>').join("") + "</div>" +
    '<div class="card"><h3>Sobre o app</h3><p class="mute" style="margin:0">Holy reúne o conteúdo do livro-guia “Curso de Fé, Teologia e História” com ferramentas de oração e estudo. Os dados ficam apenas neste aparelho. O material é de caráter formativo e não substitui o acompanhamento de um padre, de um catequista ou os textos oficiais da Igreja.</p></div>';
};

/* ---------- Lembretes ---------- */
function lembretesView() {
  const perm = "Notification" in window ? Notification.permission : "unsupported";
  const permTxt = { granted: "Notificações ativadas neste aparelho ✓", denied: "Notificações bloqueadas no navegador. Libere nas configurações do site.", default: "Notificações ainda não ativadas.", unsupported: "Este navegador não suporta notificações." }[perm];
  return '<div class="crumb"><a href="#/mais">← Mais</a></div><div class="pagehead"><div class="kick">Constância</div><h1>Lembretes</h1><p class="mute">Escolha os momentos de oração e estudo do seu dia.</p></div>' +
    '<div class="card"><h3>Como receber os avisos</h3><p class="mute">' + permTxt + '</p><div class="row"><button class="btn" data-act="notifon">Ativar notificações</button><button class="btn ghost" data-act="notifytest">Testar</button></div>' +
    '<p class="mute" style="margin-top:12px">⚠️ Navegadores só disparam avisos do app enquanto ele está aberto ou instalado e ativo. Para <b>lembretes confiáveis com o app fechado</b>, baixe o calendário e importe no seu celular: alarmes diários nos horários escolhidos.</p><button class="btn gold block" data-act="icsdl">📅 Baixar lembretes para o calendário (.ics)</button></div>' +
    R.list().map(r => '<div class="card" style="padding:12px 14px"><div class="row between"><div style="flex:1"><b>' + esc(r.label) + '</b></div><label class="sw"><input type="checkbox" data-bind="rem_on" data-id="' + r.id + '" ' + (r.on ? "checked" : "") + '><i></i></label></div>' +
      '<div class="row" style="margin-top:10px"><input type="time" data-bind="rem_time" data-id="' + r.id + '" value="' + r.time + '" style="width:130px"><div class="days">' + ["D", "S", "T", "Q", "Q", "S", "S"].map((d, i) => '<button class="' + (r.days.includes(i) ? "on" : "") + '" data-act="remday" data-id="' + r.id + '" data-d="' + i + '">' + d + "</button>").join("") + "</div></div></div>").join("") +
    '<div class="card"><p class="mute" style="margin:0">Dica: no iPhone, adicione o app à Tela de Início (Compartilhar → Adicionar à Tela de Início) para ativar notificações. No Android, use “Instalar app” no menu do navegador.</p></div>';
}
BIND.rem_on = el => { R.set(el.dataset.id, { on: el.checked }); if (el.checked && "Notification" in window && Notification.permission === "default") R.ask(); };
BIND.rem_time = el => { R.set(el.dataset.id, { time: el.value }); };
ACT.remday = el => { const id = el.dataset.id, d = +el.dataset.d, cur = R.list().find(r => r.id === id).days.slice(); const i = cur.indexOf(d); if (i >= 0) cur.splice(i, 1); else cur.push(d); R.set(id, { days: cur }); refresh(); };
ACT.notifon = async () => { const r = await R.ask(); UI.toast(r === "granted" ? "Notificações ativadas." : "Não foi possível ativar as notificações."); refresh(); };
ACT.notifytest = () => R.notify({ id: "teste", label: "Teste de lembrete", body: "Se você viu isto, o aviso está funcionando.", route: "#/mais/lembretes" });
ACT.icsdl = () => { R.download(); UI.toast("Arquivo .ics gerado. Abra-o para adicionar ao calendário."); };

/* ---------- Diário ---------- */
let dFilter = "all";
function diarioView() {
  const types = ["all", ...new Set(S.data.diary.map(d => d.type))];
  const list = S.data.diary.filter(d => dFilter === "all" || d.type === dFilter);
  return '<div class="crumb"><a href="#/mais">← Mais</a></div><div class="pagehead"><div class="kick">Memória</div><h1>Diário espiritual</h1></div>' +
    '<div class="card"><input type="text" id="dt" placeholder="Título (opcional)"><textarea id="dx" style="margin-top:8px" placeholder="Anote graças recebidas, propósitos, intenções de oração…"></textarea><button class="btn block" style="margin-top:10px" data-act="dsave">Salvar anotação</button></div>' +
    '<div class="seg">' + types.map(t => '<button class="' + (dFilter === t ? "on" : "") + '" data-act="dfil" data-k="' + esc(t) + '">' + (t === "all" ? "Tudo" : esc(t)) + "</button>").join("") + "</div>" +
    (list.map(d => '<div class="card"><div class="row between"><span class="tag">' + esc(d.type) + '</span><span class="mute">' + new Date(d.date + "T12:00").toLocaleDateString("pt-BR") + '</span></div><b style="display:block;margin:6px 0">' + esc(d.title) + '</b><div class="read" style="font-size:.95rem;white-space:pre-wrap">' + esc(d.text) + '</div><button class="btn sm ghost" style="margin-top:8px" data-act="ddel" data-id="' + d.id + '">Excluir</button></div>').join("") || '<div class="empty">Nenhuma anotação ainda.</div>') +
    (list.length ? '<button class="btn ghost block" data-act="dexp">Exportar diário (.txt)</button>' : "");
}
ACT.dsave = () => { const t = $("#dx").value.trim(); if (!t) return UI.toast("Escreva algo primeiro."); S.data.diary.unshift({ id: uid(), date: dayKey(), type: "Anotação", title: $("#dt").value.trim() || "Anotação", text: t }); S.bump(); S.save(); UI.toast("Anotação salva."); refresh(); };
ACT.dfil = el => { dFilter = el.dataset.k; refresh(); };
ACT.ddel = el => { if (confirm("Excluir esta anotação?")) { S.data.diary = S.data.diary.filter(d => d.id !== el.dataset.id); S.save(); refresh(); } };
ACT.dexp = () => { const txt = S.data.diary.map(d => d.date + " · " + d.type + " · " + d.title + "\n" + d.text).join("\n\n———\n\n"); download("diario-holy.txt", txt, "text/plain"); };
function download(name, txt, type) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([txt], { type })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 3000); }

/* ---------- Calendário litúrgico ---------- */
let CAL = null;
function calendarioView() {
  const n = new Date(); if (!CAL) CAL = { y: n.getFullYear(), m: n.getMonth(), sel: dayKey(n) };
  const first = new Date(CAL.y, CAL.m, 1, 12), nd = new Date(CAL.y, CAL.m + 1, 0).getDate(), lead = first.getDay(), sel = new Date(CAL.sel + "T12:00"), si = L.info(sel);
  let cells = "";
  for (let i = 0; i < lead; i++) cells += "<div></div>";
  for (let d = 1; d <= nd; d++) { const dt = new Date(CAL.y, CAL.m, d, 12), k = dayKey(dt), inf = L.info(dt), isSel = k === CAL.sel, today = k === dayKey(n);
    cells += '<button data-act="calsel" data-k="' + k + '" style="border:' + (isSel ? "2px solid var(--gold)" : "1px solid var(--line)") + ';background:' + (today ? "var(--soft)" : "var(--card)") + ';border-radius:12px;padding:5px 0 4px;text-align:center;cursor:pointer;color:var(--ink);font:600 .85rem var(--sans)">' + d + '<div style="height:5px;margin:3px 8px 0;border-radius:4px;background:' + inf.color + ';border:1px solid rgba(0,0,0,.15)"></div><div style="font-size:.6rem;height:11px">' + (inf.feasts.length ? "★" : "") + "</div></button>"; }
  return '<div class="crumb"><a href="#/mais">← Mais</a></div><div class="pagehead"><div class="kick">Tempo e graça</div><h1>Calendário litúrgico</h1></div>' +
    '<div class="card"><div class="row between" style="margin-bottom:10px"><button class="iconbtn" data-act="calnav" data-d="-1">‹</button><b style="font-family:var(--serif);font-size:1.3rem">' + cap(MESES[CAL.m]) + " " + CAL.y + '</b><button class="iconbtn" data-act="calnav" data-d="1">›</button></div>' +
    '<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:5px;text-align:center;font-size:.7rem;color:var(--mute);margin-bottom:5px">' + "DSTQQSS".split("").map(x => "<div>" + x + "</div>").join("") + '</div><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:5px">' + cells + "</div></div>" +
    '<div class="card"><span class="chip" style="background:var(--soft);color:var(--ink)"><i style="background:' + si.color + '"></i>' + si.season + " · " + si.cname + "</span><h3 style=\"margin-top:10px\">" + fmtLong(sel) + "</h3><p style=\"margin:0 0 6px\"><b>" + esc(si.name) + '</b></p><p class="mute" style="margin:0">Ano ' + si.cycle + " (domingos) · Ciclo " + si.wcycle + " (dias de semana)</p>" + si.feasts.map(f => '<div class="item"><div class="ico">⭐</div><div class="grow"><div class="t">' + esc(f.name) + '</div><div class="mute">' + esc(f.type) + (f.note ? " · " + esc(f.note) : "") + "</div></div></div>").join("") + "</div>" +
    '<div class="card"><h3>Legenda das cores</h3><p class="mute" style="margin:0">Verde: Tempo Comum · Roxo: Advento e Quaresma · Branco: Natal e Páscoa · Vermelho: Paixão e Pentecostes · Rosa: 3º do Advento e 4º da Quaresma. As datas e dias de preceito podem variar por diocese; confirme na sua paróquia.</p></div>';
}
ACT.calsel = el => { CAL.sel = el.dataset.k; refresh(); };
ACT.calnav = el => { CAL.m += +el.dataset.d; if (CAL.m < 0) { CAL.m = 11; CAL.y--; } if (CAL.m > 11) { CAL.m = 0; CAL.y++; } refresh(); };

/* ---------- Configurações ---------- */
function applySettings() {
  const r = document.documentElement, t = S.data.theme; r.dataset.theme = t === "light" ? "light" : t; r.style.setProperty("--fs", S.data.fs); document.body.dataset.font = S.data.font;
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = (t === "dark" || (t === "auto" && matchMedia("(prefers-color-scheme: dark)").matches)) ? "#0E1714" : "#1E3D34";
}
let deferredInstall = null;
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); deferredInstall = e; });
function configView() {
  const s = S.data;
  return '<div class="crumb"><a href="#/mais">← Mais</a></div><div class="pagehead"><h1>Configurações</h1></div>' +
    '<div class="card"><label class="mute">Seu nome (para a saudação)</label><input type="text" data-bind="cfg" data-k="name" value="' + esc(s.name) + '" placeholder="Opcional"></div>' +
    '<div class="card"><h3>Aparência</h3><div class="seg">' + [["auto", "Auto"], ["light", "Claro"], ["dark", "Escuro"], ["sepia", "Sépia"]].map(([k, n]) => '<button class="' + (s.theme === k ? "on" : "") + '" data-act="theme" data-k="' + k + '">' + n + "</button>").join("") + '</div><div class="row between"><span>Tamanho do texto</span><div class="row"><button class="btn sm ghost" data-act="fs" data-d="-0.08">A−</button><button class="btn sm ghost" data-act="fs" data-d="0.08">A+</button></div></div>' +
    '<div class="row between" style="margin-top:12px"><span>Fonte de leitura</span><div class="seg" style="margin:0"><button class="' + (s.font === "serif" ? "on" : "") + '" data-act="font" data-k="serif">Serifada</button><button class="' + (s.font === "sans" ? "on" : "") + '" data-act="font" data-k="sans">Sem serifa</button></div></div></div>' +
    '<div class="card"><h3>Links de leituras e Liturgia das Horas</h3><p class="mute">Cole aqui o endereço do site que você prefere usar para as leituras do dia e para os textos da Liturgia das Horas.</p><label class="mute">Liturgia diária (Missa)</label><input type="text" data-bind="cfglink" data-k="liturgia" value="' + esc(s.links.liturgia) + '"><label class="mute" style="display:block;margin-top:8px">Liturgia das Horas</label><input type="text" data-bind="cfglink" data-k="horas" value="' + esc(s.links.horas) + '"></div>' +
    '<div class="card"><h3>Instalar e backup</h3><div class="row"><button class="btn" data-act="install">Instalar app</button><button class="btn ghost" data-act="bkexp">Exportar backup</button><label class="btn ghost" style="cursor:pointer">Importar<input type="file" accept=".json" data-bind="bkimp" hidden></label></div><p class="mute" style="margin-top:10px">Seus dados ficam só neste aparelho. Exporte um backup para não perder o progresso ao trocar de celular.</p></div>' +
    '<div class="card"><h3>Zona de cuidado</h3><button class="btn ghost" style="border-color:#B33;color:#B33" data-act="reset">Apagar todos os dados do app</button></div>';
}
BIND.cfg = el => { S.data[el.dataset.k] = el.value; S.save(); };
BIND.cfglink = el => { S.data.links[el.dataset.k] = el.value; S.save(); };
ACT.theme = el => { S.data.theme = el.dataset.k; S.save(); applySettings(); refresh(); };
ACT.font = el => { S.data.font = el.dataset.k; S.save(); applySettings(); refresh(); };
ACT.fs = el => { S.data.fs = Math.max(.85, Math.min(1.5, +(S.data.fs + +el.dataset.d).toFixed(2))); S.save(); applySettings(); };
ACT.install = async () => { if (deferredInstall) { deferredInstall.prompt(); deferredInstall = null; } else UI.modal('<h3>Instalar o app</h3><p><b>iPhone/iPad:</b> toque em Compartilhar e depois em “Adicionar à Tela de Início”.</p><p><b>Android (Chrome):</b> menu ⋮ → “Instalar app” ou “Adicionar à tela inicial”.</p><button class="btn block" data-act="close">Entendi</button>'); };
ACT.bkexp = () => download("holy-backup-" + dayKey() + ".json", S.export(), "application/json");
BIND.bkimp = el => { const f = el.files[0]; if (!f) return; f.text().then(t => { try { S.import(t); applySettings(); UI.toast("Backup importado."); refresh(); } catch (e) { UI.toast("Arquivo inválido."); } }); };
ACT.reset = () => { if (confirm("Apagar todo o progresso, notas e configurações deste aparelho?")) { localStorage.removeItem(KEY); S.load(); applySettings(); UI.toast("Dados apagados."); location.hash = "#/hoje"; } };
