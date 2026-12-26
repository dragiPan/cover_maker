# Routine King Studio

Alat za highlightove, reels covere i karusele brenda Routine King (@coach_dragi).
Jedini izvor istine za dizajn: `Routine King Design.md`. Pre svake vizuelne odluke proveri ga; stavke **OTVORENO** se ne odlucuju bez vlasnika.
Vlasnik pise na srpskom (latinica, ekavica); odgovaraj tako.

## Princip rada (stedi tokene)
- Ne pisi SVG rucno. Menjaj samo JSON spec i pokreni komandu. Novi kod samo ako alat stvarno ne moze nesto; tada ga dodaj kao feature u `lib/` + komandu u `rk.mjs` i upisi ga ovde.
- Posle renderovanja pogledaj SAMO fajl `_pregled*.png` (jedna slika umesto vise), ne pojedinacne PNG-ove.
- Kruna: iskljucivo `lib/brand.mjs` (cita `brand/routine-king-kruna.svg`). Ikonice: iskljucivo Lucide/Tabler iz `node_modules` (doslovno), linija 1.5.

## Komande
| Komanda | Sta radi |
|---|---|
| `node rk.mjs preview` | renderuje `specs/highlights.json` -> `output/highlights/` + `_pregled-profila.png` (IG simulacija tamno/svetlo + uvecano) |
| `node rk.mjs highlights ja trening` | samo izabrani (deo id-a) |
| `RK_SET=<set> node rk.mjs preview` | drugi set (`specs/<set>.json` -> `output/<set>/`) |
| `node rk.mjs try '[{...},{...}]'` ili `'{"layers":[{"icon":"lucide:x"},{"crown":{"ax":12,"ay":1,"rot":0,"s":0.09}}]}'` | brza proba; niz = varijante jedna pored druge u `output/_proba/_pregled-proba.png` |
| `node rk.mjs icons <rec>` / `node rk.mjs icon lucide:user` | pretraga ikonica / doslovni SVG (za tacku krune) |
| `node rk.mjs reels <ime>` | `specs/reels/<ime>.json` -> `output/reels/` + pregled sa sigurnom zonom 1080x1440 |
| `node rk.mjs story <ime>` | IG story 1080x1920 sa snimcima ekrana u krem kartici: `specs/stories/<ime>.json` -> `output/stories/` + pregled (linije = zone koje pokriva IG, po 250 px gore i dole); sablon `lib/templates/story.mjs` |
| `node rk.mjs chat <ime>` | objava 1080x1350 kao WhatsApp chat (kontakt sa profilnom šalje poruke): `specs/chats/<ime>.json` -> `output/chats/` + pregled; sablon `lib/templates/chat.mjs` |
| `node rk.mjs ebook <ime>` | PDF priručnik za telefon (1080x1920, živ tekst, linkovi): `specs/ebooks/<ime>.json` -> `output/ebooks/<id>.pdf` + web verzija `web/<id>.html` (ide na git); sablon `lib/templates/ebook.mjs`; treba Chrome ili Edge |
| `node rk.mjs split <ime>` | split-screen (comparison) karusel: `specs/carousels/<ime>.json` -> `output/carousels/<id>/`; sablon `lib/templates/split.mjs` |
| `node rk.mjs poses` | pregled svih stick poza (`lib/stick.mjs`) -> `output/_proba/stick-poze.png` |
| `node rk.mjs carousel <ime>` | `specs/carousels/<ime>.json` -> `output/carousels/<id>/01.png...` + `_pregled.png` |

