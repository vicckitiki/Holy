# -*- coding: utf-8 -*-
import pymupdf, re, json, os, io, sys
from PIL import Image
PDF = "/mnt/user-data/outputs/Curso_de_Fe_Teologia_e_Historia_Livro_Guia.pdf"
doc = pymupdf.open(PDF)
OUT = "/home/claude/app"
CREAM = (0.984, 0.961, 0.902); GREEN = (0.933, 0.957, 0.937)
def near(a, b, t=0.02): return a is not None and all(abs(x - y) < t for x, y in zip(a, b))
def esc(t): return t.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
def spans_html(spans):
    out = []; cur = None; buf = ""
    for s in spans:
        b = "Bold" in s["font"]; i = "Italic" in s["font"] or "Oblique" in s["font"]
        k = (b, i)
        if cur is None: cur = k
        if k != cur:
            out.append((cur, buf)); buf = ""; cur = k
        buf += s["text"]
    if cur is not None: out.append((cur, buf))
    h = ""
    for (b, i), t in out:
        if not t.strip(): h += esc(t); continue
        lead = t[:len(t) - len(t.lstrip())]; trail = t[len(t.rstrip()):]; core = esc(t.strip())
        if i: core = "<i>%s</i>" % core
        if b: core = "<b>%s</b>" % core
        h += esc(lead) + core + esc(trail)
    return h
def clean(h):
    h = re.sub(r"</b>(\s*)<b>", r"\1", h); h = re.sub(r"</i>(\s*)<i>", r"\1", h)
    h = re.sub(r"\s+", " ", h).strip()
    return h
def cell_html(page, rect):
    d = page.get_text("dict", clip=rect)
    lines = []
    for b in d["blocks"]:
        if b["type"] != 0: continue
        for l in b["lines"]: lines.append(l)
    lines.sort(key=lambda l: (round(l["bbox"][1]), l["bbox"][0]))
    return clean(" ".join(spans_html(l["spans"]) for l in lines))
def plain(h): return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", h).replace("&amp;", "&").replace("&lt;", "<").replace("&gt;", ">")).strip()

REF_LABELS = {"LIVROS": "livros", "DOCUMENTOS DA IGREJA": "docs", "ARTIGOS E ENSAIOS": "artigos", "VÍDEOS E CURSOS": "videos", "SITES E FERRAMENTAS": "sites"}
items = []   # (page, y, kind, data)
fig_n = 0

