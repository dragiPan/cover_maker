# Routine King Design.md · Routine King (Dragi Pantović Fitness)

Verzija 1.9 · 28. oktobar 2026 (karusel: pozadina sa krunama, podnožje „Routine King“; nova kruna, zlatna #DEAE45, highlightovi: Ja, Klijenti, Moj trening, Moja rutina)

Jedini izvor istine za vizuelni identitet brenda. Važi za landing page, Instagram i TikTok (highlight thumbnailovi, reels coveri, karuseli), planove ishrane i treninga (PDF) i Google Sheet za praćenje napretka.

> **Pravila za LLM**
> 1. Ne izmišljaj boje, fontove ni oblik krune. Koristi tačne vrednosti iz ovog fajla.
> 2. Stavke označene sa **OTVORENO** još nisu odlučene. Ne donosi odluku umesto vlasnika brenda: pitaj ili primeni navedeno privremeno pravilo i to jasno napomeni.
> 3. Ako nešto nije pokriveno, izaberi najjednostavnije rešenje u duhu ovih pravila i navedi pretpostavku.

---

## 1. Brend ukratko

| | |
|---|---|
| Ime brenda | Routine King · Dragi Pantović Fitness |
| Instagram ime | `👑 Routine King \| Dragi Pantović Fitness` |
| TikTok ime | `👑 Routine King` |
| Username (IG i TikTok) | `coach_dragi` |
| Poruka | Gradimo zdrave rutine korak po korak, jednom za svagda. |
| Catchphrase | Tvoj put, tvoj tempo. |
| Karakter | poverenje, disciplina, smirena sigurnost; premium, ali pristupačno |
| Publika | muškarci i žene 25 do 35, Balkan, sa više propalih pokušaja (unisex dizajn) |
| Glavni motiv | kruna (sekcija 2) |
| Jezik | srpski, latinica, ekavica; nikad ćirilica |

Osećaj koji dizajn treba da ostavi: **mirno, sređeno, sigurno**. Ne "agresivni fitnes" (neon, crvena, eksplozije), nego luksuz discipline.

---

## 2. Kruna (logo znak)

### 2.1 Kanonski SVG

Jedina dozvoljena geometrija krune. Kopiraj putanje doslovno. Ne crtaj krunu ponovo, ne pojednostavljuj je i ne aproksimiraj je. Isti kod je i u fajlu `routine-king-kruna.svg`. Ovo je jedina kruna u upotrebi: logo, avatar, favicon, PDF, Sheet i sve ikonice.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 91.41 91.09" fill="currentColor" role="img" aria-label="Routine King kruna">
  <path d="M91.41 91.09L91.41 73.91L0 73.91L0 91.09L91.41 91.09Z"/>
  <path d="M59.68 66.03L74.24 66.03L91.41 66.03C91.41 23.13 91.41 16.97 91.41 0L72.74 18.66C72.85 18.82 72.94 18.96 73.05 19.12C77.59 24.08 80.64 30.16 81.86 36.73C82.52 40.35 81.55 44.07 79.2 46.9C76.84 49.73 73.35 51.38 69.68 51.38L69.67 51.38C65.2 51.38 61.27 48.42 60.03 44.13C58.79 39.84 60.54 35.25 64.32 32.86C65.48 32.13 66.73 31.51 68.05 31.03L45.7 11.66L23.35 31.03C24.67 31.51 25.92 32.13 27.08 32.86C30.86 35.25 32.61 39.84 31.37 44.13C30.13 48.42 26.2 51.38 21.73 51.38L21.72 51.38C18.05 51.38 14.56 49.73 12.2 46.9C9.85 44.07 8.88 40.35 9.55 36.73C10.76 30.16 13.81 24.08 18.35 19.12C18.46 18.96 18.55 18.82 18.66 18.66L0 0C0 16.97 0 23.13 0 66.03L17.16 66.03L31.73 66.03L59.68 66.03Z"/>
</svg>
```

- `viewBox="0 0 91.41 91.09"`, odnos širina : visina je oko **1 : 1** (skoro kvadrat).
- `fill="currentColor"`: boja se zadaje preko CSS svojstva `color`. Ne upisuj hex u putanje.
- Dve putanje: **traka** i **telo krune**. Uvek idu zajedno.
- Za pristupačnost: `role="img"` i `aria-label`; kad je kruna čisto dekorativna (pored teksta "Routine King"), koristi `aria-hidden="true"`.
- Stara kruna iz verzije 1.6 (pet vrhova, širi odnos 1.518 : 1) je ukinuta i arhivirana u `brand/archive/`. Ne koristi je.

### 2.2 Anatomija (provera tačnosti)

Koordinate u jedinicama viewBox-a, y raste nadole.

| Element | Opis | Vrednosti |
|---|---|---|
| Spoljašnji vrhovi (2) | najviši, oštri, čine gornje uglove tela | x 0 i 91.41, y 0 |
| Središnji vrh | niži od spoljašnjih, oštar, simetričan | x ≈ 45.7, y ≈ 11.7 |
| Kosine | od spoljašnjih vrhova do udubljenja pod vrhom | pravci od (0, 0) i (91.41, 0) ka (18.7, 18.7) i (72.7, 18.7); od središnjeg vrha ka (23.4, 31) i (68, 31) |
| Urezi (2) | oblik kuke (kapi) sa kružnim dnom, otvoreni ka vrhu | centri oko x 21.7 i 69.7, y ≈ 41; poluprečnik ≈ 10.3; dno y ≈ 51.4 |
| Telo | pravougaonik pune širine, uspravne ivice | x 0 do 91.41, y do 66.03 |
| Prorez telo/traka | uzan razmak | y 66.03 do 73.91 (≈ 7.9) |
| Traka | pun pravougaonik, iste širine kao telo | x 0 do 91.41, y 73.91 do 91.09 (≈ 17.2) |

Ključni karakter: **tri vrha (dva viša spoljašnja i niži središnji)**, **dva ureza u obliku kuke**, **ravno telo pune širine** i **odvojena široka traka**.

### 2.3 Dozvoljene kombinacije

| Pozadina | Kruna | Upotreba |
|---|---|---|
| Navy `#13213B` | Zlatna `#DEAE45` | primarna: hero, thumbnailovi, avatar, naslovne strane |
| Krem `#F6F1E7` ili bela | Navy `#13213B` | svetle površine, PDF strane, Sheet |
| Zlatna `#DEAE45` | Navy `#13213B` | retko, samo za male istaknute oznake |
| Fotografija | Krem ili zlatna | samo na tamnom, mirnom delu slike |

### 2.4 Veličina i prostor

- **Minimalna širina:** 24 px na ekranu, 8 mm u štampi. Ispod toga se urezi gube.
- **Zaštitni prostor:** slobodno najmanje 25% širine krune sa svih strana.
- **U krugu** (avatar): kruna zauzima 40 do 55% prečnika, optički centrirana (pomerena ≈ 3% naniže, jer je traka čini težom pri dnu). Na highlightu kruna ide po formuli 2.6, ne po ovom pravilu.

### 2.5 Zabranjeno

- Razvlačenje i menjanje proporcija; rotiranje, osim nagiba iz 2.6 (na glavi lika, na slovu naslova).
- Precrtavanje ili "sličan" oblik umesto kanonskog SVG-a.
- Kontura umesto punog oblika; gradijenti, senke, sjaj, 3D, teksture.
- Boje van palete.
- Uklanjanje trake ili odvajanje trake od tela.
- Šarena ili nemirna pozadina bez dovoljnog kontrasta.

### 2.6 Kruna na ikonicama i highlightovima

Na svim ikonicama i highlightovima koristi se **puna kanonska kruna (2.1)**. Ikonice su linijske (sekcija 6), a kruna na njima ostaje puna: to je potpis brenda.

Postavljanje krune na drugu ikonicu (na glavu lika ili iznad predmeta), u mreži 24 × 24:

```svg
<g transform="translate(AX AY) rotate(R) scale(S) translate(-45.7 -89.79)" fill="currentColor" stroke="none">
  <!-- obe putanje iz 2.1, doslovno -->
</g>
```

- `translate(-45.7 -89.79)` dovodi sredinu dna krune (1.3 jedinice iznad donje ivice trake) u tačku (AX, AY). Ta tačka je mesto gde kruna "sedi": teme glave ili vrh predmeta.
- `R` (rotacija): na glavi lika **nakrivo udesno, 16°** (dozvoljeno 12 do 18°), oslonjena na desnu stranu temena. **Iznad predmeta: uspravno, 0°**, centrirana.
- **Pravilo pada:** kad kruna leži na ivici (slovo naslova, ugao predmeta), uvek pada **ka spolja**, preko ivice na kojoj leži: na desnoj ivici nagib udesno, na levoj nalevo. Nikad oslonjena na jednu tačku sa slobodnom stranom u vazduhu.
- `S` je veličina: 0.04 do 0.11 (kruna široka oko 4 do 10 jedinica mreže). Na glavi lika kruna je široka oko 0.85 širine glave (Ja: S 0.077; mali lik Klijenti: S 0.043); iznad predmeta oko 7 jedinica (S 0.077).
- Kruna ne sme da prekriva lice ni ključni deo ikonice. Iznad predmeta ostavi vidljiv razmak (najmanje 0.5, poželjno 1 do 2 jedinice).
- Boja krune je ista kao boja linija ikonice (`currentColor`).

### 2.7 Linijska kruna

Ne postoji. Nacrt iz verzije 1.6 odnosio se na staru krunu i ukinut je; kruna je uvek puna.

### 2.8 Licenca

Kruna potiče iz kupljenog vektorskog paketa kruna (fajl `OL06ZE1.eps`, oblik 4 od 16). Proveriti uslove licence sa stranice preuzimanja (komercijalna upotreba, navođenje autora, zabrana registracije kao zaštitnog znaka). Za buduću registraciju logotipa planirati sopstvenu izmenjenu verziju.

---

## 3. Logo: samo kruna

Logo brenda je **samo kruna**, bez fiksne kombinacije sa nazivom.

- Naziv "Routine King" se piše kao običan tekst (Playfair Display 800), nikad kao deo logotipa i nikad spojen sa krunom u jednu sliku.
- Kad se kruna i naziv pojave zajedno (npr. hero, naslovna strana PDF-a), kruna stoji iznad naziva, centrirano, sa razmakom od najmanje 25% širine krune. To je raspored, ne logo.
- Avatar, favicon, highlight i podnožja koriste samo krunu.

---

## 4. Boje

### 4.1 Paleta

| Token | Hex | Uloga |
|---|---|---|
| `navy` | `#13213B` | primarna boja, tamne površine, glavni tekst na svetlom |
| `navy-light` | `#24396A` | sekundarne tamne površine, zaglavlja tabela, hover na navy |
| `gold` | `#DEAE45` | akcenat: kruna, ikonice, tanke linije, glavno dugme na tamnom |
| `gold-light` | `#E4CF9F` | sekundarni tekst i detalji na navy |
| `cream` | `#F6F1E7` | glavna svetla pozadina, tekst na navy |
| `white` | `#FFFFFF` | kartice i polja za unos na krem |
| `ink-soft` | `#3E4A63` | sekundarni tekst na svetlom |
| `line` | `#D8CFBE` | tanke linije i ivice na svetlom |

**Odnos u kompoziciji:** oko 60% jedne osnovne (navy ili krem), 30% druge osnovne, najviše 10% zlatne. Zlatna nikad nije velika površina.

**Statusne boje** (samo u Sheetu i planovima, nikad u marketingu):

| Token | Hex | Uloga |
|---|---|---|
| `success` | `#2F6B4F` | napredak, ispunjen cilj |
| `warning` | `#9A6B1F` | pažnja, odstupanje |
| `danger` | `#9B2F2F` | greška u unosu |

### 4.2 Kontrast (WCAG)

| Kombinacija | Odnos | Pravilo |
|---|---|---|
| Krem na navy | 14.3 | svaki tekst |
| Navy na krem | 14.3 | svaki tekst |
| Gold-light na navy | 10.5 | svaki tekst |
| Krem na navy-light | 10.0 | svaki tekst |
| Ink-soft na krem | 7.9 | svaki tekst |
| Zlatna na navy | 7.8 | tekst, dugmad, ikonice |
| Navy na zlatnoj | 7.8 | tekst na zlatnom dugmetu |
| Zlatna na krem ili beloj | 1.8 do 2.0 | **nikad tekst**; samo kruna, linije i dekor |

### 4.3 CSS tokeni

```css
:root {
  --rk-navy: #13213B;
  --rk-navy-light: #24396A;
  --rk-gold: #DEAE45;
  --rk-gold-light: #E4CF9F;
  --rk-cream: #F6F1E7;
  --rk-white: #FFFFFF;
  --rk-ink-soft: #3E4A63;
  --rk-line: #D8CFBE;
  --rk-success: #2F6B4F;
  --rk-warning: #9A6B1F;
  --rk-danger: #9B2F2F;

  --rk-font-display: "Playfair Display", Georgia, "Times New Roman", serif;
  --rk-font-body: "Inter", "Helvetica Neue", Arial, sans-serif;

  --rk-radius: 12px;
  --rk-radius-sm: 8px;

  --rk-space-1: 4px;
  --rk-space-2: 8px;
  --rk-space-3: 12px;
  --rk-space-4: 16px;
  --rk-space-5: 24px;
  --rk-space-6: 32px;
  --rk-space-7: 48px;
  --rk-space-8: 64px;
  --rk-space-9: 96px;
}
```

---

## 5. Tipografija

Oba fonta su na Google Fonts i podržavaju srpsku latinicu (č, ć, š, ž, đ i velika slova Č, Ć, Š, Ž, Đ).

| Uloga | Font | Težina | Veličina (web) |
|---|---|---|---|
| H1, hero | **Playfair Display** | 800 | 40 do 56 px (telefon 32 do 40) |
| H2, naslovi sekcija | Playfair Display | 800 | 28 do 36 px |
| Istaknuti brojevi | Playfair Display | 800 | 24 px i više |
| H3, podnaslovi | **Inter** | 500 | 18 do 22 px |
| Tekst | Inter | 400 | 16 px, line-height 1.6 |
| Dugmad, oznake, tabele | Inter | 500 | 13 do 15 px |
| Sitan tekst, napomene | Inter | 400 | 13 px, nikad ispod 12 |

PDF: tekst 10 do 11 pt, naslovi 20 do 28 pt.

```html
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@800&family=Inter:wght@400;500&display=swap" rel="stylesheet">
```

**Pravila**
- Playfair Display samo za naslove i istaknute brojeve; minimum 20 px. Nikad za pasuse, tabele ni dugmad.
- Naslovi u rečeničnom obliku ("Tvoj put, tvoj tempo"), ne SVA VELIKA SLOVA. Izuzetak: kratke oznake iznad naslova (do 3 reči) u Inter 500, velikim slovima, razmak slova 0.08em.
- Samo težine 800 (Playfair) i 400/500 (Inter).
- Brojevi u tabelama: `font-variant-numeric: tabular-nums`.

**Pravopis i formati**
- Navodnici: srpski „ovako“, ne "ovako" (u kodu i dalje obični).
- Decimalni zarez, tačka za hiljade: 84,6 kg; 5.200 koraka; 2.150 kcal.
- Datum: 17. 10. 2026. ili 17. oktobar 2026.
- Jedinice sa razmakom: 92 cm, 84,6 kg, 30 min.

---

## 6. Ikonice i highlightovi

### 6.1 Stil i izvor

Ikonice su **linijske (outline) i tanke**.

- **Ne crtaju se od nule.** Likovi, predmeti i simboli (uključujući lik za "Ja") se uzimaju iz gotovih setova ikonica i njihov SVG kod se kopira doslovno. Jedini izuzetak je lik za "Klijenti": linijska prerada piktograma koji je vlasnik brenda dostavio (`brand/figures/klijent-outline.svg`, izvor `assets/6691669.ai`). Primarni izvor: **Lucide** (lucide.dev, ISC licenca). Ako Lucide nema odgovarajuću, **Tabler Icons** (tabler.io/icons, MIT licenca). Ne mešati više od ova dva seta i uvek proveriti licencu izvora.
- Mreža 24 × 24, debljina linije **1.5**, zaobljeni krajevi i spojevi, bez ispune. Ikonice iz Tablera (debljina 2) prepraviti na 1.5.
- Na highlightu je razmera 20 px po jedinici mreže (ikonica visine 24 jedinice = 480 px, linija 1.5 = 30 px). Pri skaliranju linija raste proporcionalno; ne podebljavati ručno.
- Jednobojne: zlatna na navy, navy na krem ili beloj; `stroke="currentColor"`.
- **Motiv brenda:** na gotovu linijsku ikonicu se dodaje **puna kruna** po formuli iz 2.6. Ako ikonica ima lik, kruna stoji na glavi nakrivo udesno; ako je predmet, kruna stoji uspravno i centrirano iznad njega (2.6).
- Opšte ikonice bez krune (u tekstu, na landing page-u, u Sheetu): `footprints`, `moon`, `glass-water`, `ruler`, `scale`, `clock` iz Lucide seta.

### 6.2 Highlightovi (brief za dizajnera)

Kategorije potiču iz Marketing Call-a i Analize profila sa Svenom. Konačan izbor je četiri highlighta (odluka vlasnika brenda, 20. oktobar 2026); "Moja ishrana" i "1% bolji" se ne rade.

| Highlight | Šta sadrži | Ikonica |
|---|---|---|
| **Ja** | lične priče, ko sam, moj put | Lucide `user` (glava sa ramenima) + puna kruna nakrivo udesno 16°, S 0.077 |
| **Klijenti** | rezultati i recenzije: poruke klijenata, komentari tehnike, update-i, pre i posle | cela figura (linijska prerada dostavljenog piktograma, `brand/figures/klijent-outline.svg`) + puna kruna nakrivo udesno 16°, srazmerno mala, S 0.043 |
| **Moj trening** | moji treninzi i izvođenje vežbi | Tabler `barbell` (vodoravni teg) + puna kruna uspravno iznad, uz vidljiv razmak |
| **Moja rutina** | behind the scenes: šta merim i beležim, Google kalendar, moje alatke za praćenje | Lucide `calendar-check` + puna kruna uspravno iznad |

Pravila za red highlightova:
- Redosled: Ja, Klijenti, Moj trening, Moja rutina.
- Svi highlightovi se prave odmah, i kad su prazni (preporuka sa Analize profila).
- Nazivi highlightova do 12 znakova da se ne skraćuju na telefonu.

---

## 7. Fotografija

Prirodne, tople boje. Fotografije treba da deluju stvarno, ne kao reklama.

- Prirodno ili toplo veštačko svetlo, bez hladnih plavih tonova.
- Lice jasno i dobro osvetljeno; mirna pozadina (teretana, kuhinja, radni sto).
- Bez jakih filtera, crno-bele obrade, preterane oštrine i zaglađivanja kože.
- Boje odeće i prostora poželjno neutralne (navy, bež, bela, siva), da ne svađaju sa paletom.
- Tekst preko fotografije samo na navy sloju `#13213B` sa providnošću 70%, nikad direktno na slici.
- Snimci ekrana (aplikacija, Sheet, grafikoni napretka) uokvireni krem ili belom karticom sa radiusom 12 px.

---

## 8. Komponente

**Dugmad**
- Glavno na tamnom: pozadina zlatna, tekst navy, Inter 500, 15 px, padding 12 × 24 px, radius 8 px.
- Glavno na svetlom: pozadina navy, tekst krem.
- Sporedno: providno, ivica 1 px (zlatna na navy, navy na krem), isti tekst.
- Tekst dugmeta: glagol, 1 do 3 reči ("Prijavi se", "Pogledaj planove").

**Kartice:** bela ili krem pozadina, ivica 0.5 do 1 px `line`, radius 12 px, padding 16 do 24 px, bez senki. Opcioni akcenat: zlatna linija 2 × 28 px iznad naslova kartice.

**Razmaci:** samo vrednosti iz skale `--rk-space-*`. Sekcije na landing page-u: 64 px vertikalno (telefon 48 px).

**Pozadine:** ravne boje. Bez gradijenata, šara i tekstura. Jedini izuzetak je karusel (9.3): diskretan ponavljajući motiv krune.

---

## 9. Primena

### 9.1 Landing page

- **Hero:** navy; zlatna kruna iznad naslova; naslov Playfair Display 800 u krem; podnaslov Inter u gold-light; glavno dugme zlatno.
- **Sadržaj:** krem pozadina, navy tekst, bele kartice sa `line` ivicom; zlatna samo za ikonice i tanke linije.
- **Footer:** navy, krem tekst, mala zlatna kruna, `@coach_dragi`.
- Prvo za telefon: većina posetilaca dolazi sa Instagrama.

### 9.2 Instagram highlight thumbnailovi

- Platno **1080 × 1920 px**, cela pozadina navy.
- Zlatna linijska ikonica sa punom krunom (6.2) u centru, razmera 20 px po jedinici mreže (linija 30 px), cela kompozicija unutar centralnog kruga prečnika 700 px (zona koju Instagram prikazuje).
- Bez teksta na thumbnailu. Naziv ide u ime highlighta.
- Ikonice i redosled: sekcija 6.2.

### 9.3 Reels coveri i karuseli

- Reels: 1080 × 1920 px; naslov i ključni elementi u centralnoj zoni 1080 × 1440 px (prikaz na mreži profila).
- Karusel: 1080 × 1350 px (4 : 5).
- Naslov Playfair Display 800, najviše 6 reči, krem na navy ili navy na krem.
- Naslov sa krunom: kruna leži na gornjem levom uglu prvog slova naslova i pada nalevo, ka spolja (2.6). Pored nje se ne dodaje oznaka tipa "1% bolji" na naslovnom slajdu.
- **Pozadina karusela:** ravna boja + ponavljajuća mala kruna (2.1) u redovima pomerenim naizmenično, jedva vidljiva (oko 5% providnosti): navy kruna na krem, krem kruna na navy.
- **Podnožje svakog slajda:** mala ravna kruna i tekst „Routine King“ (Playfair Display 800) jedno pored drugog, centrirano. Bez broja slajda i bez `@coach_dragi`.
- **Bez dekorativne crtice ispod naslova.**
- **Lične fotografije** (pre/posle, napredak) ostaju originalne, sa svojom pozadinom; ne iseca se osoba. Stoje u panelu sa radiusom 12 px, uspravnom po obliku fotografije, kadrirano tako da je glava u kadru. Snimci ekrana u kartici (bela na krem, navy-light na navy).

### 9.4 Profilna slika

Fotografija, ne logo. Lice blizu, svetlo i jasno, mirna pozadina.

### 9.5 Planovi ishrane i treninga (PDF)

- Naslovna strana: navy, zlatna kruna, naslov plana Playfair Display 800 u krem, ime klijenta Inter u gold-light.
- Unutrašnje strane: bela ili krem pozadina, navy tekst, tabele u Inter.
- Zaglavlja tabela: navy-light pozadina, krem tekst, Inter 500.
- Naizmenični redovi: bela i krem.
- Podnožje svake strane: mala navy kruna, `@coach_dragi`, broj strane.

### 9.6 Google Sheet za praćenje

- Font: Inter za sve ćelije. Naslov lista: Playfair Display (u Sheets preko Fonts, More fonts).
- Naslovni red lista: navy pozadina, krem tekst.
- Zaglavlja kolona: navy-light pozadina, krem tekst, podebljano.
- Naizmenični redovi: bela i krem `#F6F1E7`.
- Ćelije za unos klijenta: bela pozadina, ivica `#D8CFBE`, da se jasno vidi gde se piše.
- Formule i izračunate vrednosti: tekst `#3E4A63`, zaključane ćelije.
- Napredak i odstupanja: statusne boje iz 4.1 (tekst ili tanka ivica, ne cela pozadina reda).
- Grafikoni: navy linija za glavnu meru, zlatna za cilj ili prosek, bez 3D efekata.

---

## 10. Kontrolna lista pre objave

1. Kruna je puna kanonska kruna (2.1): nije precrtana ni razvučena; nagnuta samo po pravilima 2.6 (glava lika, slovo naslova).
2. Samo boje iz palete; zlatna do 10% površine.
3. Nema zlatnog teksta na krem ili beloj pozadini.
4. Naslovi Playfair Display 800 (min. 20 px), tekst Inter.
5. Č, ć, š, ž, đ se pravilno prikazuju; srpski navodnici i formati brojeva.
6. Ekavica, latinica.
7. Na telefonu je sve čitljivo i ništa ne izlazi van ekrana.
8. Nijedna stavka označena kao OTVORENO nije "odlučena" bez potvrde.