## Formati specova
**Highlight** (`specs/highlights.json`): `{id, name, layers:[...], nudge?:[dx,dy]px, bg?, fg?}`
- sloj ikonice: `{"icon":"lucide:user", x?, y?, scale?, strokeWidth?}` (x/y/scale za malu oznaku teme; strokeWidth u jedinicama mreze, podrazumevano 1.5)
- sloj krune (formula 2.6): `{"crown":{ax, ay, rot, s, knockout?}}`; (ax,ay) = sredina dna krune u mreži 24x24; glava: rot 16 (12-18), predmet: rot 0 (uspravno); s = širina krune / 91,41 (0.04-0.11; Ja 0.077, Klijenti 0.043)
- sloj `shape` (puni oblik iz `brand/figures/<ime>.svg`): `{"shape":"klijent", x, y, h}` (h = visina u jedinicama mreže). Vektor iz .ai: `python tools/ai_paths.py <fajl.ai>` ispisuje putanje
- sloj `rest` (kruna na ivici predmeta/slova): `{"rest":{"on":[x,y], "side":"right|left", s, over?:0.35, gap?:0.3}}`; `on` = gornji ugao ivice, alat sam racuna nagib i polozaj
- tacka na glavi-krugu (cx,cy,r): `ax = cx + (r+0.75+0.4)*sin(rot)`, `ay = cy - (r+0.75+0.4)*cos(rot)`
- svi highlightovi imaju istu razmeru (20 px/jedinici => linija 30 px); sadrzaj se automatski centrira; izvestaj proverava krug 700 px i duzinu imena (<=12)