def process(pn):
    global fig_n
    page = doc[pn]; W, H = page.rect.width, page.rect.height
    drs = page.get_drawings()
    tabs = []
    for t in page.find_tables().tables:
        if t.row_count < 1 or t.col_count < 1: continue
        r = pymupdf.Rect(t.bbox)
        if r.height < 14: continue
        tabs.append(t)
    trects = [pymupdf.Rect(t.bbox) for t in tabs]
    def in_tab(r):
        c = pymupdf.Point((r.x0 + r.x1) / 2, (r.y0 + r.y1) / 2)
        return any(tr.contains(c) or (tr + (-2, -2, 2, 2)).contains(c) for tr in trects)
    # caixas (fundos creme/verde claro fora de tabelas)
    boxfills = []
    for d in drs:
        f = d.get("fill")
        if d["type"] in ("f", "fs") and f and (near(f, CREAM) or near(f, GREEN)) and not in_tab(d["rect"]) and d["rect"].width > 100 and d["rect"].y0 < 780:
            boxfills.append((d["rect"], "cream" if near(f, CREAM) else "green"))
    boxfills.sort(key=lambda x: x[0].y0)
    boxes = []
    for r, col in boxfills:
        if boxes and abs(boxes[-1][0].y1 - r.y0) < 3 and boxes[-1][1] == col: boxes[-1] = (boxes[-1][0] | r, col)
        elif boxes and boxes[-1][0].intersects(r) and boxes[-1][1] == col: boxes[-1] = (boxes[-1][0] | r, col)
        else: boxes.append((pymupdf.Rect(r), col))
    # refs header (barra verde-escura com texto)
    skip_rects = []
    for d in drs:
        f = d.get("fill")
        if d["type"] in ("f", "fs") and f and near(f, (0.118, 0.239, 0.204)) and not in_tab(d["rect"]) and d["rect"].width > 300 and d["rect"].height < 40 and d["rect"].y0 < 780:
            skip_rects.append(d["rect"])
    # figuras (por legenda)
    dd = page.get_text("dict")
    alllines = [l for bl in dd["blocks"] if bl["type"] == 0 for l in bl["lines"] if l["bbox"][1] < 780]
    def ltext(l): return "".join(sp["text"] for sp in l["spans"]).strip()
    def msize(l): return max(l["spans"], key=lambda sp: len(sp["text"]))["size"]
    caps_y = [l["bbox"][1] for l in alllines if ltext(l).startswith("Figura ") and "·" in ltext(l) and abs(msize(l) - 9.5) < .4 and l["bbox"][1] > 100]
    if pn + 1 < len(doc):
        nd = doc[pn + 1].get_text("dict")
        for bl in nd["blocks"]:
            if bl["type"] != 0: continue
            for l in bl["lines"]:
                if ltext(l).startswith("Figura ") and "·" in ltext(l) and l["bbox"][1] < 100: caps_y.append(779)
    figs = []
    for cy in caps_y:
        anchors = [l for l in alllines if l["bbox"][3] <= cy - 25 and ((msize(l) >= 11.4 and len(ltext(l)) > 6 and l["bbox"][0] < 100) or (ltext(l).startswith("Figura ") and "·" in ltext(l)))]
        ay = max([l["bbox"][3] for l in anchors], default=70)
        rects = [pymupdf.Rect(d["rect"]) for d in drs if d["rect"].y0 >= ay - 0.5 and d["rect"].y1 <= cy + 1 and d["rect"].y0 < 778 and not (d["rect"].height < 2 and d["rect"].width > 40)]
        for l in alllines:
            if l["bbox"][1] >= ay - 0.5 and l["bbox"][3] <= cy + 1 and not ltext(l).startswith("Figura "): rects.append(pymupdf.Rect(l["bbox"]))
        if rects:
            u = rects[0]
            for r in rects[1:]: u = u | r
            figs.append(u)
    tabs = [t for t in tabs if not any(fr.contains(pymupdf.Rect(t.bbox)) or fr.intersects(pymupdf.Rect(t.bbox)) for fr in figs)]
    trects = [pymupdf.Rect(t.bbox) for t in tabs]
    boxes = [bx for bx in boxes if not any(fr.intersects(bx[0]) for fr in figs)]
    # linhas de texto
    d = page.get_text("dict")
    lines = []
    for b in d["blocks"]:
        if b["type"] != 0: continue
        for l in b["lines"]:
            r = pymupdf.Rect(l["bbox"]); c = pymupdf.Point((r.x0 + r.x1) / 2, (r.y0 + r.y1) / 2)
            if r.y0 > 780: continue
            if any(tr.contains(c) for tr in trects): continue
            if any(bx[0].contains(c) for bx in boxes): continue
            if any(fr.contains(c) or (fr + (-3, -3, 3, 3)).contains(c) for fr in figs): continue
            if any(s.contains(c) for s in skip_rects): continue
            if not "".join(s["text"] for s in l["spans"]).strip(): continue
            lines.append(l)
    # referências não detectadas como tabela (fallback posicional)
    labs = [l for l in lines if l["spans"][0]["color"] == 0xFFFFFF and "Helvetica-Bold" in l["spans"][0]["font"] and abs(l["spans"][0]["size"] - 8.5) < .3 and l["bbox"][0] < 90]
    if labs:
        labs.sort(key=lambda l: l["bbox"][1])
        rowsx = []
        for l in labs:
            t = "".join(sp["text"] for sp in l["spans"]).strip()
            if rowsx and l["bbox"][1] - rowsx[-1]["y1"] < 6: rowsx[-1]["t"] += " " + t; rowsx[-1]["y1"] = l["bbox"][3]
            else: rowsx.append({"t": t, "y0": l["bbox"][1], "y1": l["bbox"][3]})
        ytop = rowsx[0]["y0"] - 10
        note = [l for l in lines if l["bbox"][1] > ytop and "Edições, títulos em português" in "".join(sp["text"] for sp in l["spans"])]
        ymax = note[0]["bbox"][1] - 2 if note else 780
        content = [l for l in lines if l["bbox"][1] >= ytop and l["bbox"][3] <= ymax + 1 and l["bbox"][0] >= 140]
        data = {}
        for i, r in enumerate(rowsx):
            y0 = r["y0"] - 7; y1 = (rowsx[i + 1]["y0"] - 7) if i + 1 < len(rowsx) else ymax + 1
            its = []
            for l in sorted([c for c in content if y0 <= c["bbox"][1] < y1], key=lambda c: (c["bbox"][1], c["bbox"][0])):
                h = spans_html(l["spans"])
                if h.lstrip().startswith("•"): its.append(re.sub(r"^\s*•\s*", "", h))
                elif its: its[-1] += " " + h
                else: its.append(h)
            data[r["t"]] = [clean(x) for x in its]
        used = set(id(l) for l in labs) | set(id(c) for c in content)
        lines = [l for l in lines if id(l) not in used]
        items.append((pn, rowsx[0]["y0"], "refs", data))
    # tabelas
    for t, tr in zip(tabs, trects):
        rows = []
        for row in t.rows:
            cells = []
            for cb in row.cells:
                cells.append(cell_html(page, pymupdf.Rect(cb)) if cb else "")
            rows.append(cells)
        rows = [r for r in rows if any(c for c in r)]
        if not rows: continue
        if rows and "PARA APROFUNDAR" in plain(rows[0][0]): rows = rows[1:]
        if not rows: continue
        items.append((pn, tr.y0, "table", rows))
    for r, col in boxes:
        d = page.get_text("dict", clip=r)
        ls = []
        for b in d["blocks"]:
            if b["type"] != 0: continue
            ls += b["lines"]
        ls.sort(key=lambda l: (round(l["bbox"][1]), l["bbox"][0]))
        items.append((pn, r.y0, "box", ls))
    for fr in figs:
        fig_n += 1
        pad = 3
        clip = pymupdf.Rect(fr.x0 - pad, fr.y0 - pad, fr.x1 + pad, fr.y1 + pad) & page.rect
        pix = page.get_pixmap(clip=clip, dpi=170)
        im = Image.open(io.BytesIO(pix.tobytes("png"))).convert("RGB")
        name = "assets/figs/fig%02d.webp" % fig_n
        im.save(os.path.join(OUT, name), quality=86, method=6)
        items.append((pn, fr.y0, "fig", {"src": name, "w": im.width, "h": im.height}))
    # classificar linhas de texto
    cl = []
    for l in lines:
        sp = l["spans"]; first = sp[0]; txt = "".join(s["text"] for s in sp).strip()
        size = round(first["size"], 1); font = first["font"]; color = first["color"]
        main = max(sp, key=lambda s: len(s["text"]))
        if txt.startswith("•"): kind = "bullet"
        elif abs(size - 26) < .6: kind = "chapter"
        elif abs(size - 19) < .6: kind = "topic"
        elif abs(size - 16) < .6: kind = "h2"
        elif abs(size - 13) < .6 and "Bold" in font: kind = "h3"
        elif abs(size - 10) < .6 and "Helvetica-Bold" in font and color == 0xb8923a: kind = "chapnum"
        elif abs(main["size"] - 9.5) < .4 and "Italic" in main["font"] and txt.startswith("Figura"): kind = "caption"
        elif abs(main["size"] - 9.5) < .4: kind = "small"
        elif abs(main["size"] - 11.5) < .4 and "Italic" in main["font"] and main["color"] == 0x6b1d2a: kind = "quote"
        else: kind = "body"
        if kind == "body" and l["bbox"][0] > 88: kind = "cont"
        cl.append((l, kind))
    cl.sort(key=lambda x: (round(x[0]["bbox"][1]), x[0]["bbox"][0]))
    cur = None
    for l, kind in cl:
        bb = l["bbox"]; h = spans_html(l["spans"])
        if kind == "bullet": h = re.sub(r"^\s*•\s*", "", h)
        if cur and kind in ("chapter", "topic", "h2", "h3", "quote", "small", "caption", "body") and cur["kind"] == kind and bb[1] - cur["y1"] < 4.2:
            cur["h"] += " " + h; cur["y1"] = bb[3]; continue
        if cur and kind == "cont" and cur["kind"] in ("bullet", "cont") and bb[1] - cur["y1"] < 4.5:
            cur["h"] += " " + h; cur["y1"] = bb[3]; continue
        if cur and kind == "chapnum" and cur["kind"] == "chapnum": cur["h"] += " " + h; cur["y1"] = bb[3]; continue
        if cur: items.append((pn, cur["y0"], "text", cur))
        cur = {"kind": "bullet" if kind == "bullet" else kind, "h": h, "y0": bb[1], "y1": bb[3]}
    if cur: items.append((pn, cur["y0"], "text", cur))

for pn in range(1, len(doc)): process(pn)
items.sort(key=lambda x: (x[0], x[1]))
print("itens:", len(items), "figuras:", fig_n)
import pickle; pickle.dump(items, open("/tmp/items.pkl", "wb"))
