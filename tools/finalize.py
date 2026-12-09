import pickle, re, json, os
M=pickle.load(open('/tmp/modules.pkl','rb'))
def plain(h): return re.sub(r"\s+"," ",re.sub(r"<[^>]+>","",h).replace("&amp;","&").replace("&lt;","<").replace("&gt;",">")).strip()
for m in M:
    m["review"]=[]
    for t in m["topics"]:
        if t.get("review"): m["review"] += t.pop("review")
    for t in m["topics"]:
        if m["id"]=="apd":
            for b in t["blocks"]:
                if b["t"]=="table": b["head"]=False
        wc=0
        for b in t["blocks"]:
            if "html" in b: wc+=len(plain(b["html"]).split())
            if b["t"]=="ul": wc+=sum(len(plain(i).split()) for i in b["items"])
            if b["t"]=="table": wc+=sum(len(plain(c).split()) for r in b["rows"] for c in r)//2
        t["min"]=max(1,round(wc/190))
decks={"hebraico":[],"grego":[],"latim":[],"glossario":[]}
m7=[x for x in M if x["id"]=="m7"][0]
t71=[t for t in m7["topics"] if t["title"].startswith("7.1")][0]
tabs=[b for b in t71["blocks"] if b["t"]=="table"]
for key,b in zip(["hebraico","grego","latim"],tabs):
    for r in b["rows"][1:]: decks[key].append({"f":plain(r[0]),"b":plain(r[1]),"n":plain(r[2])})
apd=[x for x in M if x["id"]=="apd"][0]
for b in apd["topics"][0]["blocks"]:
    if b["t"]=="table":
        for r in b["rows"]: decks["glossario"].append({"f":plain(r[0]),"b":plain(r[1]),"n":""})
prayers=[]
apa=[x for x in M if x["id"]=="apa"][0]
for b in apa["topics"][0]["blocks"]:
    if b["t"]=="box": prayers.append({"title":b["title"],"html":b["html"]})
plan=[]
for t in m7["topics"]:
    for b in t["blocks"]:
        if b["t"]=="table" and b["rows"] and plain(b["rows"][0][0])=="Mês": plan=b["rows"][1:]
books=[];seen=set()
for m in M:
    for t in m["topics"]:
        for x in t.get("refs",{}).get("livros",[]):
            k=plain(x)[:55]
            if k in seen: continue
            seen.add(k); books.append({"id":"b%d"%(len(books)+1),"html":x,"m":m["id"],"t":t["id"]})
out={"modules":M,"decks":decks,"prayers":prayers,"plan":plan,"books":books}
json.dump(out,open('app/data/content.json','w',encoding='utf-8'),ensure_ascii=False,separators=(",",":"))
print({k:(len(v) if not isinstance(v,dict) else {a:len(b) for a,b in v.items()}) for k,v in out.items()})
for m in M:
    print(m["id"],"refs:",sum(1 for t in m["topics"] if t.get("refs")),"/",len(m["topics"]),"review",len(m["review"]))
