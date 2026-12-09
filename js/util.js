/* Utilidades: estado, datas, calendário litúrgico, lembretes */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = t => String(t ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const plain = h => String(h ?? "").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();
const pad = n => String(n).padStart(2, "0");
const dayKey = (d = new Date()) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
const DIAS = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];
const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const fmtLong = d => cap(DIAS[d.getDay()]) + ", " + d.getDate() + " de " + MESES[d.getMonth()] + " de " + d.getFullYear();
const fmtShort = d => d.getDate() + " de " + MESES[d.getMonth()];

/* ---------- Estado persistente ---------- */
const KEY = "holy:v1";
const DEFAULT = { name: "", theme: "auto", fs: 1, font: "serif", done: {}, notes: {}, answers: {}, favs: {}, cards: {}, activity: {}, rosaries: {}, diary: [], reminders: {},
  books: {}, planChecks: {}, bplans: [], lastRead: null, links: { liturgia: "https://www.google.com/search?q=liturgia+di%C3%A1ria+hoje", horas: "https://www.google.com/search?q=liturgia+das+horas+hoje" },
  hoursDone: {}, lastFired: {}, quizBest: {}, studyStart: null, installTip: false };
const S = {
  data: null,
  load() {
    try { this.data = Object.assign(JSON.parse(JSON.stringify(DEFAULT)), JSON.parse(localStorage.getItem(KEY) || "{}")); }
    catch (e) { this.data = JSON.parse(JSON.stringify(DEFAULT)); }
    return this.data;
  },
  save() { clearTimeout(this._t); this._t = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(this.data)); } catch (e) {} }, 150); },
  flush() { try { localStorage.setItem(KEY, JSON.stringify(this.data)); } catch (e) {} },
  bump(k = "activity", n = 1) { const d = dayKey(); this.data[k][d] = (this.data[k][d] || 0) + n; this.save(); },
  streak() {
    let n = 0, d = new Date();
    if (!this.data.activity[dayKey(d)]) d.setDate(d.getDate() - 1);
    while (this.data.activity[dayKey(d)]) { n++; d.setDate(d.getDate() - 1); }
    return n;
  },
  export() { return JSON.stringify(this.data, null, 1); },
  import(txt) { const o = JSON.parse(txt); this.data = Object.assign(JSON.parse(JSON.stringify(DEFAULT)), o); this.flush(); }
};