**Reels**: `{id, bg:"navy"|"cream", label?, title, subtitle?, crown?:false, handle?:false, images?:[{src}] (naslov gore + panel sa slikom, pozadina sa krunama; npr. `specs/reels/zasto-routine-king.json`), photo?, textPosition?:"bottom|center|top", overlay?:"full", photoFocus?:["Min|Mid|Max","Min|Mid|Max"], offsetY?}`
**Story** (`specs/stories/feedback-saradnja.json`): `{id, bg?, label?, title?, crownWord?, crownGap?, crownOver?, subtitle?, cardBg?:"cream"|"white", scale?, footer?:false, pattern?, card:[{src, full?, field?, trim?, gap?}]}`
- Snimci ekrana (npr. feedback klijenta iz upitnika) slozeni jedan ispod drugog u krem kartici (radius 12), svi u ISTOJ razmeri (najsiri popunjava karticu). `full` = zaglavlje forme preko cele sirine; `field` = belo polje sa `line` ivicom (odgovor); `trim` = isecanje na tekst (otpadaju prazan prostor i ivice celija sa snimka). Naslov sa krunom gore (`crownWord:"klijenta"` = kruna visi na prvom slovu te reci, `crownGap` = dodatni razmak ispred te reci u delovima velicine slova, podrazumevano 0.25, feedback story 0.75 po zelji vlasnika; `crownOver` = deo krune koji visi preko leve ivice slova, 0-0.5, podrazumevano 0.4; feedback story 0.2 = kruna sedi na „k“, vlasnik 10. 12. 2026; radi i u reels/karusel naslovima), podnozje kruna + „Routine King“ iznad IG polja za odgovor (`footer:false` ga iskljucuje; feedback story ga nema po zelji vlasnika 10. 12. 2026). Snimci: `assets/feedback/` (originali u `originali/`).
- **Novi utisci klijenta (vlasnik odobrio 10. 12. 2026, uvek ovako):** kopiraj `specs/stories/feedback-saradnja.json` u novi spec i zameni samo snimke (`assets/feedback-<ime>/`, originali u `originali/`). Ostaje: navy + krune, naslov „Utisci klijenta“, `crownWord:"klijenta"`, `crownGap:0.75`, `crownOver:0.2` (kruna na „k“, za nijansu levo), `footer:false` (bez „Routine King“ dole), zaglavlje forme `full`, pitanja `trim`, odgovori `field`+`trim`. Zaglavlje (`full`) alat sam cisti: odseca bele/blede ivice snimka iz Google Sheeta (zlatna traka i navy moraju ici do samog levog i gornjeg ugla) i poravnava ga na cele piksele (bez svetle linije gore/dole); posle rendera proveri uvecan levi gornji ugao zaglavlja.
**Chat** (`specs/chats/trening-snage.json`): `{id, contact, crown?:false, contactEmoji?, header?:"white", status?, previous?, time?, avatar, avatarCrop?:[cx,cy,r] (0-1), messages:[{text, size?, time?}]}`. U `text`: red u `*zvezdicama*` = bold, `- ` na pocetku = tacka liste, `\n\n` = razmak. Vlasnik (23. 12. 2026): zelen WhatsApp UI (izuzetak od palete, samo chat), pozadina krem sa krunama, sve u JEDNOJ poruci, sva slova iste velicine (istice se samo boldom), profilna bez zlatnog kruga, iza imena WhatsApp emoji kruna (`contactEmoji:"assets/emoji/whatsapp-kruna.png"`, izuzetak samo za chat; bez toga brend kruna). Zaglavlje ZELENO (vlasnik izabrao stariji WhatsApp); `header:"white"` = noviji. Inter 700 samo ovde. Slova 52 px kao na pravom telefonu (vlasnik: ne krupnije), smanjuju se samo ako ne staje; `previous:{text,time?,width?}` = prethodna poruka onoga ko gleda (zelena, desno), zaglavlje je sece pa se tekst namerno ne moze procitati; bez oznake „Danas“ i bez reply pregleda (vlasnik); bez emoji.
**E-book** (`specs/ebooks/prirucnik-kako-jesti-vani.json`): `{id, split:[P,UH,M] %, checked, products:{id:{name, short, group:"P|UH|M", stores:[], where?, pack, unit:"g|ml|kom|broj", per100:[kcal,P,UH,M], vege, pit?, spoon?, show?, note?}}, levels:{"300":{main:[[[id, grami],...]], vege:[...]}}}`
- Makrosi i radnje se RAČUNAJU iz `products`; menjaj samo proizvod ili grame. `unit:"broj"` = broji se na komade (`pack` = težina jednog: badem 1,2 g, indijski 1,6 g, urma 7,5 g bez koštice), `pit` = množilac težine sa košticom, `spoon` = „treba kašika“. Lint: kcal ±5,5%, najviše dve radnje, deklaracija koja se ne slaže sama sa sobom; `prelivanje: ok` = sve staje.
- **Pravila vlasnika (26. 12. 2026):** „Priručnik kako jesti vani“, 300 do 1000 kcal, 30/40/30, format telefon, posebna strana bez mesa. Sve se jede uz put, iz ruke, bez pripreme i bez vage (cela pakovanja ili broj komada). Najviše dve radnje po obroku, svi lanci a ne samo Maxi. BEZ podnožja, bez potpisa „Routine King / Dragi Pantović Fitness“ bilo gde (ni na naslovnoj), bez završne strane, bez strana sa zamenama i tabelama proizvoda (kraj = poslednji obroci), bez objašnjavanja očiglednog (npr. „Šta znače količine“).
- Radnje na kartici su pilule (vlasnik): svetle = bilo koja od njih, navy = obavezna, „+“ = treba i druga radnja, „ili“ = drugi način. Najviše 4 glavna lanca pa „...“ (redosled = redosled u `stores`). Uvek imena radnji, nikad „bilo koji market“; napomena da pogledaju i radnju u svom gradu stoji samo na strani „Kako se koristi“. Urme: isti broj komada sa i bez koštice, oba grama pišu uz naziv.
- Strane nivoa nemaju podnaslov „Cilj: ...“ (već je u tabeli); „Bez mesa i ribe“ je zlatna oznaka desno od kalorija. Ti obroci imaju mlečne proizvode: nisu veganski ni posni, ne označavati ih tako.
- Linkovi u tabeli: `lib/pdf-links.mjs` posle rendera pretvara Chrome-ova imenovana odredišta (ne rade na telefonu) u direktan skok na CELU prvu stranu tih kalorija (`/Fit`, ne pozicija naslova); dodir radi na celom redu; tu je i sadržaj (bookmarks). Izlaz `Linkovi: 300 -> str. 4, ...` mora da ima svih 8.
- Web verzija (`lib/ebook-web.mjs`): isti sadržaj u jednom HTML fajlu za browser, jer pregled PDF-a u Google Drive-u na Androidu ne prati linkove. Ne menjati `web/*.html` ručno, pravi ga komanda `ebook`.
- **Zabranjeno u receptima:** skyr, sir, tofu, tunjevina, sardina, humus, hleb, tortilje, kukuruz, orah, Barebells, pekara, mikrotalasna, instant ovsena kaša. Orašasti samo kikiriki, badem, indijski. Sendviči izbačeni (Ukusno.1 se teško nalazi). Puding i grčki jogurt mogu (kašika).
- Pohvaljeni recepti, ne dirati: Sportness 50% + čokoladno mleko 500 ml + badem (600), Impact 500 ml + urme + Jumbo Protein mix (1000).
- Radnje po barkodu: zvanični cenovnici lanaca na data.gov.rs (Gala i DIS nisu nađeni). `vege:true` samo kad je sastav proveren: Sportness sadrži kolagen/želatin; Imlek i 'z bregov puding nisu potvrđeni.
**Karusel**: `{id, bg, alternate?, numbers?:false, filePrefix?:"slajd-", slides:[{kind?:"cover|text|end", bg?, label?, title, subtitle?, text?, items?:[], photo?, top?, images?:[{src?, label?, fit?:"bottom|contain", placeholder?}], crownStyle?, crownW?, titleMax?}]}`
- `images`: paneli sa slikama u slajdu (JPG/PNG). `cover` (podrazumevano) = originalna fotografija sa svojom pozadinom, uspravan panel (`aspect` 0.78), `focus` Min/Mid/Max (podrazumevano Min = glava u kadru); `contain` = snimak ekrana; `bottom` = isecak osobe (vlasnik NE zeli isecanje svojih fotografija); bez `src` (ili fajl ne postoji) => isprekidan placeholder "NEDOSTAJE: ...". Isecak osobe (samo ako vlasnik trazi): `python tools/izrez.py <slika> <izlaz.png>`.
- Karusel podrazumevano: pozadina sa ponavljanom krunom po uzoru na `assets/reference/wa-pozadina-*.png` (`pattern:"fine"` = sitnije/blaze krune) (kruna 64 px, 230 x 190 px, naizmenicni redovi; krem: `line` 37%, navy: `navy-light` 60%; `pattern:false` iskljucuje), podnozje kruna + „Routine King“ u centru (`footer:"handle"` = stari: broj slajda + @coach_dragi), BEZ crtice ispod naslova (vlasnik: „previse providno da je Claude dizajn“).
- **Split** (`specs/carousels/split-5x-vs-2x.json`, `lib/templates/split.mjs`): podela preko CELOG ekrana, levo belo (`left`) + navy stick figura BEZ krune (klasican pristup), desno navy + zlatna stick figura SA krunom (rutina), obe polovine sa WA krunama. Naslovi su tipografski blok VELIKIH slova (Playfair 800; svaki red iste sirine, kratak red dobija razmak slova; `*red*` = zlatno; izuzetak od pravila 5 po zahtevu vlasnika 3. 12. 2026, samo split; u specu se pise normalno, alat pretvara). Naslov dana: `dayStyle:"box"` = dan na zlatnoj plocici (radius 8) sa navy slovima (`dayInk`), samo naziv dana bez recenice ispod (vlasnik izabrao 3. 12. 2026); bez `dayStyle` = krem slova sa senkom. Uvodni/zavrsni slajd (bez left/right) crta `titleSlide` u split.mjs. Intro sa `typo` = editorijalni raspored (BEZ linija; vlasnik) po uzoru `assets/685d794d97bfddc5cb9da7d3_1388958138_18331-5.jpg`: tanke linije, reci VELIKIM slovima razlicitih velicina smaknute levo/desno (`typo:[{text,size,align:0..1,gold?,crown?},{note,gap?}]`, note centriran). Outro bez `typo` = klasican (Playfair 800 recenicni oblik, kruna visi; red u `*...*` dobija zlatnu pozadinu kao dugme; `footer:false` bez potpisa), krupan podnaslov (Inter 500, 54; `
` za prelom), zlatno `cta` dugme. Naslov BEZ pozadine lebdi preko podele: krem slova sa crnom radijalnom intenzivnom senkom (filter glow, region celo platno da se senka ne sece), isto i podnozje „Routine King“; `label` = dan (krupno, Playfair ~140), `title` = recenica ispod; prvi slajd (hook) bez dana, kruna visi na prvom slovu. Kalendar (`week`) samo gde vlasnik trazi (sada samo „Sledeća nedelja“). Prica: slajd 1 = samo pitanje publici na navy (obican cover + tagline), pa jedna nedelja od „Nedelja uveče“ (priprema) do „Sledeća nedelja“ (`result`: NEUSPEŠNO/USPEŠNO, levo svi dani precrtani, desno zlatni kvadratici sa navy kvacicom), pa CTA (`cta` = zlatno dugme). Reč „rutina“ (svi oblici) se UVEK istice: Playfair 800 u tekstu (`emphRutina`). Emocije SAMO usta, bez ociju i bez emoji ikonica (`face`: smile, grin, frown, flat, shout, grit; `anger:true` = kenjara na uglu glave; `aura:true` = super saiyan plamen iza figure (`hair:true` siljasta kosa, vlasnik je ne zeli); `belly` = blagi stomak iz profila, `sweat`; poza `tired` = umoran cucanj, sipka nakrivo). Rekviziti u drugoj boji od figure (levo zlatni, desno krem) + oreol boje pozadine oko figure, da se ne stapaju. **Izuzetak od Design.md 6.1 koji je vlasnik trazio 3. 12. 2026, samo za split:** classic stick figure (puna glava, linijski udovi) iz `lib/stick.mjs`, puni rekviziti (`tabler-filled:*` + nacrtani kauc/sto/stolica/sipka u istom stilu), senke na naslovu. Scena 28 x 24, 17 px/jedinici, pod y 22.5. Slojevi: `{stick:{pose,x,floor?|y?,flip?,face?,anger?,aura?,belly?,sweat?,crown?:false,hold?:[{icon,at:R|L|both,s,dx,dy,rot}|{bar:true,at:"both"}]}}`, `{prop:"sofa|table|chair|bowl|barbell",x,w}`, `{icon:"tabler-filled:...",x,y,scale}`. Poze: `node rk.mjs poses` (trening = `squat` + `hold:{bar:true}`; sipka nikad iznad glave zbog krune). Lint proverava i oznake strana. Slajd bez left/right = obican karusel slajd (text/end).
- Emoji se ne renderuju na slajdovima (nema emoji fonta); emoji idu samo u opis objave.
- Fotografije za karusel: original u `assets/<tema>/originali/`, umanjena kopija (max 1400 px) u `assets/<tema>/` i nju koristi spec. Tekst preko slike uvek ide na navy sloj 70% (automatski).
- `"tekst"` u JSON-u postaje „tekst“ automatski. Rucni prelom reda: `\n`.
- Lint upozorava: cirilica, naslov > 6 reci, SVA VELIKA SLOVA, oznaka > 3 reci.

