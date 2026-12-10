# Cita vektorske putanje iz .ai (PDF kompatibilnog) fajla i ispisuje ih kao SVG putanje.
# Upotreba: python tools/ai_paths.py <fajl.ai> [x0 y0 x1 y1]  -> samo putanje unutar pravougaonika
import sys, fitz
doc = fitz.open(sys.argv[1]); page = doc[0]
clip = [float(v) for v in sys.argv[2:6]] if len(sys.argv) >= 6 else None
print(f"# stranica {page.rect.width:.1f} x {page.rect.height:.1f}")
for i, d in enumerate(page.get_drawings()):
    r = d["rect"]
    if clip and not (r.x0 >= clip[0] and r.y0 >= clip[1] and r.x1 <= clip[2] and r.y1 <= clip[3]): continue
    parts = []; cur = None
    for it in d["items"]:
        op = it[0]
        if op == "l":
            a, b = it[1], it[2]
            if cur is None or (abs(cur.x-a.x) > 1e-3 or abs(cur.y-a.y) > 1e-3): parts.append(f"M{a.x:.2f} {a.y:.2f}")
            parts.append(f"L{b.x:.2f} {b.y:.2f}"); cur = b
        elif op == "c":
            a, c1, c2, b = it[1], it[2], it[3], it[4]
            if cur is None or (abs(cur.x-a.x) > 1e-3 or abs(cur.y-a.y) > 1e-3): parts.append(f"M{a.x:.2f} {a.y:.2f}")
            parts.append(f"C{c1.x:.2f} {c1.y:.2f} {c2.x:.2f} {c2.y:.2f} {b.x:.2f} {b.y:.2f}"); cur = b
        elif op == "re":
            q = it[1]; parts.append(f"M{q.x0:.2f} {q.y0:.2f}H{q.x1:.2f}V{q.y1:.2f}H{q.x0:.2f}Z"); cur = None
        elif op == "qu":
            q = it[1]; parts.append(f"M{q.ul.x:.2f} {q.ul.y:.2f}L{q.ur.x:.2f} {q.ur.y:.2f}L{q.lr.x:.2f} {q.lr.y:.2f}L{q.ll.x:.2f} {q.ll.y:.2f}Z"); cur = None
    if d.get("closePath"): parts.append("Z")
    print(f"{i}\t{d['type']}\tfill={d.get('fill')}\trect=({r.x0:.1f},{r.y0:.1f},{r.x1:.1f},{r.y1:.1f})\t{''.join(parts)}")
