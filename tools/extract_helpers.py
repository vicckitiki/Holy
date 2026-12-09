import re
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

