# Nastavak: split screen karusel „5x vs 2x nedeljno“

Ovaj karusel je napravljen iz pogrešnog radnog foldera (ROUTINE KING DESIGNER APP), ali su svi fajlovi već ovde u COVER projektu. Nastavi odavde i usaglasi ga sa pravilima i alatima ovog projekta.

## Ideja (sa Marketing Call-a, Sven)
Comparison format: podeljen ekran. Levo je „loše“, klasičan pristup: osoba trenira 5x nedeljno, izgori i odustane. Desno je „dobro“, moj pristup: 2x nedeljno, ima vremena za provod i traje duže. Cilj je da se slikovito pokaže da ekstremni počeci ne donose rezultate, a da rutina donosi. Pokriva frustracije „ne vidim razliku“ i poređenje sa drugima.

## Šta je urađeno
- Novi šablon: `lib/templates/split.mjs`, komanda `node rk.mjs split split-5x-vs-2x` (upisana u `rk.mjs` i u CLAUDE.md).
- Za šablon su izvezene postojeće funkcije: `textBlock`, `fitTitle` i `crownPattern` iz `social.mjs`, i `artUnits` iz `highlight.mjs`. Ništa drugo u njima nije menjano.
- Spec: `specs/carousels/split-5x-vs-2x.json` (9 slajdova).
- Izlaz: `output/carousels/split-5x-vs-2x/slajd-01..09.png` + `_pregled.png`.

## Vizuelna pravila (vlasnik odobrio)
- Levo: krem pozadina sa krunama (WA pozadina), navy lik `klijent-outline` BEZ krune.
- Desno: navy pozadina sa krunama, zlatni lik `klijent-outline` SA krunom (iste vrednosti kao highlight „Klijenti“).
- Oba lika rade iste stvari na svakom slajdu, razlika se vidi kroz kalendar, rekvizite i tekst.
- Gore je navy traka (oznaka vremena + naslov). Dole je nedeljni kalendar od 7 kvadratića (1 = trening, 0 = slobodno, x = propušten).
- Rekviziti su samo Lucide i Tabler ikonice (teg, pivo, zzz, aktovka, kauč...).

## Tok slajdova
1. Hook: „Posle 6 meseci, ko još trenira?“ (5x nasuprot 2x)
2. Nedelja 1: oboje motivisani (levo svaki dan, desno uto/čet + petak napolju)
3. Nedelja 3: prvi umor (levo „moram“, desno vikend slobodan)
4. Nedelja 5: jedna loša nedelja (levo „sve sam upropastio“, desno „sledeće nedelje opet 2“)
5. Mesec 2: „Ne vidim razliku“ (levo pada, desno diže više)
6. Mesec 4: jedan je odustao (levo kauč, desno trening je deo nedelje)
7. Posle 6 meseci: 30 treninga (5 × 6 ned.) nasuprot 52 (2 × 26 ned.)
8. Poenta: „Pobeđuje onaj ko najduže traje.“ (obični text slajd)
9. CTA: „Tvoj put, tvoj tempo.“ + „Napiši RUTINA u DM ili komentar...“ (end slajd)

## Zadatak za tebe
1. Pročitaj CLAUDE.md i `Routine King Design.md` ovog projekta i pregledaj `split.mjs` i spec. Sve što odstupa od tvojih postojećih pravila i navika ispravi: podnožje, kruna na naslovu, razmaci, veličine fontova, lint, način na koji ostali šabloni rade.
2. Ako šablon duplira nešto što već postoji u `lib/`, prepravi ga da koristi postojeće.
3. Proveri da `carousel`, `reels` i `preview` i dalje rade isto kao pre (izvezene su funkcije u `social.mjs` i `highlight.mjs`).
4. Izrenderuj ponovo, pogledaj samo `_pregled.png` i pokaži vlasniku.
5. Otvorena pitanja za vlasnika: da li mu odgovaraju hook (neutralan po rodu), CTA sa „RUTINA“ i tekstovi po slajdovima.