## Struktura (sređeno 28. 10. 2026)
```
Routine King Design.md   jedini izvor istine za dizajn (ostaje u korenu)
CLAUDE.md                ovo uputstvo
rk.mjs, package.json     CLI alat
lib/                     kod: brand.mjs (boje, kruna), icons.mjs (lucide, tabler, tabler-filled), stick.mjs (stick figure za split), render.mjs, templates/ (highlight, social = reels + karusel, split, story, chat)
tools/                   pomocni alati: profilna.py, izrez.py, ai_paths.py, eps_shapes.mjs, models/ (YuNet lice)
brand/                   tokens.json, routine-king-kruna.svg (kanonska), fonts/, icons/ (lokalna biblioteka + LICENSE),
                         figures/ (klijent lik), crowns-candidates/ (16 kandidata + stara kruna), archive/
web/                     web verzije e-bookova (HTML, na gitu)
specs/                   ulazi: highlights.json, carousels/*.json, reels/*.json, stories/*.json, chats/*.json, ebooks/*.json (primer-* su sabloni za kopiranje)
assets/                  SIROVI MATERIJALI OD VLASNIKA (nikad ne brisati)
  paketi/krune/          OL06ZE0.jpg + OL06ZE1.eps (paket 16 kruna; kruna 4 = kanonska)
  paketi/figure/         6691669.ai/.eps/.jpg (piktogrami; izvor lika Klijenti)
  reference/             wa-pozadina-krem/navy.png (uzor za pozadinu karusela)
  case-study/            umanjene slike koje koristi karusel; originali/ = vlasnikovi originalni fajlovi
  profilna-snimci/       27 snimaka iz kog su pravljene profilne
docs/                    Routine King Video Design.md (spec za buduci video editor reelsa; kopirati u taj projekat uz Design.md)
docs/prompts/            prompt-karusel-case-study.md (zadatak), prompt-boja-i-kruna-za-botove.md (za druge botove)
output/                  GOTOVO ZA OBJAVU (sve se moze ponovo izrenderovati)
  highlights/            01-04 PNG + izvorni/ (vektor bez pozadine)
  logo/                  routine-king-logo-kruna.svg + -navy.png
  carousels/case-study/  slajd-01..09.png, opis.txt, alt-tekst.txt
  profilne/              profilna-01..27.jpg, krem (15 = routine-king-profilna-dragi-pantovic.jpg, izabrana)
  profilne-navy/         profilna-navy-01..15.jpg (snimci od 28. 10., navy pozadina)
  _proba/                privremeni pregledi (moze da se brise)
```
- Assete za highlightove nabavljam sam (Lucide/Tabler). Cilj: proste ikonice istog stila, sve nose krunu.