/* ---------- Calendário litúrgico ---------- */
const L = {};
const mid = d => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12);
const addDays = (d, n) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12); return x; };
const diffDays = (a, b) => Math.round((mid(a) - mid(b)) / 86400000);
L.easter = y => {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(y, month - 1, day, 12);
};
L.advent1 = y => { const n = new Date(y, 11, 25, 12), dow = n.getDay(); return addDays(n, -(dow === 0 ? 7 : dow) - 21); };
L.epiphany = y => { let d = new Date(y, 0, 2, 12); while (d.getDay() !== 0) d = addDays(d, 1); return d; };
L.baptism = y => { const e = L.epiphany(y); return (e.getDate() === 7 || e.getDate() === 8) ? addDays(e, 1) : addDays(e, 7); };
L.moveable = y => {
  const e = L.easter(y);
  return [
    [addDays(e, -46), "Quarta-feira de Cinzas", "Início da Quaresma. Jejum e abstinência."], [addDays(e, -7), "Domingo de Ramos", "Início da Semana Santa."],
    [addDays(e, -3), "Quinta-feira Santa", "Ceia do Senhor; início do Tríduo Pascal."], [addDays(e, -2), "Sexta-feira da Paixão", "Jejum e abstinência."], [addDays(e, -1), "Sábado Santo", "Vigília Pascal à noite."],
    [e, "Domingo de Páscoa", "Ressurreição do Senhor."], [addDays(e, 42), "Ascensão do Senhor", "Celebrada no domingo, no Brasil."], [addDays(e, 49), "Pentecostes", "Vinda do Espírito Santo."],
    [addDays(e, 56), "Santíssima Trindade", "Solenidade."], [addDays(e, 60), "Corpus Christi", "Solenidade do Corpo e Sangue de Cristo."], [addDays(e, 68), "Sagrado Coração de Jesus", "Solenidade."],
    [L.epiphany(y), "Epifania do Senhor", "Solenidade."], [L.baptism(y), "Batismo do Senhor", "Fim do Tempo do Natal."],
    [addDays(L.advent1(y), -7), "Cristo, Rei do Universo", "Último domingo do ano litúrgico."]
  ];
};
L.info = (date = new Date()) => {
  const d = mid(date), y = d.getFullYear(), dow = d.getDay(), dk = dayKey(d);
  const e = L.easter(y), ash = addDays(e, -46), thu = addDays(e, -3), pent = addDays(e, 49), adv = L.advent1(y), bap = L.baptism(y);
  const sy = d >= adv ? y : y - 1;
  const cyc = "ABC"[((sy - 2022) % 3 + 3) % 3], wcyc = ((sy + 1) % 2 === 1) ? "I" : "II";
  let season, color = "#2E7D32", cname = "Verde", name = "";
  const ord = n => n + (n === 1 ? "º" : "º");
  const wk = n => n + "ª";
  const dn = cap(DIAS[dow]);
  if (d >= adv) {
    if (d.getMonth() === 11 && d.getDate() >= 25) { season = "Tempo do Natal"; color = "#E8E1CC"; cname = "Branco"; name = d.getDate() === 25 ? "Natal do Senhor" : (dow === 0 ? "Sagrada Família" : "Dia da oitava do Natal"); }
    else { season = "Advento"; color = "#6A3D9A"; cname = "Roxo"; const w = Math.floor(diffDays(d, adv) / 7) + 1; if (dow === 0) { name = ord(w) + " Domingo do Advento"; if (w === 3) { color = "#D88AA8"; cname = "Rosa"; } } else name = dn + " da " + wk(w) + " semana do Advento"; }
  } else if (d <= bap) {
    season = "Tempo do Natal"; color = "#E8E1CC"; cname = "Branco";
    if (d.getMonth() === 0 && d.getDate() === 1) name = "Santa Maria, Mãe de Deus"; else if (dayKey(d) === dayKey(L.epiphany(y))) name = "Epifania do Senhor"; else if (dayKey(d) === dayKey(bap)) name = "Batismo do Senhor"; else name = dn + " do Tempo do Natal";
  } else if (d < ash) {
    season = "Tempo Comum"; const w = dow === 0 ? 1 + Math.round(diffDays(d, bap) / 7) : 1 + Math.floor((diffDays(d, bap) - 1) / 7);
    name = dow === 0 ? ord(w) + " Domingo do Tempo Comum" : dn + " da " + wk(w) + " semana do Tempo Comum";
  } else if (d < thu) {
    season = "Quaresma"; color = "#6A3D9A"; cname = "Roxo";
    const sun1 = addDays(ash, 4); const dd = diffDays(d, ash);
    if (dd === 0) name = "Quarta-feira de Cinzas"; else if (d < sun1) name = dn + " depois das Cinzas";
    else { const w = Math.floor(diffDays(d, sun1) / 7) + 1;
      if (w >= 6) { if (dow === 0) { name = "Domingo de Ramos"; color = "#B71C1C"; cname = "Vermelho"; } else name = dn + " da Semana Santa"; }
      else if (dow === 0) { name = ord(w) + " Domingo da Quaresma"; if (w === 4) { color = "#D88AA8"; cname = "Rosa"; } } else name = dn + " da " + wk(w) + " semana da Quaresma"; }
  } else if (d <= addDays(e, -1)) {
    season = "Tríduo Pascal"; color = diffDays(d, thu) === 1 ? "#B71C1C" : "#E8E1CC"; cname = diffDays(d, thu) === 1 ? "Vermelho" : "Branco";
    name = ["Quinta-feira Santa: Ceia do Senhor", "Sexta-feira da Paixão do Senhor", "Sábado Santo: Vigília Pascal"][diffDays(d, thu)];
  } else if (d <= pent) {
    season = "Tempo Pascal"; color = "#E8E1CC"; cname = "Branco";
    const dd = diffDays(d, e);
    if (dd === 0) name = "Domingo de Páscoa"; else if (dd < 7) name = dn + " da oitava da Páscoa"; else if (dd === 42) name = "Ascensão do Senhor"; else if (dd === 49) { name = "Pentecostes"; color = "#B71C1C"; cname = "Vermelho"; }
    else if (dow === 0) name = ord(Math.floor(dd / 7) + 1) + " Domingo da Páscoa"; else name = dn + " da " + wk(Math.floor(dd / 7) + 1) + " semana da Páscoa";
  } else {
    season = "Tempo Comum";
    const ck = addDays(adv, -7), S0 = addDays(d, -dow);
    const nS = 34 - diffDays(ck, S0) / 7;
    if (dow === 0) { const dd = diffDays(d, pent);
      if (dd === 7) { name = "Santíssima Trindade"; color = "#E8E1CC"; cname = "Branco"; }
      else if (dayKey(d) === dayKey(ck)) { name = "Cristo, Rei do Universo"; color = "#E8E1CC"; cname = "Branco"; }
      else name = ord(nS) + " Domingo do Tempo Comum"; }
    else name = dn + " da " + wk(nS) + " semana do Tempo Comum";
  }
  const feasts = [];
  L.moveable(y).forEach(([fd, n, t]) => { if (dayKey(fd) === dk) feasts.push({ name: n, type: "Data móvel", note: t }); });
  D.feasts.forEach(([md, n, t]) => { if (md === dk.slice(5)) feasts.push({ name: n, type: t }); });
  return { season, color, cname, name, cycle: cyc, wcycle: wcyc, feasts };
};
L.upcoming = (n = 6, from = new Date()) => {
  const out = [];
  for (const y of [from.getFullYear(), from.getFullYear() + 1]) {
    L.moveable(y).forEach(([d, name, note]) => out.push({ d, name, type: "Data móvel", note }));
    D.feasts.forEach(([md, name, type]) => out.push({ d: new Date(y, +md.slice(0, 2) - 1, +md.slice(3), 12), name, type }));
  }
  const t = mid(from);
  return out.filter(x => x.d >= t).sort((a, b) => a.d - b.d).slice(0, n);
};

