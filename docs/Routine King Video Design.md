# Routine King Video Design.md · video editor za reels

Verzija 1.0 · 6. novembar 2026

Uputstvo za LLM/programera koji od nule pravi aplikaciju za **doradu već isečenih klipova** (reels, 1080 × 1920). Opisuje: tok rada vlasnika, vizuelna pravila brenda za video, biblioteku efekata i tranzicija, čitanje titlova (SRT) kao mape klipa, čuvanje kvaliteta i način rada koji štedi tokene.

> **Pravila za LLM**
> 1. Brend (boje, fontovi, kruna) dolazi iz `Routine King Design.md` (glavni fajl, v1.9). Ovaj fajl ga samo primenjuje na video. Ako se razlikuju, važi glavni fajl. Kopiraj oba fajla u novi projekat.
> 2. Stavke **OTVORENO** ne odlučuješ sam: pitaj vlasnika ili primeni navedeno privremeno pravilo i napomeni to.
> 3. Vrednosti označene sa *(pretpostavka)* su početni predlog, ne odluka vlasnika. Mogu da se menjaju bez izmene glavnog fajla.
> 4. Vlasnik piše na srpskom (latinica, ekavica); odgovaraj tako. Sav tekst u videu: latinica, nikad ćirilica.

---

## 1. Tok rada

```
Snimak 1080p ──► DaVinci Resolve ──► ulaz.mov (+ titlovi.srt iz Whisper-a) ──► OVA APLIKACIJA ──► objava.mp4 ──► Instagram
                 sečenje, zum,                       │                         efekti, tranzicije,
                 panovi, titlovi                     │                         naslovi, kruna
                 (titlovi su UPEČENI u sliku)        └── uputstva.md (vlasnik, slobodnim tekstom)
```

- **DaVinci radi:** sečenje, zum/odzum, panove i titlove (titlovi su već u slici). Aplikacija to ne radi ponovo i ne dodaje drugi sloj titlova.
- **Aplikacija radi:** ono što vlasnik ne stiže ili ne zna u DaVinci-ju: napredne tranzicije, animirane naslove, oznake, brojeve, isticanje ključnih reči, krunu, završnu karticu.
- **Vlasnik daje:** klip, SRT i uputstva tipa „kad kažem *tvoj put, tvoj tempo* ubaci naslov i krunu“, „između dela o ishrani i treningu tranzicija“.
- **Claude radi:** pretvara uputstva u mali JSON (`edit.json`), pokreće komandu, gleda jednu sliku pregleda. Ne piše ffmpeg komande ni SVG ručno za svaki klip.

### 1.1 Fascikla jednog klipa

```
projekti/<ime-klipa>/
  ulaz.mov            DaVinci eksport (nikad se ne menja ni ne briše)
  titlovi/            SRT iz Whisper-a (jedan ili više; uzima se najnoviji)
  uputstva.md         šta vlasnik želi, slobodnim tekstom
  edit.json           Claude pravi iz uputstava (jedini fajl koji Claude menja)
  izlaz/
    <ime-klipa>.mp4   gotovo za objavu
    _pregled.png      JEDNA slika: kadrovi svakog efekta + vremenska linija
    _nacrt.mp4        brzi nacrt u 540p za vlasnika (nije za objavu)
    izvestaj.txt      plan efekata, pouzdanost pogađanja titlova, provera kvaliteta
```

---

## 2. Titlovi kao mapa klipa (SRT)

SRT je napravljen na **već isečenom** klipu, pa su vremena tačna. Ali vlasnik posle ruči tekst (ispravlja reči, preformuliše rečenice), pa **tekst u SRT-u, upečeni titlovi i reči iz uputstava mogu malo da se razlikuju**. Aplikacija to mora da podnese.

### 2.1 Sažeti prepis (za Claude, štedi tokene)

`captions <ime>` pretvara SRT u kratak indeksiran tekst, bez SRT šuma:

```
[01] 00:00.0-00:02.4 Većina ljudi odustane posle dve nedelje.
[02] 00:02.4-00:05.1 Ne zato što su lenji, nego zato što nemaju rutinu.
[03] 00:05.1-00:07.9 Tvoj put, tvoj tempo.
```

Claude čita samo ovo (nikad sirov SRT, nikad video).

### 2.2 Sidra: efekat se vezuje za reči, ne za sekunde

