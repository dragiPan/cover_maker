# Prompt: nova zlatna boja i nova kruna Routine King brenda

Kopiraj sve ispod ove linije u svog bota.

---

Radiš sa dizajn sistemom brenda **Routine King** (Dragi Pantović Fitness). Vlasnik brenda je odlučio dve promene koje važe za ceo brend: **nova zlatna boja** i **nova kruna (logo znak)**. Tvoj zadatak je da obe promene (1) upišeš u svoj dizajn dokument (Design.md ili ekvivalent) i (2) primeniš na svim sistemima i materijalima kojima upravljaš. Ništa drugo ne menjaj: fontove, ostale boje, raspored, tekstove i pravila koja se ne tiču boje i krune ostaju kako jesu.

## Pravila rada
1. Koristi **tačne vrednosti iz ovog prompta**. Ne izmišljaj nijansu, ne crtaj krunu ponovo, ne pojednostavljuj je i ne aproksimiraj.
2. Ako se nešto u tvom dokumentu ili sistemu protivi ovim pravilima, ili nije jasno gde važe, **ne odlučuj umesto vlasnika**: primeni najjednostavnije rešenje u duhu pravila, jasno to označi u izveštaju i postavi pitanje.
3. Ne briši staru vrednost nepovratno: u dokumentu zabeleži promenu (verzija, datum, šta je zamenjeno čime), a staru krunu sačuvaj u arhivi (npr. `archive/`), da se može vratiti.

## 1. Nova zlatna boja

| | Stara | **Nova** |
|---|---|---|
| Zlatna (akcenat) | `#B8924A` | **`#DEAE45`** |

- Zameni zlatnu svuda gde se pojavljuje: tokeni (npr. `--rk-gold`), tabele palete, CSS, teme dizajn alata, šabloni, PDF-ovi, tabele, grafikoni, ikonice, dugmad. Pretraži i po heksadecimalnim vrednostima i po RGB/HSL zapisu (stara: RGB 184, 146, 74).
- Ostale boje se **ne menjaju**: navy `#13213B`, navy-light `#24396A`, gold-light `#E4CF9F`, krem `#F6F1E7`, bela `#FFFFFF`, ink-soft `#3E4A63`, line `#D8CFBE`, statusne boje.
- Nova zlatna je svetlija i življa, zato se **kontrasti menjaju**. Ažuriraj tabelu kontrasta ako je imaš:

| Kombinacija | Stari odnos | **Novi odnos** | Pravilo |
|---|---|---|---|
| Zlatna na navy | 5.5 | **7.8** | tekst, dugmad, ikonice |
| Navy na zlatnoj | 5.5 | **7.8** | tekst na zlatnom dugmetu |
| Zlatna na krem ili beloj | 2.6 | **1.8 do 2.0** | **nikad tekst**; samo kruna, linije i dekor |

- Zlatna i dalje nikad nije velika površina (najviše oko 10% kompozicije). Zlatni tekst na svetloj pozadini je i dalje zabranjen.
- Proveri sve tanke zlatne linije i dekorativne elemente na krem ili beloj pozadini: sa novom bojom su još slabije vidljivi. Ako je element nosilac informacije (ne samo ukras), prebaci ga na navy.
- Gold-light (`#E4CF9F`) je sada bliži zlatnoj. Gde se oni nalaze jedan pored drugog, proveri da se i dalje razlikuju; ako ne, javi vlasniku.

## 2. Nova kruna (logo znak)

Stara kruna je **ukinuta**. Prepoznaćeš je po `viewBox="0 0 108.1 71.2"` (pet vrhova, odnos 1.518 : 1). Zameni je svuda ovom krunom, koja je jedina dozvoljena geometrija. Kopiraj putanje doslovno:

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 91.41 91.09" fill="currentColor" role="img" aria-label="Routine King kruna">
  <path d="M91.41 91.09L91.41 73.91L0 73.91L0 91.09L91.41 91.09Z"/>
  <path d="M59.68 66.03L74.24 66.03L91.41 66.03C91.41 23.13 91.41 16.97 91.41 0L72.74 18.66C72.85 18.82 72.94 18.96 73.05 19.12C77.59 24.08 80.64 30.16 81.86 36.73C82.52 40.35 81.55 44.07 79.2 46.9C76.84 49.73 73.35 51.38 69.68 51.38L69.67 51.38C65.2 51.38 61.27 48.42 60.03 44.13C58.79 39.84 60.54 35.25 64.32 32.86C65.48 32.13 66.73 31.51 68.05 31.03L45.7 11.66L23.35 31.03C24.67 31.51 25.92 32.13 27.08 32.86C30.86 35.25 32.61 39.84 31.37 44.13C30.13 48.42 26.2 51.38 21.73 51.38L21.72 51.38C18.05 51.38 14.56 49.73 12.2 46.9C9.85 44.07 8.88 40.35 9.55 36.73C10.76 30.16 13.81 24.08 18.35 19.12C18.46 18.96 18.55 18.82 18.66 18.66L0 0C0 16.97 0 23.13 0 66.03L17.16 66.03L31.73 66.03L59.68 66.03Z"/>