## Stanje odluka (20. 10. 2026) — Design.md v1.8
- Boja: zlatna `#DEAE45` (varijanta „B“; vlasnik izabrao). Navy `#13213B` itd. nepromenjeni.
- Kruna: KANONSKA je sada „kruna 4“ iz vlasnikovog paketa (`brand/routine-king-kruna.svg`, viewBox 91,41 x 91,09); stara kruna je u `brand/archive/` i `brand/crowns-candidates/kruna-stara-v1.6.svg`. Ostali kandidati (1-16) u `brand/crowns-candidates/`; `node rk.mjs crowns` ih prikazuje.
- Highlightovi (konačno): Ja, Klijenti, Moj trening, Moja rutina. „Moja ishrana“ i „1% bolji“ vlasnik NE želi.
  - Nakrivo (16° udesno) samo na glavi lika (Ja, Klijenti). Predmeti (Moj trening, Moja rutina) nose krunu USPRAVNO, centriranu iznad, uz vidljiv razmak (kod tega ay 3.8).
  - PRAVILO ORIJENTACIJE kad je kruna nagnuta na ivici (`rest`, npr. slovo naslova): pada KA SPOLJA preko ivice (desna ivica => udesno, leva => nalevo); nikad slobodnom stranom u vazduhu.
  - Klijenti = linijska verzija lika koji je vlasnik dostavio (`brand/figures/klijent-outline.svg`; izvor `assets/paketi/figure/6691669.ai`, prvi red, prvi muški lik; puna verzija `klijent.svg`).
  - Moj trening = vodoravni `tabler:barbell`; Moja rutina = `lucide:calendar-check`.