U `edit.json` efekat se postavlja citatom, a alat sam računa vreme:

```json
{ "at": { "quote": "tvoj put tvoj tempo", "edge": "start", "offset": -0.1 } }
```

| Polje | Značenje |
|---|---|
| `quote` | reči iz govora (kako ih vlasnik navede; ne mora doslovno) |
| `edge` | `start` / `end` / `middle` citata (podrazumevano `start`) |
| `offset` | pomeraj u sekundama (podrazumevano 0) |
| `n` | koja pojava, ako se fraza ponavlja (podrazumevano 1) |
| `cue` | rezerva: broj reda iz sažetog prepisa (`"cue": 3`) |
| `t` | rezerva: tačno vreme (`"t": 5.1`) kad vlasnik kaže sekundu |
| `until` | kraj efekta, isto kao `at` (ili `dur` u sekundama) |

### 2.3 Pravila pogađanja (tolerancija na odstupanja)

1. **Normalizacija** pre poređenja: mala slova, bez interpunkcije, bez dijakritika (č→c, đ→dj), višestruki razmaci u jedan, brojevi i reči izjednačeni gde je jasno („dve“ = „2“).
2. **Fazi poređenje** po rečima (klizni prozor preko celog prepisa, ne samo jednog reda; citat može da pređe granicu dva reda). Mera: sličnost po rečima/Levenshtein.
3. **Pouzdanost:** ≥ 0,85 primeni tiho; 0,65 do 0,85 primeni i upiši upozorenje u izveštaj; < 0,65 **ne primenjuj**, nego ispiši 3 najbliža kandidata sa brojem reda, da Claude ili vlasnik izabere.
4. **Više pogodaka iste jačine:** ne pogađaj; traži `n` ili `cue`.
5. **Vreme unutar reda:** SRT daje vreme reda, ne reči. Vreme reči procenjuje se srazmerno broju slova u redu. Ako Whisper izvezen sa vremenima reči (word timestamps, npr. JSON ili SRT po rečima), koristi njih; to je tačnije i preporučeno.
6. **Dozvoljeno klizanje:** procena može da odstupi ± 0,3 s. Zato efekti koji moraju „pasti na reč“ (isticanje reči, rez na ritam) dobijaju `snap: "word"` i alat traži najbližu pauzu/početak glasa u zvuku (detekcija tišine, npr. ffmpeg `silencedetect`) u prozoru ± 0,3 s.
7. **Granice:** efekat nikad ne počinje pre 0 ni ne završava posle kraja klipa; tranzicija nikad ne seče usred reči ako postoji pauza u blizini.

### 2.4 Izveštaj plana

`plan <ime>` ispisuje tabelu bez renderovanja (jeftino, pokreće se pre svakog rendera):

```
#  efekat        od      do      citat                    pogodak   pouzd.
1  title         00:05.0 00:07.9 "tvoj put tvoj tempo"     [03]      0,97
2  trans:crown   00:14.6 00:15.1 "a sada trening"          [07-08]   0,78 ⚠
3  number        00:21.2 00:24.0 "84,6 kg"                 —         0,52 ✗ kandidati: [11] [12] [15]
```

---

## 3. Brend u videu

### 3.1 Format i sigurne zone

| | Vrednost |
|---|---|
| Platno | 1080 × 1920 px, 9 : 16 |
| Frekvencija | ista kao ulaz (ne menjati 25/30/50/60 fps) |
| Zona naslova (prikaz na mreži profila) | centralnih 1080 × 1440 (y 240 do 1680) |
| Sigurna zona za tekst *(pretpostavka)* | x 72 do 948, y 220 do 1500 (gore IG zaglavlje, dole opis i dugmad, desno ikonice srca/komentara) |
| Zona upečenih titlova | **OTVORENO**: vlasnik da kaže gde DaVinci stavlja titlove. Privremeno: y 1180 do 1500, i tu se ne stavlja ništa. |

Alat ima `captionZone` u podešavanjima i lint upozorava ako bilo koji element efekta zalazi u nju.

### 3.2 Boje

Samo paleta iz glavnog fajla (4.1). Za video najčešće:

| Token | Hex | U videu |
|---|---|---|
| `navy` | `#13213B` | podloga za tekst preko slike (70% providnosti), kartice, „dip“ tranzicija, završna kartica |
| `navy-light` | `#24396A` | sekundarne kartice na navy |
| `gold` | `#DEAE45` | kruna, isticanje reči, tanke linije; **najviše 10% kadra** |
| `gold-light` | `#E4CF9F` | podnaslov/oznaka na navy |
| `cream` | `#F6F1E7` | naslov na navy, svetle kartice |
| `white` | `#FFFFFF` | kartica za snimak ekrana |

- **Tekst nikad direktno na slici**: uvek na navy sloju `#13213B` 70% (pun kadar ili traka/kartica iza teksta).
- Zlatna nikad kao tekst na krem/beloj. Zlatna nikad velika površina (ni u tranziciji: „zlatni blic“ preko celog ekrana je zabranjen).
- Bez gradijenata, senki, sjaja, neona, svetlosnih mrlja (light leaks), zrna, tekstura.
- Boje slike iz DaVinci-ja se ne diraju (nema LUT-a, filtera, korekcije).

### 3.3 Tipografija u videu

Fontovi: `brand/fonts/PlayfairDisplay-ExtraBold.ttf` (800), `Inter-Regular.ttf` (400), `Inter-Medium.ttf` (500). Samo te težine. Fontovi se učitavaju iz fajla, ne iz sistema.

| Uloga | Font | Veličina na 1080 × 1920 *(pretpostavka)* |
|---|---|---|
| Naslov | Playfair Display 800 | 88 do 120 px, najviše 6 reči, najviše 2 reda |
| Istaknut broj | Playfair Display 800 | 120 do 180 px |
| Oznaka iznad naslova | Inter 500, VELIKA SLOVA, razmak 0,08em | 34 do 40 px, najviše 3 reči |
| Tekst na kartici, stavke liste | Inter 500 | 44 do 56 px |
| Minimum bilo kog teksta | | Playfair 64 px, Inter 34 px |

- Naslovi u rečeničnom obliku, ne SVA VELIKA SLOVA.
- Srpski navodnici „ovako“, decimalni zarez i tačka za hiljade (84,6 kg; 5.200 koraka), razmak pre jedinice.
- Emoji se ne renderuju u videu (idu samo u opis objave).
- Lint kao u Studiju: ćirilica, naslov > 6 reči, SVA VELIKA SLOVA, oznaka > 3 reči, tekst van sigurne zone ili u zoni titlova.

### 3.4 Kruna u videu

- **Samo kanonska kruna** (glavni fajl 2.1, `brand/routine-king-kruna.svg`), puna, kopirana doslovno. Nikad kontura, nikad precrtana, nikad razvučena.
- Animacija sme da menja samo: providnost, položaj, **ravnomerno** skaliranje. Ne sme: deformacija, savijanje, treperenje, rotacija u krug, 3D okretanje, sjaj.
- Krajnji položaj uvek po pravilima 2.6 glavnog fajla:
  - na naslovu: leži na gornjem levom uglu prvog slova i pada nalevo (ka spolja);
  - iznad predmeta/teksta: uspravna, centrirana, sa razmakom;
  - watermark u uglu: ravna (0°), mala.
- Da li kruna sme da se animira „padom“ (iz uspravnog položaja do nagiba na slovu): **OTVORENO**. Privremeno: kruna se pojavljuje već nagnuta (fade + mali pomeraj naniže, 6 do 10 px).
- Minimalna širina krune u videu *(pretpostavka)*: 48 px (glavni fajl kaže 24 px na ekranu; video se kompresuje, pa duplo).
- Boje: zlatna na navy, navy na krem, krem ili zlatna na slici samo na tamnom mirnom delu ili na navy sloju.

### 3.5 Karakter pokreta

Osećaj: **mirno, sređeno, sigurno**. Luksuz discipline, ne „agresivni fitnes“.

| Pravilo | Vrednost *(pretpostavka)* |
|---|---|
| Ulaz elementa | 300 do 450 ms, ease-out (cubic-bezier 0.22, 1, 0.36, 1) |
| Izlaz elementa | 200 do 300 ms, ease-in, kraće od ulaza |
| Pomeraj pri ulazu | 16 do 40 px, bez odskakanja (bounce) i preletanja (overshoot) |
| Najkraće trajanje teksta na ekranu | 1,2 s + 0,3 s po reči |
| Tranzicija | 8 do 16 frejmova (pri 30 fps), osim običnog reza |
| Elementi u isto vreme | najviše 2 animirana elementa po kadru |

