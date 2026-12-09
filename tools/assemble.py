# -*- coding: utf-8 -*-
import pickle, re, json, os, unicodedata
items = pickle.load(open("/tmp/items.pkl", "rb"))
REF = {"LIVROS": "livros", "DOCUMENTOS DA IGREJA": "docs", "ARTIGOS E ENSAIOS": "artigos", "VÍDEOS E CURSOS": "videos", "SITES E FERRAMENTAS": "sites"}
def plain(h): return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", h).replace("&amp;", "&").replace("&lt;", "<").replace("&gt;", ">")).strip()
def esc(t): return t.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
import extract_helpers as eh

def lines_to_text(ls):
    return eh.clean(" ".join(eh.spans_html(l["spans"]) for l in ls))

modules = []; cur = None; topic = None; started = False; skip_title = False
def new_topic(title):
    global topic
    topic = {"id": "", "title": title, "blocks": []}; cur["topics"].append(topic)
def blk(b):
    if topic is None: new_topic("Visão geral")
    topic["blocks"].append(b)
last_page = None
def last_block():
    if topic and topic["blocks"]: return topic["blocks"][-1]
    return None
pending_page_start = {}
first_of_page = {}
for pn, y, kind, d in items:
    if kind == "text" and d["kind"] == "chapnum":
        t = plain(d["h"])
        if t == "SUMÁRIO": started = False; skip_title = True; continue
        started = True
        cur = {"label": t, "title": "", "objetivos": [], "topics": []}; modules.append(cur); topic = None; continue
    if not started or cur is None: continue
    isfirst = first_of_page.setdefault(pn, (y,))[0] == y
    if kind == "text":
        k = d["kind"]; h = d["h"]
        if k == "chapter":
            cur["title"] = plain(h); continue
        if k == "topic": new_topic(plain(h)); continue
        if k in ("h2", "h3"): blk({"t": k, "html": plain(h)}); continue
        if k in ("bullet", "cont"):
            lb = last_block()
            if k == "cont" and lb and lb["t"] == "ul" and y < 110: lb["items"][-1] += " " + h; continue
            if lb and lb["t"] == "ul" and k == "bullet": lb["items"].append(h); continue
            if k == "cont": 
                if lb and lb["t"] == "p" : lb["html"] += " " + h; continue
                blk({"t": "p", "html": h}); continue
            blk({"t": "ul", "items": [h]}); continue
        if k == "body":
            lb = last_block()
            if lb and lb["t"] == "p" and y < 100 and pn != lb.get("_pn") and not re.search(r"[.!?:”\")]\s*(</[bi]>)*$", lb["html"]):
                lb["html"] += " " + h; lb["_pn"] = pn; continue
            blk({"t": "p", "html": h, "_pn": pn}); continue
        if k in ("quote", "small", "caption"):
            if k == "small" and h.startswith("Edições, títulos em português"): continue
            blk({"t": k, "html": h}); continue
        continue
    if kind == "fig": blk({"t": "fig", **d}); continue
    if kind == "box":
        ls = d; title = plain(eh.spans_html(ls[0]["spans"])) if ls else ""
        if title.startswith("Neste módulo"): continue
        if title.startswith("Objetivos de aprendizagem"):
            objs = []; 
            for l in ls[1:]:
                t = plain(eh.spans_html(l["spans"]))
                if t.startswith("•"): objs.append(t.lstrip("• ").strip())
                elif objs: objs[-1] += " " + t
            cur["objetivos"] = objs; continue
        if title.startswith("PARA REVISAR"):
            qs = []
            for l in ls[1:]:
                h = eh.clean(eh.spans_html(l["spans"]))
                if re.match(r"^(<b>)?\d+\.(</b>)?\s", h): qs.append(re.sub(r"^(<b>)?\d+\.(</b>)?\s*", "", h))
                elif qs: qs[-1] += " " + h
            if topic is None: new_topic("Visão geral")
            topic["review"] = qs; continue
        body = lines_to_text(ls[1:])
        blk({"t": "box", "title": title, "html": body}); continue
    if kind == "refs":
        if topic is None: new_topic("Visão geral")
        rf = topic.setdefault("refs", {})
        for lab, its in d.items():
            key = REF.get(lab.upper().strip())
            if key: rf[key] = rf.get(key, []) + its
        continue
    if kind == "table":
        rows = d
        labels = [plain(r[0]) for r in rows]
        if all(l in REF for l in labels) and len(rows[0]) >= 2:
            if topic is None: new_topic("Visão geral")
            rf = topic.setdefault("refs", {})
            for r in rows:
                its = [x.strip() for x in re.split(r"•", r[1]) if x.strip()]
                rf[REF[plain(r[0])]] = rf.get(REF[plain(r[0])], []) + its
            continue
        lb = last_block()
        header_same = lb and lb["t"] == "table" and [plain(c) for c in lb["rows"][0]] == [plain(c) for c in rows[0]]
        if lb and lb["t"] == "table" and len(lb["rows"][0]) == len(rows[0]) and (header_same or y < 110) and pn != lb.get("_pn") and not (topic.get("refs")):
            lb["rows"] += rows[1:] if header_same else rows; lb["_pn"] = pn; continue
        blk({"t": "table", "head": True, "rows": rows, "_pn": pn})
        continue
# refs que cruzam página: tabela de continuação
# ids
for m in modules:
    lab = m["label"]
    if lab.startswith("MÓDULO"): m["id"] = "m%d" % int(re.findall(r"\d+", lab)[0]); m["kind"] = "module"; m["label"] = "Módulo %02d" % int(re.findall(r"\d+", lab)[0])
    elif lab.startswith("APÊNDICE"): m["id"] = "ap" + lab.split()[-1].lower(); m["kind"] = "appendix"; m["label"] = "Apêndice " + lab.split()[-1]
    else: m["id"] = "intro"; m["kind"] = "intro"; m["label"] = "Introdução"
    for i, t in enumerate(m["topics"]): t["id"] = "%s-%d" % (m["id"], i + 1); t.pop("_refpn", None)
    for t in m["topics"]:
        for b in t["blocks"]:
            b.pop("_pn", None)
pickle.dump(modules, open("/tmp/modules.pkl", "wb"))
print([(m["id"], m["title"], len(m["topics"])) for m in modules])