- Karusel i reels: glavna kruna leži na gornjem LEVOM uglu prvog slova naslova i pada nalevo (`crownStyle: "hang"`, podrazumevano; `"straight"` = uspravno iznad). Watermark kruna u uglu karusela je RAVNA. Intro slajd bez oznake iznad naslova.
- „Thumbnail“ kod vlasnika = Instagram reels cover (slika pre klipa) -> komanda `reels`, ne YouTube.
- Primeri `specs/reels/primer-*.json` i `specs/carousels/primer.json` su samo demonstracija rasporeda.
- Case study karusel: `specs/carousels/case-study.json` (9 slajdova, sve slike ubacene; slike u `assets/case-study/`, originali u `assets/case-study/originali/`).
- Profilne slike: `python tools/profilna.py assets/profilna-snimci --out output/profilne` (rembg birefnet-portrait + YuNet lice; lice u centru, 1080x1080; `--bg navy` boja pozadine, `--since Videoshot_2026...` samo novi snimci; sam pravi `_pregled.jpg`).
- Alati: `tools/ai_paths.py` (vektori iz .ai), `tools/eps_shapes.mjs` (vektori iz Illustrator .eps u mreži). Prompt boje/krune za druge botove: `docs/prompts/prompt-boja-i-kruna-za-botove.md`.