Zabranjeno: drmanje kamere (shake), glitch, RGB razdvajanje, bljeskovi, eksplozije, stroboskop, preteran zum „udarac“ na svaku reč, zvučni efekti „whoosh“ bez odobrenja (zvuk: **OTVORENO**, privremeno se zvuk ne dira).

---

## 4. Biblioteka efekata (presetovi)

Svaki efekat je preset sa imenom i malo parametara. Claude bira preset i popunjava parametre; sam izgled je zaključan u kodu i poštuje sekciju 3. Novi preset se dodaje u kod (biblioteka), ne piše se ad hoc za jedan klip.

### 4.1 Grafički slojevi (preko slike)

| Preset | Šta je | Parametri |
|---|---|---|
| `title` | naslov Playfair na navy traci/kartici 70%, kruna na prvom slovu | `text`, `label?`, `pos: top/center`, `crown: hang/straight/false`, `bg: band/full` |
| `label` | mala oznaka (Inter 500 velikim slovima) u gold-light na navy pilulici | `text`, `pos` |
| `keyword` | ističe jednu reč/frazu iznad zone titlova: krem tekst na navy kartici, tanka zlatna linija 2 × 28 px | `text`, `snap: word` |
| `number` | broj koji odbrojava do vrednosti (84,6 kg), Playfair, decimalni zarez | `from`, `to`, `unit`, `decimals`, `label?` |
| `list` | stavke koje se pojavljuju jedna po jedna (na reč iz govora) | `items: [{text, at}]` |
| `card` | snimak ekrana/fotografija u kartici, radius 12 px (bela na krem, navy-light na navy) | `src`, `fit: contain`, `pos` |
| `beforeafter` | dve fotografije jedna pored druge ili klizač pre/posle; fotografije originalne, ne iseca se osoba | `before`, `after`, `mode: split/slide` |
| `watermark` | mala ravna kruna u uglu, 60 do 80% providnosti | `corner`, `opacity` |
| `endcard` | navy kadar: kruna iznad teksta „Routine King“, ispod kratka poruka (catchphrase ili poziv) | `text?` (podrazumevano „Tvoj put, tvoj tempo.“) |
| `freeze` | zamrzne kadar i preko njega `title`/`keyword` | `dur`, `then` |

### 4.2 Tranzicije

Podrazumevano je **običan rez** (DaVinci ga je već napravio). Tranzicija se dodaje samo gde vlasnik traži ili gde se menja tema. Tranzicija se postavlja na mesto reza: alat sam traži najbliži rez u slici (detekcija promene scene, npr. ffmpeg `scdet`, prozor ± 0,5 s od sidra) i zatim pravi tranziciju između kadra pre i posle reza iz istog fajla.

| Preset | Opis | Trajanje |
|---|---|---|
| `crossfade` | meko pretapanje | 8 do 12 fr |
| `dip` | kratko u navy pa nazad | 12 do 16 fr |
| `push` | novi kadar gura stari (levo/desno/gore) | 10 do 14 fr |
| `slide` | novi kadar klizi preko starog | 10 do 14 fr |
| `zoom` | mekano uvećanje u stari kadar i izlaz iz novog, sa malim zamućenjem kretanja | 10 do 14 fr |
| `crown-wipe` | **potpis brenda**: kanonska kruna kao maska (bez konture i sjaja) ravnomerno raste od centra i otkriva novi kadar | 14 do 20 fr |
| `whip` | brzi pan sa zamućenjem; štedljivo, najviše 1 po klipu | 6 do 10 fr |
| `blur` | zamućenje stari → novi | 10 do 14 fr |

Zabranjeno: zvezdice, srca, kocke, okretanje strane, glitch, svetlosni prelazi, šareni oblici.

### 4.3 Kretanje slike

DaVinci već radi zum i pan. Ako aplikacija ipak dodaje zum (npr. `punch` na jednu reč): **najviše 1,12 ×**, jer je izvor 1080 × 1920 i svako uvećanje je dorada slike koja gubi oštrinu. Za veći zum vlasnik radi u DaVinci-ju sa izvornog snimka.

### 4.4 Primer `edit.json`