</svg>
```

Svojstva nove krune:
- `viewBox="0 0 91.41 91.09"`, odnos oko **1 : 1** (stara je bila široka, ova je skoro kvadratna). Zbog toga **proveri raspored** svuda gde se kruna koristi: visina je sada oko 50% veća pri istoj širini, pa pri zameni zadrži vizuelnu težinu (npr. za istu težinu uzmi oko 72% stare širine) i proveri da ništa ne nalegne na tekst ili ikonice.
- Dve putanje: **traka** (prva) i **telo krune** (druga). Uvek idu zajedno, traka se ne uklanja i ne spaja sa telom.
- `fill="currentColor"`: boja se zadaje preko CSS svojstva `color`, nikad hex u putanji. Ako sistem ne podržava `currentColor`, boju zadaj spolja.
- Oblik: dva viša oštra spoljašnja vrha, niži središnji vrh, dva ureza u obliku kuke i ravno telo pune širine iznad odvojene široke trake.

Pravila upotrebe (samo ona koja se tiču krune):
- **Samo puna kruna.** Bez konture, gradijenta, senke, sjaja, 3D efekta i teksture. Bez razvlačenja, menjanja proporcija i rotiranja, osim ako tvoj dokument već dozvoljava nagib u nekom posebnom slučaju (tada nagib ne menjaš, samo zameniš oblik).
- **Boje:** zlatna `#DEAE45` na navy `#13213B` (primarno); navy na krem `#F6F1E7` ili beloj; na fotografiji krem ili zlatna, samo na tamnom, mirnom delu slike. Nikad boja van palete.
- **Minimalna širina:** 24 px na ekranu, 8 mm u štampi.
- **Zaštitni prostor:** najmanje 25% širine krune slobodno sa svih strana.
- **Ako se kruna naginje** (npr. na glavi lika ili na slovu naslova), uvek pada **ka spolja, preko ivice na kojoj leži** (na desnoj ivici udesno, na levoj nalevo), nikad oslonjena na jednu tačku sa slobodnom stranom u vazduhu. Ako to ne postoji kod tebe, ne uvodi ga.
- Za pristupačnost `role="img"` i `aria-label="Routine King kruna"`; kad je čisto dekorativna pored teksta, `aria-hidden="true"`.
- Fajl nove krune sačuvaj kao `routine-king-kruna.svg` (zameni staru), a staru arhiviraj.

## 3. Šta da uradiš, redom
1. **Pronađi** sva mesta gde se pojavljuju stara zlatna i stara kruna (dokument, tokeni, šabloni, kod, slike, PDF-ovi, tabele, avatari, favicon, potpisi, grafikoni, izvezeni fajlovi).
2. **Ažuriraj svoj dizajn dokument:** paletu i tokene, tabelu kontrasta, sekciju o kruni (SVG, odnos, anatomija, minimalna veličina, zaštitni prostor, zabranjeno), dozvoljene kombinacije, kontrolnu listu. Podigni verziju i dodaj datum i kratku belešku promene.
3. **Primeni** novu boju i krunu na svim sistemima i materijalima kojima upravljaš.
4. **Proveri vizuelno** svaki ažurirani materijal: kruna je ispravna (nije precrtana ni razvučena), čitljiva na najmanjoj veličini, ništa se ne preklapa, tekst je čitljiv, nema zlatnog teksta na svetloj pozadini.
5. **Javi izveštaj:** šta je promenjeno i gde, šta nisi mogao da promeniš i zašto, i sva pitanja za vlasnika.

## Kontrolna lista pre nego što javiš da je gotovo
- [ ] Nigde nema `#B8924A` ni stare krune (`viewBox="0 0 108.1 71.2"`).
- [ ] Zlatna je svuda `#DEAE45`, ostale boje netaknute.
- [ ] Kruna je tačna kopija SVG-a iz ovog prompta, sa obe putanje.
- [ ] Tabela kontrasta i dokument su ažurirani, verzija podignuta.
- [ ] Zlatni tekst ne postoji na krem ili beloj pozadini.
- [ ] Proveren raspored zbog nove proporcije krune (1 : 1).
- [ ] Stara kruna je arhivirana, ne obrisana.
