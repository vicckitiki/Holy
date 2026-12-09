/* Orar: terço, Liturgia das Horas, orações, Lectio Divina, exame */
function refresh() { const parts = (location.hash.replace(/^#\/?/, "") || "hoje").split("/").map(decodeURIComponent); const fn = V[parts[0]] || V.hoje; view().innerHTML = fn(parts.slice(1)); if (fn.after) fn.after(parts.slice(1)); }
const prayerByTitle = t => C.prayers.find(p => p.title.toLowerCase().startsWith(t.toLowerCase()));
const prayerBox = (title, extra) => { const p = prayerByTitle(title); return p ? '<div class="prayer"><b style="font-style:normal">' + esc(p.title) + "</b><br>" + p.html + "</div>" : ""; };

V.orar = (p) => {
  const sub = p[0];
  if (sub === "terco") return tercoView();
  if (sub === "horas") return p[1] ? horaView(p[1]) : horasView();
  if (sub === "oracoes") return oracoesView();
  if (sub === "lectio") return lectioView();
  if (sub === "exame") return exameView();
  const now = new Date(), my = D.mysteries[D.mysteryOfDay(now)];
  const items = [["#/orar/terco", "📿", "Santo Terço guiado", "Mistérios " + my.name + " de hoje, com meditação em cada dezena"], ["#/orar/horas", "🕰️", "Liturgia das Horas", "Roteiros de Laudes, Hora Média, Vésperas e Completas"],
    ["#/orar/oracoes", "🙏", "Biblioteca de orações", C.prayers.length + " orações essenciais, com favoritos"], ["#/orar/lectio", "📖", "Lectio Divina guiada", "Leia, medite, reze e contemple, com cronômetro"],
    ["#/orar/exame", "🕯️", "Exame de consciência", "Examen inaciano e perguntas por área da vida"]];
  return '<div class="pagehead"><div class="kick">Vida de oração</div><h1>Orar</h1><p class="mute">A oração é diálogo. Comece pequeno, seja constante.</p></div><div class="card list">' +
    items.map(([h, i, t, d]) => '<a class="item" href="' + h + '"><div class="ico">' + i + '</div><div class="grow"><div class="t">' + t + '</div><div class="mute">' + d + '</div></div><span class="chev">›</span></a>').join("") + "</div>" +
    '<div class="card"><h3>Como rezar bem</h3><p class="read" style="margin:0">Reserve um horário fixo, desligue o celular, faça o sinal da cruz, peça a ajuda do Espírito Santo e comece com 5 a 10 minutos. Veja a oficina completa no <a href="#/curso/m4/m4-1">módulo 4.1</a>.</p></div>';
};

/* ---------- Terço ---------- */
let T = null;
function tercoSteps(key) {
  const my = D.mysteries[key], steps = [];
  steps.push({ k: "sign", title: "Sinal da Cruz", pr: "Sinal da Cruz" }, { k: "creed", title: "Creio", pr: "Credo (Símbolo dos Apóstolos)" }, { k: "pn", title: "Pai-Nosso", pr: "Pai-Nosso" },
    { k: "am", title: "Três Ave-Marias", pr: "Ave-Maria", beads: 3, note: "Pelo aumento da fé, da esperança e da caridade." }, { k: "gl", title: "Glória", pr: "Glória ao Pai" });
  my.items.forEach((it, i) => {
    steps.push({ k: "my", title: (i + 1) + "º mistério " + my.name.toLowerCase().slice(0, -1) + (my.name === "Gozosos" || my.name === "Luminosos" || my.name === "Dolorosos" || my.name === "Gloriosos" ? "" : ""), mys: it, dec: i + 1 },
      { k: "pn", title: "Pai-Nosso", pr: "Pai-Nosso", dec: i + 1 }, { k: "am", title: "Dez Ave-Marias", pr: "Ave-Maria", beads: 10, dec: i + 1, mys: it },
      { k: "gl", title: "Glória e jaculatória", pr: "Glória ao Pai", dec: i + 1, fat: true });
  });
  steps.push({ k: "sr", title: "Salve Rainha", pr: "Salve Rainha" }, { k: "end", title: "Sinal da Cruz final", pr: "Sinal da Cruz", last: true });
  return steps;
}
function tercoView() {
  if (!T) T = { my: D.mysteryOfDay(new Date()), i: 0, c: 0 };
  const my = D.mysteries[T.my], steps = tercoSteps(T.my), st = steps[T.i], pct = Math.round(T.i * 100 / (steps.length - 1));
  let h = '<div class="crumb"><a href="#/orar">← Orar</a></div><div class="pagehead"><div class="kick" style="color:' + my.color + '">Santo Terço</div><h1>Mistérios ' + my.name + "</h1><p class=\"mute\">" + my.intro + "</p></div>" +
    '<div class="seg">' + Object.keys(D.mysteries).map(k => '<button class="' + (k === T.my ? "on" : "") + '" data-act="tmys" data-k="' + k + '">' + D.mysteries[k].name + "</button>").join("") + '</div><div class="bar" style="margin-bottom:14px"><i style="width:' + pct + '%"></i></div>';
  h += '<div class="card"><div class="row between"><span class="tag">' + (st.dec ? "Dezena " + st.dec + " de 5" : st.last ? "Final" : "Orações iniciais") + '</span><span class="mute">' + (T.i + 1) + "/" + steps.length + "</span></div>";
  if (st.k === "my") h += '<h2 style="margin-top:10px">' + esc(st.mys.t) + '</h2><p class="mute"><b>' + esc(st.mys.ref) + '</b> · Fruto: ' + esc(st.mys.fruit) + '</p><p class="read" style="font-size:1.12rem">' + esc(st.mys.med) + "</p><p class=\"mute\">Anuncie o mistério e faça um instante de silêncio.</p>";
  else { h += '<h2 style="margin-top:10px">' + esc(st.title) + "</h2>"; if (st.note) h += '<p class="mute">' + st.note + "</p>"; if (st.mys) h += '<p class="mute">' + esc(st.mys.t) + " · " + esc(st.mys.ref) + "</p>"; if (st.pr) h += prayerBox(st.pr); if (st.fat) h += '<div class="prayer"><b style="font-style:normal">Jaculatória de Fátima</b><br>Ó meu Jesus, perdoai-nos, livrai-nos do fogo do inferno, levai as almas todas para o céu, principalmente as que mais precisarem.</div>'; }
  if (st.beads) {
    h += '<div class="beads">' + Array.from({ length: st.beads }, (_, i) => '<span class="bead ' + (i < T.c ? "on" : "") + (i === T.c ? " cur" : "") + '"></span>').join("") + "</div>" +
      '<button class="bigtap" data-act="tbead"><b>' + T.c + "/" + st.beads + "</b>Toque a cada Ave-Maria rezada</button>";
  }
  h += '<div class="row" style="margin-top:14px"><button class="btn ghost" data-act="tprev" ' + (T.i === 0 ? "disabled" : "") + ">← Voltar</button>" + (st.last ? '<button class="btn gold" style="flex:1" data-act="tfinish">Concluir terço ✓</button>' : '<button class="btn" style="flex:1" data-act="tnext">Próximo →</button>') + "</div></div>";
  h += '<div class="card"><h3>Mistérios por dia da semana</h3><p class="mute" style="margin:0">Segunda e sábado: Gozosos · Terça e sexta: Dolorosos · Quarta e domingo: Gloriosos · Quinta: Luminosos. Leia mais sobre o terço no <a href="#/curso/m6/m6-4">módulo 6.4</a>.</p></div>';
  return h;
}
ACT.tmys = el => { T = { my: el.dataset.k, i: 0, c: 0 }; refresh(); };
ACT.tbead = () => { const st = tercoSteps(T.my)[T.i]; if (T.c < st.beads) T.c++; if (navigator.vibrate) navigator.vibrate(12); if (T.c >= st.beads) { UI.toast("Dezena completa. Toque em Próximo."); } refresh(); };
ACT.tnext = () => { const n = tercoSteps(T.my).length; if (T.i < n - 1) { T.i++; T.c = 0; } refresh(); window.scrollTo(0, 0); keepAwake(); };
ACT.tprev = () => { if (T.i > 0) { T.i--; T.c = 0; } refresh(); };
ACT.tfinish = () => { const d = dayKey(); S.data.rosaries[d] = (S.data.rosaries[d] || 0) + 1; S.bump(); S.bump("activity", 1); S.save(); T = null; UI.toast("Terço concluído. Deus te abençoe!"); location.hash = "#/orar"; };
let wl = null; async function keepAwake() { try { if (!wl && navigator.wakeLock) { wl = await navigator.wakeLock.request("screen"); wl.addEventListener("release", () => wl = null); } } catch (e) {} }

/* ---------- Liturgia das Horas ---------- */
function horasView() {
  const now = hourNow();
  return '<div class="crumb"><a href="#/orar">← Orar</a></div><div class="pagehead"><div class="kick">Oração da Igreja</div><h1>Liturgia das Horas</h1><p class="mute">A oração oficial da Igreja ao longo do dia, feita de salmos, cânticos e leituras. Aqui estão os roteiros; para os textos de hoje, use o link nas configurações.</p></div>' +
    '<div class="card list">' + D.hours.map(h => '<a class="item" href="#/orar/horas/' + h.id + '"><div class="ico">' + h.icon + '</div><div class="grow"><div class="t">' + h.name + (h.id === now ? ' <span class="badge">agora</span>' : "") + '</div><div class="mute">' + h.latin + " · sugestão " + (R.list().find(r => r.id === h.id) ? R.list().find(r => r.id === h.id).time : h.time) + (S.data.hoursDone[dayKey() + h.id] ? " · ✓ hoje" : "") + '</div></div><span class="chev">›</span></a>').join("") + "</div>" +
    '<div class="card"><a class="btn block" href="' + esc(S.data.links.horas) + '" target="_blank" rel="noopener">Textos de hoje (Liturgia das Horas) ↗</a><p class="mute" style="margin-top:8px">O link pode ser alterado em Mais → Configurações. Para lembretes, vá em <a href="#/mais/lembretes">Lembretes</a>.</p></div>';
}
function horaView(id) {
  const h = D.hours.find(x => x.id === id); if (!h) return '<div class="empty">Hora não encontrada.</div>';
  const done = S.data.hoursDone[dayKey() + id];
  return '<div class="crumb"><a href="#/orar/horas">← Liturgia das Horas</a></div><div class="pagehead"><div class="kick">' + h.latin + "</div><h1>" + h.icon + " " + h.name + '</h1><p class="mute">' + h.summary + "</p></div>" +
    '<div class="card"><h3>Quando rezar</h3><p style="margin:0">' + h.when + '</p></div><div class="card"><h3>Roteiro passo a passo</h3><ol class="steps">' + h.steps.map(s => "<li>" + s + "</li>").join("") + "</ol></div>" +
    '<div class="card"><h3>Orações úteis</h3>' + ["Sinal da Cruz", "Pai-Nosso", id === "completas" ? "Ato de Contrição" : "Glória ao Pai"].map(t => prayerBox(t)).join("") + (id === "completas" ? prayerBox("Salve Rainha") : "") + "</div>" +
    '<div class="card"><a class="btn block" href="' + esc(S.data.links.horas) + '" target="_blank" rel="noopener">Abrir os textos de hoje ↗</a><p class="mute" style="margin:8px 0 0">Os salmos, hinos e leituras mudam a cada dia e a cada semana do saltério. Aprofunde-se nos <a href="#/curso/m4/m4-1">salmos por situação (módulo 4.1)</a> e nos <a href="#/curso/m9">Padres da Igreja (módulo 9)</a> para o Ofício das Leituras.</p></div>' +
    '<div class="sticky-actions"><button class="btn ' + (done ? "ghost" : "gold") + '" data-act="hourdone" data-id="' + id + '">' + (done ? "✓ Rezada hoje" : "Marcar como rezada hoje") + "</button></div>";
}
ACT.hourdone = el => { const k = dayKey() + el.dataset.id; if (S.data.hoursDone[k]) delete S.data.hoursDone[k]; else { S.data.hoursDone[k] = 1; S.bump(); UI.toast("Oração registrada."); } S.save(); refresh(); };

/* ---------- Orações ---------- */
let prayFilter = "";
function oracoesView() {
  const list = C.prayers.filter(p => !prayFilter || norm(p.title).includes(norm(prayFilter)) || norm(plain(p.html)).includes(norm(prayFilter)));
  const onlyFav = prayFilter === "★";
  return '<div class="crumb"><a href="#/orar">← Orar</a></div><div class="pagehead"><h1>Orações</h1><p class="mute">Textos tradicionais em português. Toque para abrir.</p></div>' +
    '<div class="row" style="margin-bottom:12px"><input type="search" id="pq" placeholder="Buscar oração…" value="' + (onlyFav ? "" : esc(prayFilter)) + '" style="flex:1"><button class="btn ghost" data-act="pfav">★ Favoritas</button></div>' +
    (list.filter(p => !onlyFav || S.data.favs[p.title]).map(p => '<details class="card" style="padding:0"><summary style="padding:14px 16px;cursor:pointer;display:flex;justify-content:space-between;align-items:center;font-family:var(--serif);font-size:1.2rem;font-weight:700">' + esc(p.title) + '<span data-act="favp" data-t="' + esc(p.title) + '" style="font-size:1.3rem;color:var(--gold)">' + (S.data.favs[p.title] ? "★" : "☆") + '</span></summary><div class="prayer" style="margin:0 12px 14px">' + p.html + "</div></details>").join("") || '<div class="empty">Nenhuma oração encontrada.</div>');
}
V.orar.after = (p) => { const q = $("#pq"); if (q) q.addEventListener("input", () => { prayFilter = q.value; const pos = q.selectionStart; refresh(); const n = $("#pq"); n.focus(); n.setSelectionRange(pos, pos); }); };
ACT.pfav = () => { prayFilter = prayFilter === "★" ? "" : "★"; refresh(); };
ACT.favp = (el, e) => { e.preventDefault(); e.stopPropagation(); const t = el.dataset.t; if (S.data.favs[t]) delete S.data.favs[t]; else S.data.favs[t] = 1; S.save(); el.textContent = S.data.favs[t] ? "★" : "☆"; };

/* ---------- Lectio Divina ---------- */
let LD = { step: 0, ref: "", n: ["", "", "", ""], sec: 0, timer: null };
const LSTEPS = [["Lectio · Ler", "Leia o texto devagar, duas vezes. O que diz o texto? Quem são os personagens? Que palavra chama sua atenção?", 180], ["Meditatio · Meditar", "O que Deus me diz por meio desta passagem? Onde me vejo na cena?", 240], ["Oratio · Rezar", "Responda a Deus com suas palavras: agradeça, peça perdão, faça um pedido.", 180], ["Contemplatio · Contemplar", "Fique em silêncio diante de Deus, sem muitas palavras. Termine com um propósito concreto.", 180]];
function lectioView() {
  const st = LSTEPS[LD.step], m = Math.floor(LD.sec / 60), s = pad(LD.sec % 60);
  return '<div class="crumb"><a href="#/orar">← Orar</a></div><div class="pagehead"><div class="kick">Leitura orante</div><h1>Lectio Divina</h1></div>' +
    '<div class="card"><label class="mute">Passagem bíblica (ex.: Mc 4,35-41 ou o Evangelho do dia)</label><input type="text" id="lref" value="' + esc(LD.ref) + '" placeholder="Digite a referência"><a class="btn sm ghost" style="margin-top:10px" href="' + esc(S.data.links.liturgia) + '" target="_blank" rel="noopener">Ver leituras do dia ↗</a></div>' +
    '<div class="seg">' + LSTEPS.map((x, i) => '<button class="' + (i === LD.step ? "on" : "") + '" data-act="lstep" data-i="' + i + '">' + (i + 1) + "</button>").join("") + '</div>' +
    '<div class="card"><span class="tag">Passo ' + (LD.step + 1) + " de 4</span><h2 style=\"margin-top:8px\">" + st[0] + '</h2><p class="read">' + st[1] + '</p><textarea data-bind="ln" data-i="' + LD.step + '" placeholder="Anote o que Deus lhe mostrar…">' + esc(LD.n[LD.step]) + '</textarea>' +
    '<div class="row between" style="margin-top:12px"><div><b style="font:700 1.8rem var(--serif)">' + m + ":" + s + '</b></div><div class="row"><button class="btn sm" data-act="ltimer">' + (LD.timer ? "Pausar" : "Iniciar cronômetro") + '</button><button class="btn sm ghost" data-act="lreset">Zerar</button></div></div></div>' +
    '<div class="row"><button class="btn ghost" data-act="lstepd" data-d="-1" ' + (LD.step === 0 ? "disabled" : "") + '>← Voltar</button>' + (LD.step < 3 ? '<button class="btn" style="flex:1" data-act="lstepd" data-d="1">Próximo →</button>' : '<button class="btn gold" style="flex:1" data-act="lsave">Salvar no diário ✓</button>') + "</div>";
}
V.orar.after2 = null;
BIND.ln = el => { LD.n[+el.dataset.i] = el.value; };
ACT.lstep = el => { LD.step = +el.dataset.i; LD.sec = LSTEPS[LD.step][2]; stopLT(); refresh(); };
ACT.lstepd = el => { LD.step = Math.max(0, Math.min(3, LD.step + +el.dataset.d)); LD.sec = LSTEPS[LD.step][2]; stopLT(); refresh(); };
function stopLT() { clearInterval(LD.timer); LD.timer = null; }
ACT.ltimer = () => { if (LD.timer) { stopLT(); refresh(); return; } if (!LD.sec) LD.sec = LSTEPS[LD.step][2]; LD.timer = setInterval(() => { LD.sec--; if (LD.sec <= 0) { stopLT(); LD.sec = 0; UI.toast("Tempo concluído. Prossiga com calma."); if (navigator.vibrate) navigator.vibrate([200, 100, 200]); } if (/#\/orar\/lectio/.test(location.hash)) refresh(); }, 1000); refresh(); };
ACT.lreset = () => { stopLT(); LD.sec = LSTEPS[LD.step][2]; refresh(); };
ACT.lsave = () => { const ref = ($("#lref") || {}).value || LD.ref; const txt = LSTEPS.map((s, i) => "• " + s[0] + ": " + (LD.n[i] || "—")).join("\n"); S.data.diary.unshift({ id: uid(), date: dayKey(), type: "Lectio Divina", title: ref || "Lectio Divina", text: txt }); S.bump(); S.save(); LD = { step: 0, ref: "", n: ["", "", "", ""], sec: 0, timer: null }; UI.toast("Lectio salva no diário."); location.hash = "#/mais/diario"; };
document.addEventListener("input", e => { if (e.target.id === "lref") LD.ref = e.target.value; });

/* ---------- Exame de consciência ---------- */
let EX = { checks: {}, text: "" };
function exameView() {
  return '<div class="crumb"><a href="#/orar">← Orar</a></div><div class="pagehead"><div class="kick">Examen</div><h1>Exame de consciência</h1><p class="mute">Reze à noite, com calma. Não é um tribunal, mas um encontro com a misericórdia.</p></div>' +
    '<div class="card"><h3>Em cinco passos (exame inaciano)</h3><ol class="steps"><li><b>Gratidão:</b> do que sou grato hoje?</li><li><b>Pedir luz:</b> invoque o Espírito Santo.</li><li><b>Rever o dia:</b> onde senti paz e amor? Onde senti pressa ou egoísmo?</li><li><b>Pedir perdão:</b> reconheça as falhas e confie na misericórdia.</li><li><b>Olhar para amanhã:</b> um propósito curto e concreto.</li></ol></div>' +
    D.exam.map(([t, qs], gi) => '<div class="card"><h3>' + t + "</h3>" + qs.map((q, qi) => '<label class="row" style="padding:6px 0;align-items:flex-start"><input type="checkbox" data-bind="exq" data-k="' + gi + "-" + qi + '" ' + (EX.checks[gi + "-" + qi] ? "checked" : "") + ' style="margin-top:4px"><span>' + q + "</span></label>").join("") + "</div>").join("") +
    '<div class="card"><h3>Anotação</h3><textarea data-bind="exn" placeholder="Propósito para amanhã, gratidão…">' + esc(EX.text) + '</textarea><div class="row" style="margin-top:10px"><button class="btn gold" data-act="exsave">Salvar no diário</button><a class="btn ghost" href="#/orar/oracoes">Ato de contrição</a></div></div>' +
    '<div class="card"><p class="mute" style="margin:0">O exame não substitui a Confissão sacramental. Veja como se preparar no <a href="#/curso/m4/m4-3">módulo 4.3 (sacramentos)</a>.</p></div>';
}
BIND.exq = el => { EX.checks[el.dataset.k] = el.checked; };
BIND.exn = el => { EX.text = el.value; };
ACT.exsave = () => { const marked = []; D.exam.forEach(([t, qs], gi) => qs.forEach((q, qi) => { if (EX.checks[gi + "-" + qi]) marked.push("• " + t + ": " + q); })); S.data.diary.unshift({ id: uid(), date: dayKey(), type: "Exame de consciência", title: "Exame do dia", text: (marked.join("\n") || "(sem itens marcados)") + "\n\n" + EX.text }); S.bump(); S.save(); EX = { checks: {}, text: "" }; UI.toast("Exame salvo no diário."); location.hash = "#/mais/diario"; };