```json
{
  "clip": "rutina-jutro",
  "effects": [
    { "fx": "watermark", "corner": "top-right", "opacity": 0.7 },
    { "fx": "title", "text": "Tvoj put, tvoj tempo", "crown": "hang",
      "at": { "quote": "tvoj put tvoj tempo" }, "until": { "quote": "tvoj put tvoj tempo", "edge": "end", "offset": 0.6 } },
    { "fx": "number", "to": 84.6, "decimals": 1, "unit": "kg", "label": "Posle 12 nedelja",
      "at": { "quote": "osamdeset četiri" }, "dur": 2.5 },
    { "fx": "transition", "type": "crown-wipe", "at": { "quote": "a sada trening" } },
    { "fx": "keyword", "text": "rutina", "at": { "quote": "nemaju rutinu", "edge": "end" }, "snap": "word", "dur": 1.5 },
    { "fx": "endcard", "dur": 2.0 }
  ]
}
```

---

## 5. Kvalitet: jedan prolaz kompresije

Svaki izvoz u H.264 gubi deo kvaliteta, a Instagram posle još jednom kompresuje. Cilj aplikacije: **slika koja nije prekrivena efektom izlazi praktično ista kao ulaz**.

### 5.1 Šta vlasnik radi u DaVinci-ju (preporuka)

- Najbolje: izvoz u **međuformat** `.mov` **DNxHR HQ** (ili ProRes 422 HQ ako ga verzija nudi), 1080 × 1920, ista frekvencija kao snimak, zvuk PCM. Fajl je veliki, ali skoro bez gubitka; jedina „prava“ kompresija desiće se jednom, u ovoj aplikaciji.
- Ako fajl mora da bude manji: H.264/H.265 sa visokim protokom (35 do 50 Mbit/s za 1080 × 1920), nikad podrazumevani „web“ preset.
- Titlovi upečeni u DaVinci-ju su deo slike i preživljavaju ovaj tok bez problema.

### 5.2 Šta aplikacija radi

1. **Sve u jednom grafu:** svi efekti i tranzicije jednog klipa idu u jedan ffmpeg filtergraf i **jedan** izvoz. Nikad lančani izvozi (izvoz → novi efekat → izvoz).
2. **Rezolucija i frekvencija se ne menjaju** (nema skaliranja kadra ni promene fps). Grafika se renderuje u tačnoj veličini 1080 × 1920, ne uvećava se.
3. **Izlaz za objavu** *(pretpostavka, podesivo)*:
   `libx264 -preset slow -crf 16 -profile:v high -pix_fmt yuv420p -tune film`, ključni kadar na 2 s, `-movflags +faststart`, oznake boje `bt709` / `tv` range (iste kao ulaz; ulaz se proveri pre rendera, oznake se prenose, ne pogađaju).
4. **Zvuk:** ako se ne menja, kopira se (`-c:a copy` kad je kontejner kompatibilan, inače AAC 320 kbit/s, 48 kHz). Zvuk se nikad ne kompresuje dva puta bez potrebe.
5. **Nacrt ≠ objava:** `_nacrt.mp4` (540p, brzo) služi samo za pregled; nikad se ne koristi kao ulaz za dalji rad.
6. **Faza 2 (opciono):** „pametni render“: delovi bez efekata se kopiraju bez ponovne kompresije, a ponovo se kompresuju samo segmenti sa efektima (rezovi na ključnim kadrovima). Ima smisla samo ako je ulaz već H.264 sa istim parametrima; za DNxHR ulaz nije potrebno.

### 5.3 Provera kvaliteta (automatski posle rendera)

`check <ime>` upisuje u `izvestaj.txt`:
- rezolucija, fps, trajanje, oznake boje: isto kao ulaz (inače greška);
- **SSIM** između ulaza i izlaza na delovima bez efekata: cilj ≥ 0,985 (opciono VMAF ≥ 95 ako je dostupan u ffmpeg-u);
- protok izlaza i veličina fajla.

---

## 6. Rad koji štedi tokene

Isti princip kao Routine King Studio (`rk.mjs`): **Claude menja samo JSON i pokreće komandu.**

### 6.1 Pravila

