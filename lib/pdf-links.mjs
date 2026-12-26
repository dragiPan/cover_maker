// Chrome upisuje linkove unutar PDF-a kao imenovana odredista (/Dests), koja mnogi citaci na telefonu ne prate.
// Ovde postaju direktan skok na celu stranu (/GoTo + /Fit); uz to: dodir na ceo red tabele, ravno stablo strana i sadrzaj (bookmarks).
import { PDFArray, PDFDict, PDFDocument, PDFHexString, PDFName, PDFNumber } from 'pdf-lib';

const N = PDFName.of;

/** hit: { x0, x1, h } u pt = polje za dodir (visina h, centrirana na link). Vraca { bytes, links: [{ name, page }] }. */
export async function directLinks(bytes, { hit, label = (name) => name } = {}) {
  const doc = await PDFDocument.load(bytes, { updateMetadata: false });
  const { context: cx, catalog } = doc, pages = doc.getPages();
  const dests = catalog.lookup(N('Dests'), PDFDict), links = [];
  for (const p of pages) {
    const annots = p.node.Annots();
    for (let i = 0; i < (annots?.size() ?? 0); i++) {
      const a = annots.lookup(i, PDFDict), name = a.lookup(N('Dest'));
      if (!(name instanceof PDFName)) continue;
      const ref = dests.lookup(name, PDFArray).get(0), page = pages.findIndex((q) => q.ref === ref);
      if (page < 0) throw new Error(`Link bez strane: ${name.decodeText()}`);
      a.delete(N('Dest'));
      a.set(N('A'), cx.obj({ Type: 'Action', S: 'GoTo', D: [ref, 'Fit'] }));
      if (hit) {
        const r = a.lookup(N('Rect'), PDFArray), y = (r.lookup(1, PDFNumber).asNumber() + r.lookup(3, PDFNumber).asNumber()) / 2;
        a.set(N('Rect'), cx.obj([hit.x0, y - hit.h / 2, hit.x1, y + hit.h / 2]));
      }
      links.push({ name: name.decodeText(), page: page + 1, ref });
    }
  }
  const root = catalog.get(N('Pages'));
  for (const p of pages) p.node.set(N('Parent'), root);
  catalog.Pages().set(N('Kids'), cx.obj(pages.map((p) => p.ref)));
  if (links.length) {
    const out = cx.nextRef(), refs = links.map(() => cx.nextRef());
    links.forEach((l, i) => cx.assign(refs[i], cx.obj({
      Title: PDFHexString.fromText(label(l.name)), Parent: out, Dest: [l.ref, 'Fit'],
      ...(i ? { Prev: refs[i - 1] } : {}), ...(refs[i + 1] ? { Next: refs[i + 1] } : {}),
    })));
    cx.assign(out, cx.obj({ Type: 'Outlines', First: refs[0], Last: refs.at(-1), Count: refs.length }));
    catalog.set(N('Outlines'), out);
  }
  return { bytes: await doc.save({ updateFieldAppearances: false }), links: links.map(({ name, page }) => ({ name, page })) };
}
