"""Local, stateless, deterministic educational interface. No dependencies or telemetry."""
import json, math, sys
SAMPLES = {
    "LUMI-DEMO-001": {"calendar": "solar", "fictional": True, "pillars": ["庚午", "辛巳", "庚辰"], "hour": None},
    "LUMI-DEMO-002": {"calendar": "solar", "fictional": True, "pillars": ["己卯", "丙子", "戊午", "戊午"], "hour": "stated synthetic example; see docs/DEMO.md"}
}
TOOLS = [
    {"name":"myeongri.sample", "description":"Fixed fictional charts only", "arguments":{"id":["LUMI-DEMO-001","LUMI-DEMO-002"]}},
    {"name":"decision.compare", "description":"Local transparent option comparison", "arguments":{"example":"fictional-device OR criteria, options, constraints"}}
]
EXAMPLE = {
    "criteria":{"utility":0.6,"reversibility":0.4},
    "options":[{"id":"buy","values":{"utility":90,"reversibility":30,"cost":12}},
               {"id":"wait","values":{"utility":60,"reversibility":95,"cost":0}},
               {"id":"trial","values":{"utility":75,"reversibility":90,"cost":1}}],
    "constraints":[{"key":"cost","op":"<=","limit":5}]
}
def number(x):
    return type(x) in (int,float) and math.isfinite(x)
def compare(data):
    if data=={"example":"fictional-device"}: data=EXAMPLE
    if set(data)!={"criteria","options","constraints"}: raise ValueError("expected criteria, options, constraints")
    w, opts, cons=data["criteria"],data["options"],data["constraints"]
    if not 1<=len(w)<=20 or not all(number(x) and x>=0 for x in w.values()) or sum(w.values())<=0:
        raise ValueError("invalid nonnegative weights")
    largest=max(w.values())
    w={k:x/largest for k,x in w.items()}
    if not 1<=len(opts)<=30 or len(cons)>20: raise ValueError("quantity limit")
    for c in cons:
        if set(c)!={"key","op","limit"} or c["op"] not in ("<=",">=") or not number(c["limit"]):
            raise ValueError("invalid constraint")
    out=[]; ids=set()
    for o in opts:
        if set(o)!={"id","values"} or not isinstance(o["id"],str) or len(o["id"])>80 or o["id"] in ids: raise ValueError("invalid option id")
        ids.add(o["id"]); v=o["values"]; missing=[]; fail=[]
        for c in cons:
            key=c["key"]; x=v.get(key)
            if not number(x): missing.append(key)
            elif not (x<=c["limit"] if c["op"]=="<=" else x>=c["limit"]): fail.append(key)
        for k in w:
            x=v.get(k)
            if not number(x): missing.append(k)
            elif not 0<=x<=100: raise ValueError("criterion outside 0–100")
        if fail: status="excluded"
        elif missing: status="insufficient-evidence"
        else: status="eligible"
        score=round(sum(w[k]*v[k] for k in w)/sum(w.values()),6) if status=="eligible" else None
        out.append({"id":o["id"],"status":status,"score":score,"missing":sorted(set(missing)),"failed_constraints":sorted(set(fail))})
    eligible=sorted([o for o in out if o["status"]=="eligible"],key=lambda o:(-o["score"],o["id"]))
    best=eligible[0]["score"] if eligible else None
    return {"results":out,"top_eligible":[o["id"] for o in eligible if o["score"]==best],"next_action":"compare feasible options; verify missing evidence; human decides","provisional":any(o["status"]=="insufficient-evidence" for o in out)}
def dispatch(q):
    if q=={"method":"list"}: return {"protocol":"lumi.local-json.v1","tools":TOOLS}
    if set(q)!={"method","tool","arguments"} or q["method"]!="call": raise ValueError("invalid method")
    a=q["arguments"]
    if q["tool"]=="decision.compare": return compare(a)
    if q["tool"]=="myeongri.sample" and set(a)=={"id"} and a["id"] in SAMPLES:
        return SAMPLES[a["id"]]
    raise ValueError("unknown tool or fictional sample")
def main():
    for line in sys.stdin:
        try:
            if len(line)>65536: raise ValueError("request too large")
            result=dispatch(json.loads(line)); answer={"ok":True,"result":result}
        except (ValueError,TypeError,KeyError,AttributeError,OverflowError):
            answer={"ok":False,"error":"Invalid request or unsupported input; no input echoed."}
        print(json.dumps(answer,ensure_ascii=False),flush=True)
if __name__=="__main__": main()