- Claude nikad ne gleda video ni gomilu kadrova. Gleda **jednu sliku** `_pregled.png`: za svaki efekat 1 do 3 ključna kadra (početak, sredina, kraj) u mreži, sa vremenom i imenom efekta, plus traka vremenske linije sa obeleženim efektima.
- Claude ne čita sirov SRT, nego sažeti prepis (2.1); ne čita ffmpeg izlaz, nego kratak izveštaj (greške i upozorenja, bez šuma).
- `plan` (bez rendera) se pokreće pre `render`; render se pokreće tek kad su sva sidra rešena.
- Pregled jednog efekta: `preview <ime> --only 3` renderuje samo taj deo (± 1 s), ne ceo klip.
- Presetovi nose izgled; `edit.json` nosi samo šta, gde i tekst. Ako Claude prvi put pravi tranziciju, dodaje je kao preset u biblioteku (kod + jedan red u tabeli komandi), a ne kao jednokratnu komandu.
- Keš: renderovane grafike (PNG sekvence slojeva) keširaju se po hešu parametara; izmena jednog efekta ne renderuje ostale ponovo.

### 6.2 Komande (predlog)

| Komanda | Šta radi |
|---|---|
| `node rkv.mjs new <ime> <ulaz.mov>` | pravi fasciklu projekta (1.1) |
| `node rkv.mjs captions <ime>` | SRT → sažeti prepis (2.1) |
| `node rkv.mjs plan <ime>` | rešava sidra, ispisuje tabelu (2.4) i lint (3.3), bez rendera |
| `node rkv.mjs preview <ime> [--only N]` | `_pregled.png` + `_nacrt.mp4` |
| `node rkv.mjs render <ime>` | jedan izvoz za objavu (5.2) + `check` |
| `node rkv.mjs check <ime>` | provera kvaliteta (5.3) |
| `node rkv.mjs fx [ime]` | lista presetova / parametri jednog preseta |
| `node rkv.mjs try '<json efekta>'` | brza proba jednog efekta na 3 s test kadra |

### 6.3 Preporučena tehnika *(pretpostavka; programer može da izabere drugo uz obrazloženje)*

- **Node.js CLI** (kao `rk.mjs`) + **ffmpeg** (na računaru vlasnika već postoji ffmpeg 8.1 full build, Windows).
- Grafika: SVG šabloni → PNG (sa providnošću) preko `@resvg/resvg-js` + `opentype.js` za merenje teksta, sa brend fontovima iz fajla. Kruna se uzima iz `lib/brand.mjs` / `brand/routine-king-kruna.svg` (može se preuzeti iz Routine King Studija).
- Animacija: za svaki efekat renderuje se kratka PNG sekvenca samo za trajanje efekta, pa ffmpeg `overlay` u tačnom vremenu. Tranzicije: ffmpeg `xfade` gde postoji odgovarajuća, a `crown-wipe` preko maske (PNG sekvenca kanonske krune kao alfa maska, `alphamerge`).
- Detekcija: `scdet` (rezovi), `silencedetect` (pauze u govoru), `ffprobe` (oznake ulaza).
- Bez teških okvira (Remotion, After Effects šabloni) dok ffmpeg + PNG sekvence pokrivaju potrebe.

---

## 7. Kontrolna lista pre objave

1. Izlaz je 1080 × 1920, isti fps i trajanje kao ulaz; `check` prošao (SSIM ≥ 0,985 na neprekrivenim delovima).
2. Napravljen je samo jedan izvoz za objavu, iz `ulaz.mov` (ne iz nacrta, ne iz ranijeg izlaza).
3. Sva sidra imaju pouzdanost ≥ 0,85 ili ih je vlasnik/Claude potvrdio.
4. Ništa ne prekriva upečene titlove ni lice; tekst u sigurnoj zoni.
5. Kruna je kanonska i puna, krajnji položaj po 2.6; zlatna ≤ 10% kadra.
6. Tekst samo na navy sloju 70%; Playfair 800 za naslove, Inter za ostalo; latinica, ekavica, „navodnici“, decimalni zarez.
7. Pokreti mirni (sekcija 3.5); najviše jedan `whip` po klipu; nema zabranjenih efekata.
8. Nijedna stavka **OTVORENO** nije odlučena bez vlasnika.

### OTVORENO (za vlasnika)

- Gde DaVinci stavlja titlove (zona 3.1) i da li je uvek isto.
- Da li kruna sme da „padne“ na slovo naslova animacijom (3.4).
- Zvučni efekti uz tranzicije: da ili ne (3.5).
- Da li se na kraj svakog klipa stavlja `endcard` i sa kojom porukom.
- Da li Whisper može da izveze vremena po rečima (2.3, tačka 5).