/* ---------- Lembretes ---------- */
const R = {
  list() { return D.reminders.map(r => { const s = S.data.reminders[r.id] || {}; return { ...r, on: s.on ?? (["laudes", "terco", "completas", "vesperas"].includes(r.id)), time: s.time || r.time, days: s.days || [0, 1, 2, 3, 4, 5, 6] }; }); },
  set(id, patch) { S.data.reminders[id] = Object.assign({}, S.data.reminders[id] || {}, patch); S.save(); },
  async ask() {
    if (!("Notification" in window)) return "unsupported";
    if (Notification.permission === "granted") return "granted";
    try { return await Notification.requestPermission(); } catch (e) { return "denied"; }
  },
  async notify(r) {
    const title = "Holy · " + r.label, opts = { body: r.body, icon: "icons/icon-192.png", badge: "icons/icon-192.png", tag: "holy-" + r.id, data: { route: r.route }, vibrate: [120, 60, 120] };
    try {
      if ("Notification" in window && Notification.permission === "granted") {
        const reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration();
        if (reg) await reg.showNotification(title, opts); else new Notification(title, opts);
      }
    } catch (e) {}
    UI.reminderModal(r);
  },
  tick() {
    const now = new Date(), hm = pad(now.getHours()) + ":" + pad(now.getMinutes()), dk = dayKey(now);
    this.list().forEach(r => {
      if (!r.on || !r.days.includes(now.getDay())) return;
      const [h, m] = r.time.split(":").map(Number), diff = (now.getHours() * 60 + now.getMinutes()) - (h * 60 + m);
      if (diff >= 0 && diff <= 10 && S.data.lastFired[r.id] !== dk) { S.data.lastFired[r.id] = dk; S.save(); this.notify(r); }
    });
  },
  start() { this.tick(); setInterval(() => this.tick(), 20000); document.addEventListener("visibilitychange", () => { if (!document.hidden) this.tick(); }); },
  next() {
    const now = new Date(), cur = now.getHours() * 60 + now.getMinutes();
    const l = this.list().filter(r => r.on && r.days.includes(now.getDay())).map(r => ({ ...r, m: +r.time.slice(0, 2) * 60 + +r.time.slice(3) })).sort((a, b) => a.m - b.m);
    return l.find(r => r.m >= cur) || null;
  },
  ics() {
    const now = new Date(), stamp = now.getUTCFullYear() + pad(now.getUTCMonth() + 1) + pad(now.getUTCDate()) + "T" + pad(now.getUTCHours()) + pad(now.getUTCMinutes()) + pad(now.getUTCSeconds()) + "Z";
    const byday = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];
    const start = dayKey(now).replace(/-/g, "");
    let s = "BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Holy//Lembretes de Oração//PT\r\nCALSCALE:GREGORIAN\r\nX-WR-CALNAME:Holy · Oração e estudo\r\n";
    this.list().filter(r => r.on).forEach(r => {
      const hm = r.time.replace(":", "") + "00";
      const rrule = r.days.length === 7 ? "FREQ=DAILY" : "FREQ=WEEKLY;BYDAY=" + r.days.map(d => byday[d]).join(",");
      s += "BEGIN:VEVENT\r\nUID:holy-" + r.id + "@holy.app\r\nDTSTAMP:" + stamp + "\r\nDTSTART:" + start + "T" + hm + "\r\nDURATION:PT15M\r\nRRULE:" + rrule + "\r\nSUMMARY:" + r.label + "\r\nDESCRIPTION:" + r.body + "\r\nBEGIN:VALARM\r\nTRIGGER:PT0M\r\nACTION:DISPLAY\r\nDESCRIPTION:" + r.label + "\r\nEND:VALARM\r\nEND:VEVENT\r\n";
    });
    return s + "END:VCALENDAR\r\n";
  },
  download() {
    const blob = new Blob([this.ics()], { type: "text/calendar" }), a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "holy-lembretes.ics"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  }
};

/* ---------- UI helpers ---------- */
const UI = {
  toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(this._t); this._t = setTimeout(() => t.classList.remove("show"), 2600); },
  modal(html) { const m = $("#modal"); m.innerHTML = '<div class="sheet">' + html + "</div>"; m.classList.add("open"); },
  close() { $("#modal").classList.remove("open"); $("#modal").innerHTML = ""; },
  reminderModal(r) {
    UI.modal('<div class="sheet-ico">🔔</div><h3>' + esc(r.label) + '</h3><p>' + esc(r.body) + '</p><div class="row"><a class="btn" href="' + r.route + '" data-act="close">Abrir agora</a><button class="btn ghost" data-act="close">Depois</button></div>');
  }
};
