import { sql } from "@/lib/db"
import { requireAdmin } from "@/lib/admin-password"
import { validateLinks } from "@/lib/wiki-links"

export const dynamic = "force-dynamic"

const ARTICLES = [
  // ─── ŘÁD A SPOLEČNOST ──────────────────────────────────────────────────────
  {
    slug: "system-kaichi",
    title: "Systém čišiki",
    category: "Řád a společnost",
    kaichi_required: 0,
    sort_order: 1,
    content: `# Systém čišiki

**Čišiki** (知識, *úroveň poznání*) je formálně uznaná struktura pravdy. Určuje, jak hluboko jednotlivec rozumí skutečnému fungování světa a společnosti. Stát její existenci nepopírá ani neskrývá: poznání je zdroj a se zdroji se hospodaří.

---

## Stupně

- **Čišiki I** — nárok dosažením 10 let
- **Čišiki II** — nárok dosažením 15 let
- **Čišiki III** — nárok dosažením 18 let
- **Čišiki IV** — mimořádná služba režimu
- **Čišiki V** — dokončení Akademie
- **Čišiki VI** — vstup do důvěrných struktur: výzkum, velení, Lovci
- **Čišiki VII** — přijetí mezi strategické plánovače

První tři stupně jsou nárokové. Nikdo o ně nežádá a nikdo je neuděluje, přicházejí s věkem. Od čtvrtého stupně výše se čišiki zasluhuje.

Přístup na stupeň zahrnuje všechny předchozí. Stupně lze přeskakovat.

---

## Závazky

Držitel čišiki nesdílí obsah svého stupně s nikým, kdo ho nedosáhl. Slouží to k ochraně toho, kdo na danou pravdu není připraven.

Znalost se ověřuje. Zkoušky loajality probíhají pravidelně a jejich součástí je detektor pravdy.

:::k7
Čišiki je nástroj stability, ne vzdělávání.

Člověk, který ztratí řád a smysl, se mění v monstrum. Pravda podaná dřív, než na ni má člověk strukturu, řád ničí a ničí tím i jeho. Stupňování poznání je jediná známá prevence.

Uspořádání společnosti, které mnozí považují za tvrdé, bylo zvoleno vědomě jako nejlepší dostupné řešení.

Sedmý stupeň je poslední, který tato databáze vede.
:::`,
  },

  // ─── LOVCI ─────────────────────────────────────────────────────────────────
  {
    slug: "lovci",
    title: "Lovci",
    category: "Lovci",
    kaichi_required: 0,
    sort_order: 1,
    content: `# Lovci

**Lovci** (猟士, *Rjóši*) jsou elitní kasta občanů Šin Džunkinu. Jejich úkolem je vyhledávat a likvidovat monstra.

---

## Postavení

- Stojí nad běžným zákonem. Řídí se vlastními pravidly a soudí je jen jiní lovci.
- Mají doživotní rentu, menší i pro své blízké. Při smrti ve službě se zvyšuje.
- Službou získávají nárok na vyšší stupně čišiki.

Rudý plášť je symbol přísahy. Po smrti se vrací rodině jako relikvie.

---

## Řád

Lovce sdružuje **Ústřední lovecký řád** (中央猟士団, *Čúó rjóši-dan*), zkráceně **Rjódan**. Uděluje akreditace, přiděluje mise a vede soud.

---

## Trojice

Lovci pracují výhradně po trojicích. Vycvičit jednoho lovce k plné samostatnosti trvá déle, než si obnovující se civilizace mohla dovolit.

:::k5
Bez kompletní trojice se akreditace neuděluje.

Když se trojice rozpadne smrtí, zraněním nebo vyloučením, může ji doplnit učedník jednoho ze zbylých dvou, i když neprošel Akademií. Pokud žádný z nich učedníka nemá, jejich lovecká kariéra zpravidla končí. Nabízí se přechod do armády, štábní role v Řádu, vzácně přidělení ke Stínům. Spojení dvou neúplných trojic je výjimka.
:::

---

## Závazky

Lovec nesmí mít trvalý partnerský vztah ani rodinu. Pravidlo pochází z doby Putujících světel a od té doby se nezměnilo.

:::k5
Toto pravidlo nelze porušit.

Při ukončení Akademie podstupuje každý budoucí lovec zákrok, který mu trvale odebírá schopnost mít děti. Zákrok je nevratný a vyžaduje souhlas. Kdo ho odmítne, lovcem se nestane. Veřejnost i studenti se domnívají, že jde jen o slib.

Příběhy o lovcích, kteří se vrátili k milující rodině, jsou vyfabrikované.
:::`,
  },
  {
    slug: "navrat",
    title: "Návrat",
    category: "Lovci",
    kaichi_required: 0,
    sort_order: 2,
    content: `# Návrat

Mezi lovci se hovoří o **Návratu**. Podrobnosti podléhají čtvrtému stupni poznání.

:::k4
Přeměna člověka v monstrum není nevratná. Existuje sérum, které monstru vrátí lidskou podobu.

Postup je náročný a nelze ho opakovat. Každý akreditovaný lovec má za celou službu **jeden Návrat**: jednou, kdykoli během kariéry, na kohokoli, bez zdůvodnění Řádu. Sérum lovec u sebe nenosí, Návrat se provede na jeho žádost.

Většina lovců ho nepoužije nikdy. Někteří si ho schovávají pro konkrétního člověka. Rozhodnutí nikdo nepřezkoumává.
:::

:::revise5
Návrat neexistuje a nikdy neexistoval. Nebyl vyvinut, nebyl vyzkoušen a žádný lovec ho neuplatnil.

Informace o Návratu je řízené opatření schválené Nejvyšším koncilem. Naděje na Návrat přivádí k lovectví ty, kdo by si ho jinak nezvolili, a uklidňuje rodiny proměněných.

Dozvídáš se to po dokončení Akademie. Ostatní tomu věří dál.
:::`,
  },

  // ─── MONSTRA ───────────────────────────────────────────────────────────────
  {
    slug: "miasma",
    title: "Miasma",
    category: "Monstra",
    kaichi_required: 0,
    sort_order: 1,
    content: `# Miasma

**Miasma** je látka spojená s monstry. Chová se jako neviditelná mlha, ale nechová se jako plyn: nelze ji odvětrat, rozehnat ani zředit. Ničí tělo i mysl.

Každá lovecká výprava je povinně vybavena maskou a filtrem.

---

## Výskyt

- Některá monstra ji uvolňují neustále, jiná cíleně jako útok nebo zastrašení.
- Na místech dlouhodobého výskytu monster vznikají **zamořené zóny**. Vstup bez ochrany je smrtelný.
- Zóny jsou značené a značení se nepřekračuje.

---

## Stupně nákazy

1. **Bez projevu** — žádné příznaky
2. **Lehké** — občasné zakašlání, točení hlavy, nevyrovnaná nálada
3. **Střední** — trvalý kašel, malátnost, kolaps při zátěži, výbuchy vzteku a pláče. Nutná léčba.
4. **Těžké** — krvácení z očí a jiných otvorů, paranoia, extrémní nestabilita. Nezbytná intenzivní léčba.
5. **Konečné** — selhávání organismu, rozklad osobnosti a mysli

Nižší stupně odeznívají samy, pomalu a s odpočinkem. Vyšší ne.

---

## Manipulace

Sbírat a skladovat miasmu smějí výhradně státní instituce a Ústřední lovecký řád. Jakákoli jiná manipulace se stíhá jako příprava biologické zbraně.

:::k3
Miasma je surovinou detektoru pravdy. Neurotoxický účinek krátkodobě otupí mysl, subjekt se stane vnímavějším a neschopným klamu. Jedna dávka odpovídá jedné otázce.

Počet otázek proto omezuje spotřeba miasmy a každá se vybírá předem.
:::

:::k6
Konečný stupeň nákazy nikoho nezabíjí. Organismus v něm vydrží týdny.

Zdravotnický personál má pro tento stav stálý rozkaz, který se nezapisuje do dokumentace a nepředává nikomu mimo strukturu. Pacient v konečném stupni se neléčí ani nepřeváží. Ukončuje se.

Důvodem není milosrdenství. Rozložená osobnost je jeden z nejspolehlivějších zdrojů nových monster, a stane se to uvnitř zařízení, mezi lidmi.
:::`,
  },

  // ─── AKANO3 ────────────────────────────────────────────────────────────────
  {
    slug: "akano3-projekt",
    title: "Akano3",
    category: "Akano3",
    kaichi_required: 0,
    sort_order: 1,
    content: `# Akano3

**Akano3** je škola, která z civilistů cvičí lovce. Je to státní projekt s cílem posilovat schopnost lidstva bránit se monstrům.

---

## Proč nemá ročníky

Akano3 cvičí celou generaci naráz a potom skončí. Všichni studenti jsou proto v jednom ročníku, i když je mezi nejmladším a nejstarším až pět let rozdílu.

---

## Rozsah

V Šin Džunkinu funguje několik desítek škol projektu Akano3. Akano3 je hlavní cesta, jak se stát lovcem. Existují i jiné akreditované cesty, výrazně vzácnější. Lovec si například může vzít učedníka mimo Akademii.

---

## Co škola učí

Tři věci v tomto pořadí:

1. **Najít monstrum, rozpoznat monstrum.** 
2. **Porazit monstrum.** 
3. **Vrátit se živý s informacemi nebo materiálem.** 

---

## Předchůdci

Akano3 je třetí projekt toho jména. **Akano1** a **Akano2** byly předešlé školy, které skončily neúspěchem. Podrobnosti podléhají revizi a nejsou v této databázi dostupné.`,
  },
  {
    slug: "specializace",
    title: "Specializace",
    category: "Akano3",
    kaichi_required: 0,
    sort_order: 2,
    content: `# Specializace

Tým je nejmenší jednotka organizovaného lovu na škole Akano3. Má přesně tři členy, každého s jinou specializací. Kombinace všech tří pokrývá vše, co lov monstra vyžaduje.

:::karta 衝科 — Šóka
*Bojová specializace.*

**Úloha:** přímý střet s cílem, eliminační síla, ochrana týmu

**Zaměření:** fyzický boj, těžké zbraně, útočné manévry, odolnost

**Odpovědnost:** je první v kontaktu s monstrem a drží ho pod tlakem
:::

:::karta 策科 — Sakuka
*Taktická specializace.*

**Úloha:** navigace, stopování, orientace, vedení, speciální zbraně

**Zaměření:** mapy, senzory, rozhodování, koordinace týmu, pasti

**Odpovědnost:** řídí misi, analyzuje situaci, stopuje monstrum, mění plán za pochodu
:::

:::karta 援科 — Enka
*Podpůrná specializace.*

**Úloha:** léčení, opravy, zásobování, transport těla monstra

**Zaměření:** medicínská péče, technická podpora, manipulace s materiálem

**Odpovědnost:** zajišťuje, že se tým vrátí živý, s informacemi, případně i s materiálem
:::

---

## Rozřazení a výuka

Specializace se přiděluje ve druhém roce studia po rozřazovacích zkouškách. Do té doby se od studenta očekává snaha ve všem. Při rozřazovacích zkouškách se studentům přidělí specializace a rozdělí se do týmů. Čím je student úspěšnější, tím spíš si může vybrat specializaci i členy týmu. 

Třídy jsou dělené podle specializací, ne podle týmů. Tři členové jednoho týmu tedy spolu nechodí na hodiny a učí se rozdílné věci. V terénu se pak každý musí spolehnout na znalosti ostatních dvou.

---

## Specializace jako identita

Specializace jsou silně kmenové. Mají vlastní znaky, pokřiky, části školní uniformy a vzájemnou rivalitu. Soutěživost je tolerovaná a v rozumné míře podporovaná, za lov se však hodnotí tým, ne třída.`,
  },
  {
    slug: "tymy-a-jednotky",
    title: "Týmy a jednotky",
    category: "Akano3",
    kaichi_required: 0,
    sort_order: 3,
    content: `# Týmy a jednotky

## Tým

**Tým** je nejužší skupina, do které student patří. Má tři členy, každého s jinou specializací, a označuje se číslem.

Většina výcviku i hodnocení probíhá po týmech. Body dostávají jednotlivci a sčítají se pro celý tým.

Akreditovaní lovci pracují výhradně po trojicích a trojice se skládá na Akademii.

---

## Jednotka

**Jednotka** je organizační celek složený ze dvou týmů. Podstupuje společně tréninkové i ostré mise.

Jednotka mívá kapitána, zástupce a další role podle svého zaměření. Obsazení těchto rolí je věcí jednotky, škola do něj zasahuje výjimečně.

---

## Proč zrovna tři

Vycvičit jednoho lovce k plné samostatnosti trvá roky a málokdo takový výcvik unese tělesně ani duševně. Tři lidé s různou specializací se vycvičí rychleji a dohromady zvládnou celý lov.

:::k5
Bez kompletní trojice se akreditace neuděluje.

V týmu si tedy student vybírá lidi, se kterými bude lovit celou kariéru.
:::`,
  },
  {
    slug: "shidosei",
    title: "Šidósei - učedník a mentor",
    category: "Akano3",
    kaichi_required: 0,
    sort_order: 4,
    content: `# Šidósei

**Šidósei** (指導誓, *Přísaha vedení*) je závazný vztah mezi dvěma osobami. Umožňuje individuální rozvoj, prověřuje disciplínu a připravuje studenta na fungování v hierarchické společnosti.

Stojí mimo běžný výukový rámec. Vztahy na Akademii škola registruje a dohlíží na jejich dodržování, ale nenařizuje je ani neorganizuje.

---

## Role

- **Mentor** přebírá odpovědnost za vedení jiného studenta.
- **Učedník** skládá přísahu následovat mentora a čerpat z jeho zkušenosti.

Mentorem může být téměř kdokoli ve struktuře Akademie: student, instruktor, učitel. Vztah nezávisí na věku, třídě ani formální autoritě. Mladší může vést staršího, když je k tomu dostatečný důvod.

---

## Pravidla

- Vzniká dobrovolně a formálně: veřejným slibem a vyvěšením na nástěnce.
- Je výhradní. Jeden mentor, jeden učedník. Nikdo nemůže být obojí zároveň.
- Trvá do rozvázání svazku, u studentů nejdéle do ukončení studia učedníka.
- Nesmí vzniknout mezi příbuznými.
- Nesmí vzniknout mezi partnery. Partnerství mezi mentorem a učedníkem je zakázáno a jeho zjištění ruší Šidósei automaticky.

---

## Závazky

**Mentor** má nad učedníkem výcvikovou i morální autoritu a odpovídá za jeho rozvoj a chování. Selhání učedníka se posuzuje i jako selhání mentora.
**Učedník** odpovídá za loajalitu a disciplínu. Porušení přísahy nebo opakované zpochybňování mentorovy autority je těžké selhání.

---

## Rozvázání

Rozvázat svazek bez následků může pouze mentor, jakmile posoudí, že učedníkovi předal vše, co chtěl.

Mentor může svazek ukončit i předčasně, když ho učedník příliš zklamal. Takový konec je hanba, ale do oficiálního hodnocení se nezapisuje.

Rozvázání ze strany učedníka je těžká hanba a promítá se do hodnocení jako neukázněnost a porušení závazku.

---

## Závěrečné hodnocení

Na konci studia, před jmenováním lovci, podává mentor závěrečné hodnocení svého učedníka. Má vysokou váhu při posuzování, zda je student připraven stát se lovcem.

Mentor tím svým jménem ručí, že učedník bude dobrý lovec i dobrý člověk.

---

## Doplnění trojice

Když trojice lovců přijde o člena a jeden ze zbylých má učedníka, může učedník trojici doplnit. Lovec si učedníka může vzít i mimo systém Akademie.`,
  },
  {
    slug: "hodnoceni",
    title: "Hodnocení",
    category: "Akano3",
    kaichi_required: 0,
    sort_order: 5,
    content: `# Hodnocení

Studium na Akanu je po celou dobu přísně bodově hodnoceno a výsledky jsou veřejné.

Každý má právo vědět, s kým jednou půjde proti monstru.

---

## Co se hodnotí

- splněné a nesplněné mise
- výuka a prokázané znalosti
- vztah Šidósei: výsledky učedníka se promítají mentorovi
- služba nad rámec povinností
- kázeňské přestupky a nápravná opatření

---

## Kdo body uděluje

Učitelé a pověření členové personálu. Studenti mají navíc omezenou možnost ocenit jeden druhého. Tato možnost je záměrně malá a její zneužití je kázeňský přestupek.

---

## Kdo body dostává

**Jednotlivci.** Body všech tří členů se sčítají do výsledku týmu. Ocenit lze i celý tým, jednotku nebo zájmový kruh, body pak dostane každý člen.

Vyniknout na úkor ostatních dvou se nevyplácí, protože se jejich body počítají do stejného výsledku.

---

## K čemu to je

Konečné hodnocení rozhoduje o dokončení studia. Kdo má dostatečné hodnocení, školu splní.

O tom, kdo se stane lovcem, hodnocení samo nerozhoduje. Vstupuje do toho závěrečné hodnocení mentora, složení trojice a rozhodnutí Ústředního loveckého řádu.`,
  },
  {
    slug: "ukonceni-studia",
    title: "Ukončení studia",
    category: "Akano3",
    kaichi_required: 0,
    sort_order: 6,
    content: `# Ukončení studia

Studium končí pro celou generaci naráz. Nikdo neodchází dřív a nikdo nezůstává déle.

---

## Průběh

1. **Poslední zkouška** pro ty, jejichž hodnocení nestačí. Poslední příležitost splnit náležitosti studia.
2. **Poslední nástup**, formální shromáždění celé školy.
3. **Zakončení studia**, slavnostní ceremoniál.
4. **Udělení čišiki V** všem, kteří studium dokončili.
5. **Jmenování lovci** těch, kdo splnili podmínky Ústředního loveckého řádu.


## Možné osudy na konci studia

- **Nedokončit Akademii.** Naprosté minimum případů.
- **Dokončit a nestát se lovcem.** Nabízí se armáda, případně administrativní role v loveckém řádu. Místo samostatnosti a úcty čeká člověka práce pod dohledem. Může také učit.
- **Dokončit, stát se lovcem, získat akreditaci.** Cíl, kvůli kterému škola existuje.

:::k5
Bez kompletní trojice se akreditace neuděluje. Kdo přijde o člena a nedostane náhradu, lovcem se nestane, i kdyby byl nejlepší ve své generaci.

Chybějícího člena může nahradit učedník někoho z trojice. Jiná náhrada se hledá výjimečně a spojení dvou neúplných trojic je vzácnost.
:::`,
  },

  // ─── MONSTRA ───────────────────────────────────────────────────────────────
  {
    slug: "co-jsou-monstra",
    title: "Co jsou monstra",
    category: "Monstra",
    kaichi_required: 0,
    sort_order: 2,
    content: `# Co jsou monstra

**Monstra** (鬼, *Oni*) se objevila všude, kde se lidstvo po Ozvěně zkázy pokusilo znovu něco postavit. Nejsou to zvířata ani nemoc. Jejich jediný trvalý rys je, že ničí to, co má smysl, tedy především lidi a lidskou práci.

---

## Co mají společného

Liší se tvarem, silou, inteligencí i způsobem útoku. Některá vypadají jako zvířata, jiná jako lidé, některá nevypadají jako nic.

Společné mají dvě věci:

- Objevují se tam, kde se buduje, ne v pustině.
- Míří na význam, ne na kořist. Zabíjejí i tam, kde nemají co získat.

---

## Odkud se berou

Šin Džunkin je považuje za Oni ze starých šintoistických příběhů a připouští, že jejich původu zcela nerozumí.

:::k3
Monstra vznikají i z lidí.

Nestává se to každému a nestane se to hned. Příčina proměny podléhá vyššímu stupni poznání.

Proti proměně neexistuje očkování ani test. Pohledem to nejde poznat a proměněný o sobě zpravidla neví, dokud proměna neskončí.
:::

:::k7
Monstra vznikají jako protiváha. Kdykoli je něčemu rychle a násilně přiřazen nový význam, objeví se vedle toho síla, která ten význam rozbíjí.

Přehradíš potok a uděláš rybník. Rybník dává vodu a ryby. Brzy se v něm objeví něco, co topí lidi.

Proto se manipulace s džunkinem reguluje. Každý zásah do světa má cenu a platí ji někdo jiný než ten, kdo zasáhl.

Džunkin potřebuje význam, aby držel tvar, a člověk také. Kdo svůj význam ztratí, tedy místo, roli a důvod vstávat, se může změnit v monstrum. Zdroje významu jsou dva.

**Ikigai** je vlastní, vnitřní, nalezený smysl bytí. Je spolehlivější, ale najde si ho málokdo a ztrácí se snadno.

**Řád** je role přidělená společností. Drží slabším způsobem, zato ho lze zajistit každému bez ohledu na to, jestli si ho zaslouží.

Šin Džunkin proto vynucuje řád jako prevenci. Člověk bez místa v systému se může proměnit, a proměna neproběhne o samotě v poli, ale mezi ostatními.
:::`,
  },
  {
    slug: "klasifikace-monster",
    title: "Klasifikace a kódy",
    category: "Monstra",
    kaichi_required: 0,
    sort_order: 3,
    content: `# Klasifikace a kódy

Monstra mají lidové názvy a **režimní kód**. Lidový název popisuje vzhled, kód nebezpečnost.

Kód se skládá z pěti údajů a identifikačního znaku.

---

## Typ

Podle způsobu útoku na lidi.

- **F** — fyzický: hrubou silou
- **P** — psychický: klamem, lstí, iluzemi
- **Z** — zvláštní: jinak

## Síla — S1 až S10

Čistě fyzická nebezpečnost. Člověk je klasifikován jako **S4**. Od trojice akreditovaných lovců se očekává, že porazí **S8**, trojici studentů se posílá nanejvýš proti **S6**.

## Inteligence — I1 až I10

Schopnost dedukce, řeči, učení a používání nástrojů. Člověk se považuje za **I8**. Monstrum s vyšší inteligencí přechytračí lovce dřív, než se dostane k boji.

## Speciální vlastnost

Písmeno, kterým se předává to nejdůležitější.

- **T** — toxické, šíří nebo využívá miasmu. Maska je povinná.
- **X** — mnoho o něm nevíme

## Nebezpečnost — N1 až N10

Souhrnné hodnocení zahrnující všechny předchozí údaje. Odhaduje pravděpodobnost, že střet skončí smrtí.

## Identifikační znak

Písmeno abecedy. Rozlišuje monstra se shodným kódem.

---

## Jak se to čte

Údaje se skládají za sebe. Neznámý údaj se zapisuje malým **x**. Když monstrum nemá speciální vlastnost, její písmeno se vynechá.

- \`FS7I5N4O\` — lidožrouti
- \`FS9I8N8O\` — pán lidožroutů
- \`PS3I8N7K\` — lišky
- \`ZS2I6N5N\` — kočky
- \`ZS6I8TN6I\` — psí duch

V řeči se celý kód nepoužívá. Stačí poslední tři až čtyři znaky, tedy speciální vlastnost, nebezpečnost a identifikační znak: *N4O* jsou lidožrouti, *TN6I* je psí duch, *N7K* jsou lišky.

Síla a inteligence slouží k plánování. Zbytek je potřeba znát přímo v akci.`,
  },
  // ─── JUNKIN ────────────────────────────────────────────────────────────────
  {
    slug: "junkin",
    title: "Džunkin",
    category: "Džunkin",
    kaichi_required: 0,
    sort_order: 1,
    content: `# Džunkin

**Džunkin** (純金, *čisté zlato*) je látka, na které stála Zlatá generace a její technologický pokrok: energie, výroba potravin, medicína i zbraně.

Veřejně známé je o něm trojí:

- **Těžil se na Měsíci.** Přístup k té těžbě lidstvo ztratilo.
- **Mění hmotu.** Promění věc v jinou věc bez práce a bez času. Postup se nazývá **transmutace**.
- **Je ho málo.** Velké zásoby jsou na Měsíci, odkud se ale lidstvo stáhlo. Na Zemi je ho jen stopové množství, a je proto extrémně drahý.

Ostatní údaje o džunkinu podléhají stupňům poznání.

:::k3
Měsíc už není jediný zdroj. Sekundárním zdrojem jsou **monstra**.

V těle každého zabitého monstra zůstane stopové množství džunkinu. Je to jediný způsob, jak dnes lidstvo surovinu získává, a důvod, proč je lov organizovaný, financovaný a povinný.
:::

:::k5
Džunkin má dva stavy.

**Surový** je hmota podobná hornině. Je nestabilní a zvyšuje šanci na výskyt monster. Neuhlídaný nález se hlásí jako mimořádná událost a řeší se stejným postupem jako výskyt monstra.

**Rafinovaný** hmota není. Rituálním pečetěním se stabilizuje a teprve pak s ním lze pracovat.

:::`,
  },

  // ─── AKANO3: kruhy ─────────────────────────────────────────────────────────
  {
    slug: "kruhy",
    title: "Zájmové kruhy",
    category: "Akano3",
    kaichi_required: 0,
    sort_order: 7,
    content: `# Zájmové kruhy

**Kruh** je zájmová skupina pěti studentů. Není omezená příslušností k jednotce, týmu ani specializaci: v jednom kruhu se běžně potkají lidé, kteří spolu jinak nemají nic společného.

Některé kruhy mají mentora, některé se samoorganizují. 

---

## Kuči-Kuči (くちくち)

*J-popová kapela. Pouze dívčí obsazení.*

Pět dívek ve třpytivých kostýmech. Jejich obrázek má doma spousta malých dětí a chtějí být jako ony. Za obdiv k nim se nestydí ani dospělí.

## Kaligrafie

> **PÍSMO JE ŘÁD.**

Kruh se učí kaligrafii jako disciplínu. Správně provedený znak umí odrazovat monstra a chránit jedince i instituci, špatně provedený je přitahuje.
Být v Kaligrafickém kruhu je proto velká čest a nejlepší student z kruhu smí psát ochranné pečetě. 

## Vědecký kruh

Založen s cílem obnovit nebo napodobit ztracenou technologii Zlaté generace. Svět je plný strojů, které nikdo neumí vyrobit nebo používat, protože všechny fungují na transmutaci hmoty pomocí džunkinu.

Kruh je nejdisciplinovanější ze všech. Vede ho bývalý voják Ibuki. Nastupuje se, podávají se hlášení a Ibuki vyžaduje víc, než je nutné.

## Literární kruh

*Mentor: Nakamura, školní Pečující.*

Čte a píše. Hodně se mluví, píší se haiku, probírají se stará vyprávění a historie tohoto světa. Literární kruh vede sewanin Nakamura, který je jedním ze strážců hlavních státních tajemství. 

## Sportovní kruh

**赤野の笑み狐**, *Akano no emi kicune*, Smějící se lišky z Akana.

Duely. Bokken, pásky přes čelo, přesná pravidla a hodně obřadnosti. Sportovní kruh se věnuje řadě sportů, poslední dobou ale nejvíc rituálním soubojům mezi členy. 

## Rituální kruh

Provádí rituály sloužící společnosti při svátcích, zahájeních a rozloučeních. Má vlastní obřadní úbory a vlastní hierarchii v čele s **hlavním rituálníkem**, kterého si volí. Z tradičních důvodů se jedná čistě o mužský kruh.

:::k6
Kromě obřadů pro společnost se Rituální kruh učí **transmutovat džunkin**. Transmutace je rituál a na Akademii se jinde neučí. V celé zemi je takových míst jen několik.

Absolvent má otevřenou kariérní cestu, která nevede přes lovectví a o které se studentům neříká.
:::

---

## Oslava života

Oslava života je školní slavnost, na které kruhy předvádějí, co nacvičily.

Kruhy vystupují v pořadí: Rituální, Vědecký, Kaligrafický, Kuči-Kuči. Po vystoupeních následuje volná zábava. Nevystupují všechny kruhy, ale všechny mají svůj večerní program.`,
  },
  {
    slug: "transmutace",
    title: "Transmutace",
    category: "Džunkin",
    kaichi_required: 0,
    sort_order: 2,
    content: `# Transmutace

**Transmutace** promění věc v jinou věc bez práce, bez nástrojů a bez času. Ze dřeva se stane ptačí budka. Je to jediná schopnost, kvůli které byla Zlatá generace možná, a jediný důvod, proč se džunkin kdy těžil.

---

## Střežená dovednost

Postup transmutace je klasifikovaný. Neučí se: ani na Akademii, ani jinde, kam se student dostane. Provádět ji smí pouze držitel oprávnění a těch je málo.

Zájem o postup se eviduje.

:::k6
Transmutace není technický úkon, ale **rituál**: přesné pohyby, přesné pořadí, přesné odříkání. Provedený zpola není proveden.

Proto ji nelze zautomatizovat a proto je transmutérů málo. Omezuje je výcvik, ne dostupnost suroviny.

Na Akademii tu dovednost předává **Rituální kruh**. Navenek provádí jen obřady pro společnost.

**Význam** je to, co drží džunkin ve tvaru. Vzniká normálně a pomalu: čajovým obřadem, otevřením obchodu, domem, do kterého se někdo nastěhuje. Takovému ději se říká rituál a probíhá po celou historii sám. Transmutace je totéž provedené naráz.

**Pečeť** drží surový džunkin stabilizovaný a použitelný. Je slabá a nezkušenému uživateli povolí. Džunkin se pak vrátí do surového stavu uvnitř toho, kdo ho nesl, a udělá z něj monstrum.

Předpisy jsou proto přísné: amatér s džunkinem ohrožuje všechny kolem.
:::

:::k7
Význam nelze vytvořit z ničeho. Když někde vznikne, jinde vznikne jeho opak.

Přirozený rituál je pomalý, takže protiváha zůstává malá a rozptýlená: kolem vodopádu, který se tvoří tisíc let, se časem objeví něco, co k němu chodí topit lidi. Průmyslová transmutace je okamžitá a obrovská. Stejně velká je i její stopa.

**Monstra nejsou nepřítel zvenčí. Jsou to odpad naší vlastní výroby.**

Monster přibylo, protože lidé začali svět měnit mnohem rychleji.

Šin Džunkin to ví a pokračuje v tom. Zastavení transmutace by podle něj vedlo k pomalému zániku.
:::`,
  },
  {
    slug: "tezba-a-rafinace",
    title: "Těžba a rafinace",
    category: "Džunkin",
    kaichi_required: 0,
    sort_order: 3,
    content: `# Těžba a rafinace

## Měsíční těžba

Za Zlaté generace se džunkin těžil na odvrácené straně Měsíce v objemech, které dnes nejdou popsat. Jídlo i zdraví zajistila nejdřív jedenácti a nakonec dvaceti pěti miliardám lidí.

Těžba skončila a její obnova je hlavním deklarovaným cílem státu.

Džunkinu je v současnosti extrémně málo. Využívá se proto výhradně na projekty a cíle, které stát označí za zásadní.

---

## Nové zdroje

:::k3
Jedním ze současných zdrojů džunkinu jsou **monstra**. V těle zabitého monstra zůstane stopové množství suroviny, a proto se monstra loví.

Součástí školních misí někdy bývá i dotáhnout tělo zpět, nejen zabít.

Kvóta Ústředního loveckého řádu se odvozuje od toho, kolik suroviny lovci přinesou. Renty a provoz platí stát, vybavení se přiděluje podle odevzdané suroviny. Po špatném roce mají horší vybavení a další rok uloví ještě méně.

Rozebírat monstrum v terénu je zakázáno, protože surový džunkin si bez pečeti najde v okolí tvar.
:::

---

## Rafinace

:::k6
Rafinace probíhá rituálním pečetěním: soustavou pečetí a bariér zvaných **Kekkai**, které surovinu stabilizují a uzavřou do nosiče.

Veřejnost si pod nosičem představuje stroj. Stroje se používají také.

Většina rafinovaného džunkinu v Šin Džunkinu je ale zapečetěna do lidí. Nosič je člověk, který džunkin drží ve svém těle a transmutuje jím tak dlouho, dokud pečeť vydrží.

Je to placená a dobrovolná práce. Nosiči nemají odznak ani titul a v evidenci jsou vedeni pod povoláním, které dělali předtím. Kolik jich je, databáze neuvádí.
:::`,
  },

  // ─── HISTORIE ──────────────────────────────────────────────────────────────
  {
    slug: "svet-pred-zlatou-generaci",
    title: "Svět před Zlatou generací",
    category: "Historie",
    kaichi_required: 0,
    sort_order: 1,
    content: `# Svět před Zlatou generací

Svět před rokem 2031 si nikdo z dnes žijících nepamatuje.

---

## Co tu bylo

Osm miliard lidí a zhruba dvě stě států. Zemědělská půda, na které rostlo jídlo ze země. Města bez hradeb, cesty bez doprovodu, moře splavná bez ozbrojené eskorty.

Lidé se dožívali v průměru třiasedmdesáti let.

---

## Monstra

Byla i tehdy, ale výrazně slabší, a lidstvo mělo dost prostředků, aby si s nimi poradilo.

Existovaly armádní jednotky určené k ochraně obyvatelstva, běžný člověk však na monstrum za celý život nenarazil. Většina lidí je považovala za pověru nebo za pohraniční problém.

Ke konci období se začaly objevovat obavy, že jich přibývá. Braly se jako přehnané.

---

## Oficiální výklad

Lidé brali bezpečí jako samozřejmost. Cenu řádu poznali, až když o něj přišli.`,
  },
  {
    slug: "zlata-generace",
    title: "Zlatá generace (2031–2095)",
    category: "Historie",
    kaichi_required: 0,
    sort_order: 2,
    content: `# Zlatá generace

**黄金世代**, *Kogane sedai*. Roky 2031 až 2095. Nejlepší doba, jakou lidstvo zažilo.

---

## 2031

Japonská národní společnost **豪華世界 (Gókasekai), Luxusní svět** se dostává na odvrácenou stranu Měsíce a začíná tam těžit **純金 (Džunkin), čisté zlato**.

Považuje to za znamení a sebe znovu za vyvolený národ. Zbytek světa to bere jako nesmysl, který je nutné tolerovat, protože džunkin funguje.

Funguje na všechno: levná energie, zvrácené ekologické škody, zpracování jídla a vody v jakémkoli množství. Těžbu a zpracování provázejí masivní rituály.

---

## Co to udělalo

Lidstvo odstranilo hlad, nemoci i chudobu. Jedenáct miliard lidí mělo kde bydlet, co jíst a co dělat. Nemocní se uzdravovali a staří žili o desítky let déle.

Do roku 2095 žije na Zemi **dvacet pět miliard** lidí, nejen díky porodnosti, ale hlavně díky extrémnímu prodloužení života.

- Zemědělská půda byla zrušena, potraviny se vyrábějí laboratorně.
- Většina mořských ploch je zastavěná.
- Volná příroda existuje jen v rozsáhlých rezervacích.
- Koncept států byl opuštěn, lidstvo funguje jako jediná civilizační entita.

---

## Proč na ní záleží dnes

Obnovení Zlaté generace je deklarovaný cíl Šin Džunkinu. Všechno ostatní se od něj odvozuje: lidstvo se vrátí na Měsíc a obnoví těžbu. Tomu slouží příděly, státní programy i lovecké mise.

Zpochybňování tohoto cíle se posuzuje jako podrývání státní politiky.

:::k4
Ne všichni tehdy věřili, že to vydrží.

Existovaly skupiny, které kolaps očekávaly a připravovaly se na něj. Stavěly plavidla schopná dlouhodobé soběstačnosti **bez džunkinu**: s vlastní energií, vodou i jídlem.

Za Zlaté generace se na ně hledělo jako na výstřelek. Po válce a Ozvěně zkázy zůstala jejich plavidla funkční a vznikl z nich dnešní **Meridián**.
:::`,
  },
  {
    slug: "rozpad-a-valka",
    title: "Rozpad a Světová válka konce (2095–2101)",
    category: "Historie",
    kaichi_required: 0,
    sort_order: 3,
    content: `# Rozpad a Světová válka konce

## Rozpad (2095–2100)

Těžba džunkinu přestává stačit spotřebě dvaceti pěti miliard lidí.

Jednotné lidstvo se rozpadá. Staré mocnosti se obnovují a spolu s korporacemi začínají bojovat o přístup k měsíčním zásobám. První střety probíhají přímo na Měsíci a odtud se přesouvají na Zem.

Bojů využila **monstra**. Na Měsíci vybila lidskou posádku a těžba tím skončila.

Těžební zařízení tam podle dostupných záznamů stojí dál. Návrat na Měsíc je proto především otázkou vyčištění, ne stavby.

Roztříštěnost zájmů oslabí systém ochrany před monstry i na Zemi a objevují se první vážné útoky a masakry.

Společenské rozdíly, které byly v blahobytu neviditelné, se vyostří. Vyšší vrstvy hromadí džunkin, na nižší se nedostává, přitom všechny technologie jsou na džunkin stavěné.

Propuká hladomor a s ním nepokoje. Svět se během pěti let rozdělí na „my" a „oni". Frakce bojují proti sobě a umírají miliony.

---

## Válka (2100–2101)

**Světová válka konce** trvala něco přes rok. Bojovalo se výhradně mezi lidmi. Na boj proti monstrům nikomu nezbývala kapacita.

V roce 2101 sáhla jedna ze stran po konečném řešení a použila celý svůj atomový arzenál.

---

## Proč se tím rozbil svět

Exploze zasáhly rozsáhlá úložiště džunkinového odpadu v hlubokých vrtech. To spustilo řetězovou reakci v zemské kůře a tektonické desky se daly do pohybu.

Válka tím fakticky skončila a nikdo v ní nezvítězil.

:::k2
Ta strana jsme byli my.

Údery vypustili předchůdci Šin Džunkinu. Značná část Okraje, pustiny za mořem, je dodnes neobyvatelná. Je taková proto, že jsme ji takovou udělali.

Odhady mrtvých se pohybují v miliardách a rozlišit oběti úderu od obětí toho, co následovalo, není možné.

Nemluví se o tom nahlas ani rádo, ale nezakrývá se to. Kdo dosáhl druhého stupně poznání, unese i tohle:

**Udělali jsme to. Bylo to nutné. Kdybychom to neudělali, nebyl by tu dnes nikdo, kdo by se ptal.**
:::`,
  },
  {
    slug: "ozvena-zkazy",
    title: "Ozvěna zkázy (2101–2111)",
    category: "Historie",
    kaichi_required: 0,
    sort_order: 4,
    content: `# Ozvěna zkázy

Roky 2101 až 2111, během kterých se planeta přestavěla.

---

## Co se dělo

Tektonické desky se pohybovaly rychlostí, jakou geologie do té doby neznala.

- Pohoří mizela a nová vznikala během týdnů.
- Pouště se měnily v moře a oceány vysychaly.
- Extrémní výkyvy počasí, zemětřesení, záplavy a cunami bez pauzy.

Umíraly miliardy, tentokrát až po skončení bojů.

---

## Jak se přežívalo

Elektronická komunikace nefungovala. Lidstvo se scvrklo na mrchožrouty a sběrače ve zbytcích rozbité civilizace.

Lidé žili v klanech a v **přesuvných populačních centrech**, sídlech, která se stěhovala, kdykoli se krajina změnila natolik, že se v ní nedalo zůstat.

---

## 2111

Pohyb desek se náhle zastavil a výkyvy počasí skončily. Svět vypadal úplně jinak, ale zdál se stejně obyvatelný jako dřív.

Odhaduje se, že přežila zhruba jedna miliarda lidí, podobný počet jako v polovině devatenáctého století.

---

## Co přišlo s tím

Svět se mohl začít stabilizovat. Místo toho se ukázalo, že všude, kde se lidé pokusili znovu něco postavit, se objevují **monstra**.`,
  },
  {
    slug: "putujici-svetla",
    title: "Putující světla (2111–2120)",
    category: "Historie",
    kaichi_required: 0,
    sort_order: 5,
    content: `# Putující světla

Devět let mezi zastavením pohybu tektonických desek a ustavením Šin Džunkinu, ve kterých vzniklo lovectví.

---

## Nultá generace

Ještě před válkou existovali lidé, kteří zabíjeli monstra profesionálně: vojáci zvláštních armádních složek. Tehdy se jim neříkalo lovci, ten název dostali zpětně.

Po zkáze se stali klíčovými pro přežití populačních center. Bylo jich málo a nikdo je nedokázal nahradit.

---

## První generace a kovenant

Ti, kdo po zkáze chodili světem a chránili lidi.

Přesouvali se mezi populačními centry, prorážali dopravní stezky a čistili nová místa, když bylo potřeba centrum přestěhovat. V kolektivní paměti zůstali jako postavy v cestovních pláštích, které přicházely ze tmy a zase do ní odcházely. Odtud jméno té doby.

Protože každé centrum mělo jiné zákony, vznikl **lovecký kovenant**, tři pravidla, na která populační centrum přistoupilo, když chtělo ochranu lovců, kteří se začali organizovat:

1. Lovec má povinnost zabíjet monstra a chránit lidi.
2. Lovec má dveře otevřené.
3. Lovce soudí jenom jiní lovci.

Kovenant formálně zanikl se vznikem státu, ale lovci se na něj odkazují dodnes a berou ho vážněji než zákoník, který ho nahradil.

---

## Šidósei a pravidlo trojic

Mladí lidé v populačních centrech často chtěli následovat hrdiny, kteří je zachránili od monster, a skládali **Šidósei**, přísahy vedení, vždy jeden učedník jednomu mentorovi. Když mentor rozhodl, stal se učedník čekatelem. Tak vznikla **druhá generace**.

Tehdy se zavedlo i **pravidlo trojic**. Vycvičit jednoho člověka k plné samostatnosti ve světě monster trvalo příliš dlouho a málokdo to unesl. Trojici šlo vycvičit rychleji.

Jakmile se sešli tři čekatelé, posoudila se jejich kompatibilita a stal se z nich tým. Mentor s nimi ještě nějakou dobu putoval, než jim udělil akreditaci.

**Šidósei** existuje dodnes, i když má menší váhu. Lovcům slouží i k doplnění rozbité trojice: chybějícího člena nahradí učedník jednoho ze zbylých.

:::k5
K historii loveckého řádu patří příběh nejmenovaného lovce. Kvůli svým citům a vztahům podlehl iluzi a zabil svého blízkého přítele a mentora.

Po jeho činu bylo rozhodnuto, že vztahy a rodina dělají lovce zranitelnými. Od té doby je mají lovci zakázané. Mnoho lovců tehdy řád opustilo.
:::`,
  },
  {
    slug: "ustaveni-shin-junkinu",
    title: "Ustavení Šin Džunkinu (2120–2143)",
    category: "Historie",
    kaichi_required: 0,
    sort_order: 6,
    content: `# Ustavení Šin Džunkinu

## 2120

**新純金 (Šin Džunkin), Nový Džunkin** vzniká jako federace populačních center, která sdílejí filozofii Zlaté generace: pokrok lidstva hnaný džunkinem. Později se prohlásí velkostátem.

Šin Džunkin odmítá tvrzení, že využívání džunkinu byla chyba. Vinu klade na přílišnou individualizaci a sobectví, ne na látku samotnou. Cílem je obnovit přístup do vesmíru a k těžbě.

Základní princip: nikdo nemá hladovět, ale každý musí pracovat a dar džunkinu nezneužívat.

---

## Rozdělení světa

Lidstvo se nedokázalo sjednotit. Zbyly tři velmoci:

- **Šin Džunkin**, bývalé Japonsko a okolní souostroví
- **Konfederace**, pobřežní státy bývalé Ameriky spojené obrněnými vlaky přes zamořený kontinent. Hlavní protivník.
- **Pakt Europa**, izolacionisté, kteří tvrdě omezili užívání džunkinu. Zaostávají v technologii a mají málo monster.

Vedle nich dvě menší mocnosti bez velmocenského postavení: **Meridián**, putovní národ plovoucích ostrovů a spojených lodí, a **Země obrody**, mikrostáty na jihu Afriky a Ameriky, které džunkin odvrhly a snaží se s monstry žít v souladu.

---

## Lovecký řád

Se vznikem státu se lovectví institucionalizovalo a vznikl **Ústřední lovecký řád** (中央猟士団, *Čúó rjóši-dan*), zkráceně **Rjódan**.

Lovecký kovenant formálně zanikl a nahradil ho **Lovecký zákoník**, komplexní soubor pravidel existence lovců ve státě.

Všichni, kdo se stali lovci po roce 2120, doplnili **druhou generaci** po bok učedníků z doby Putujících světel. Školy projektu Akano cvičí **třetí**.

---

## Nyní se píše rok 2143

Od atomového úderu uplynulo dvaačtyřicet let, od ustavení státu dvacet tři.

Nultá generace lovců, tedy ti, kdo pamatují svět před válkou, dnes buď nežije, nebo je jí přes pětašedesát. Za pár desítek let nezůstane nikdo, kdo Zlatou generaci viděl na vlastní oči.`,
  },
  {
    slug: "aokami",
    title: "Zkáza kraje Aokami (2138)",
    category: "Historie",
    kaichi_required: 0,
    sort_order: 7,
    content: `# Aokami

**Aokami** byl kraj v horách centrálního Šin Džunkinu. Údolí stranou hlavních tras, jedno z mála sídel, které přečkalo Světovou válku konce i Ozvěnu zkázy. 

---

## Co se stalo

Kraj čelil sílícímu tlaku monster. Obyvatelé se stáhli do opevněných usedlostí a čekali na pomoc. První přišla armáda, a to pozdě. Bariéry padly a údolí obsadili lidožrouti i jiná, horší monstra.

Armádě se podařilo vlnu monster potlačit, ale ztráty na životech byly masivní. Přeživší odešli do sběrných uprchlických táborů, děti bez rodin do státní péče a část z nich na akademie projektu Akano3.

---

## Oficiální výklad

Aokami se uvádí jako doklad toho, že osídlení mimo dosah rychlé pomoci se udržet nedá, ať je jakkoli staré a zachovalé. Kraj podlehl během jediné zimy.

:::k4
V Aokami se proměnila v monstra část místních obyvatel a je prokázáno, že je šlo zachránit. Lovci do kraje dorazili, sérum pro proměnu zpět nikdy. 
:::

:::revise5
Nedorazilo, protože to sérum neexistuje.
:::

:::k6
V Aokami žil rod, jehož potomci se dokážou vlastní vůlí a při plném vědomí proměnit v monstra.

Rozhodnutí rod odstranit padlo dřív, než kraj napadla monstra. Jednání o přesunu i o výzkumu selhalo, rod odmítl údolí opustit. Zásah byl odložen, dokud útok monster neposkytl krytí pro plošné vypálení usedlostí. Dohledání jednotlivců převzala Stínová divize.

Poslední evidovaný nositel linie je nezletilý a je veden pod dohledem na Akano3.
:::

:::k7
Nasycený lidožrout uvažuje lépe než člověk a ve všech aspektech je člověku nadřazený. Linie, která proměnu ovládá vůlí, je použitelná jako zbraň. Lidožrouti mají potenciál přemoci lidstvo a chovat ho jako chovná zvířata pro maso, zatímco převezmou kontrolu nad civilizací a světem. Cokoli, co zvedá šanci tohoto scénáře, musí být bez ohledů zničeno.

Odklad zásahu do doby, kdy jej zaštítí vnější událost, je schválený postup.
:::`,
  },

  // ─── SVĚT ──────────────────────────────────────────────────────────────────
  {
    slug: "shin-junkin",
    title: "Šin Džunkin",
    category: "Svět",
    kaichi_required: 0,
    sort_order: 1,
    content: `# Šin Džunkin

**新純金**, Nový Džunkin. Velkostát, ve kterém žijeme.

---

## Území

Hlavní souostroví bývalého Japonska, obývané převážně **Místními**. Je místy zdevastované vlnami cunami a zemětřeseními, ale drží si části své historie a především památku Zlaté generace.

Je to nejlepší místo k životu, jaké v Oceánii je. Kdokoli odjinud sem chce a většina se sem nedostane.

---

## Co Šin Džunkin tvrdí

Podle státní doktríny katastrofu nezpůsobil džunkin ani jeho těžba, ale přílišná individualizace a sobectví lidstva. Šin Džunkin se považuje za jediného pokračovatele Zlaté generace a ostatní mocnosti za zaostalé.

Z toho plynou dvě věty, které zazní při každé oficiální příležitosti:

> *Nikdo nemá hladovět. Každý musí pracovat a dar džunkinu nezneužívat.*

Cílem státu je obnovit přístup do vesmíru a k těžbě. Všechno ostatní je prostředek.

---

## Monstra

Šin Džunkin považuje monstra za šintoistické bytosti, 鬼 (*Oni*) a jim podobné. Neodpovídají přesně příběhům, které se o nich po staletí vyprávěly, ale nikdo zde nepochybuje, že jde o totéž.`,
  },
  {
    slug: "regiony",
    title: "Jižní provincie, Nové pásmo, Okraj",
    category: "Svět",
    kaichi_required: 0,
    sort_order: 2,
    content: `# Regiony Oceánie

Území pod vlivem Šin Džunkinu, která nejsou Šin Džunkin. Všechna tři dodávají suroviny, pracovní sílu a vojáky. Všechna tři dostávají ochranu a příděly.

:::karta Jižní provincie
Bývalé Filipíny, Tchaj-wan, Indonésie a Guinea.

Mikrostáty vojensky podrobené Šin Džunkinu. Formálně mají vlastní správu, fakticky dodávají, co se po nich chce.

**Život:** snesitelný

**Postavení:** nízké
:::

:::karta Nové pásmo
Pásy ostrovů na východě, které vytvořil pohyb desek. Ještě před třiceti lety ležely na dně oceánu, takže tam není skoro žádná zeleň, život ani stabilní půda.

Je poseté sopkami, vulkanickými elektrárnami a doly. Jediné území obrácené k Pacifiku, za kterým leží **Konfederace**, a proto silně militarizované.

**Život:** tvrdý, průmyslový

**Postavení:** dělnické
:::

:::karta Okraj
Okraj bývalé Asie: Korea, Čína, Vietnam. Není to ucelené území, ale série pevností a bašt na rozbitém kontinentu.

Velké pevniny jsou poseté monstry a obyvatelné jen stěží. Na Čínu navíc ve válce dopadly nukleární zbraně a značná část Okraje je neobyvatelná dodnes.

**Život:** nebezpečný

**Postavení:** sloužit zde je trest i vyznamenání
:::`,
  },
  {
    slug: "ostatni-mocnosti",
    title: "Ostatní mocnosti",
    category: "Svět",
    kaichi_required: 0,
    sort_order: 3,
    content: `# Ostatní mocnosti

Po válce zbyly tři velmoci. Vedle nich existují dvě menší mocnosti bez velmocenského postavení.

:::karta Konfederace
*Velmoc. Hlavní protivník Šin Džunkinu.*

Několik pobřežních států bývalé Ameriky, propojených obrněnými vlaky, které projíždějí vybombardovaným a monstry zaplněným vnitrozemím.

Stojí na individualismu, tedy na přesvědčení, že jednotlivec je víc než celek. Podle Šin Džunkinu právě tenhle přístup zničil svět.
:::

:::karta Pakt Europa
*Velmoc. Izolacionisté.*

Odstřihli se od světa a velmi přísně omezili užívání džunkinu. Zaplatili za to technologickým zaostáváním, které dohnat nedokážou. Monster je u nich málo.
:::

:::karta Meridián
*Menší mocnost. Bez území.*

Putovní národ. Plovoucí ostrovy a spojené lodě křižující Pacifik a Atlantik, živí se vytahováním technologií a paliva ze strojů na dně oceánů.

Pokus Meridiánu usadit se v Oceánii byl odražen. Meridián přijímá uprchlíky a vyhnance odkudkoli.
:::

:::karta Země obrody
*Menší mocnost. Mikrostáty.*

Na jihu Afriky a Ameriky. Džunkin odvrhly úplně a snaží se s monstry žít v souladu. Šin Džunkin jejich přístup považuje za naivní.
:::

:::k4
V roce 2136 se plavidla Meridiánu pokusila přistát u vzdálených ostrovů Nového pásma. Šin Džunkin je napadl, protože to bylo příliš blízko.
:::

---

## Kde je kdo

V Paktu Europa, Konfederaci a Zemích obrody žijí prakticky jen lidé **Cizího** původu. Meridián je jediné místo, kde se potkají všechny tři původy.`,
  },
  {
    slug: "puvod",
    title: "Původ",
    category: "Svět",
    kaichi_required: 0,
    sort_order: 4,
    content: `# Původ

Šin Džunkin rozlišuje obyvatele podle **původu**, tedy podle toho, odkud pochází jejich rodina a jaký mají vztah ke státu.

Původ je zapsaný v evidenci, nosí se viditelně a promítá se do toho, kam až se člověk dostane, do studia i do zaměstnání.

**Ústřední lovecký řád** je jediná instituce, která veřejně prohlašuje, že na původu lovce nezáleží. Akreditace se uděluje za výkon.

---

## Místní

Pocházejí ze Šin Džunkinu a žijí v něm. Práci pro stát berou jako práci pro sebe. Jejich rodiny tu žily už před válkou.

Místní častěji používají japonské názvy pro věci: většina prvků světa má vedle běžného označení i vznešenější japonské. Čišiki. Šidósei. Rjódan. Předpis to není, jen zvyk.

Častěji se také odkazují na dobu před válkou, na Zlatou generaci a na Japonsko.

---

## Příbuzní

Pocházejí odjinud z Oceánie: z Jižních provincií, Nového pásma nebo Okraje.

Co dělají pro stát, dělají spíš pro ty, kdo si žijí v bohatství a bezpečí v Šin Džunkinu. Sami z toho blahobytu dostávají výrazně méně.

Geneticky ani vzhledem je od Místních rozlišit nejde. Za Zlaté generace se obyvatelé Oceánie promíchali natolik, že rysy nic neprozradí. Rozdíl je ve skutečném původu a ve vztahu ke kraji.

---

## Cizí

Pocházejí z velkých pevnin: z Ameriky, Evropy a Afriky. V Šin Džunkinu jich žije málo.

Na rozdíl od Příbuzných se od Místních liší na první pohled, i bez odznaku původu. K významnějším funkcím se dostanou jen výjimečně.`,
  },

  // ─── ŘÁD A SPOLEČNOST ──────────────────────────────────────────────────────
  {
    slug: "rad-vyznam-role",
    title: "Řád, význam a role",
    category: "Řád a společnost",
    kaichi_required: 0,
    sort_order: 2,
    content: `# Řád, význam a role

Základní společenská doktrína Šin Džunkinu. Vyučuje se od základní školy.

> *Každý má své místo. Místo je povinnost. Povinnost je ochrana.*

Kdo ví, kam patří a co se od něj čeká, je v bezpečí. Kdo to neví, ohrožuje sebe i ostatní.

---

## Role

Každý má přidělenou nebo zvolenou roli: v rodině, v týmu, v jednotce, v odboru, v zaměstnání. Role je soubor konkrétních povinností, s jejichž splněním někdo jiný počítá.

Změnit roli lze, ale je to formální úkon. Nikdo v Šin Džunkinu nezůstává mezi rolemi dlouho a stát to nedovolí.

---

## Když člověk o roli přijde

Stát mu najde novou. Slouží k tomu systém podpory, přeřazení a nucené práce. Cizincům připadá tvrdý, Šin Džunkin ho považuje za péči.

Kdo ví o někom, kdo zůstal bez místa, má povinnost to ohlásit.

---

## Ikigai

**Ikigai** (生き甲斐) je vlastní vnitřní důvod k životu. Podle doktríny ho člověk najde, když svou roli plní dlouho a dobře.

:::k5
Ikigai vzniká i mimo přidělenou roli, například ze vztahu k blízkému člověku. Drží pevněji než role, ale snadno se ztrácí.

Kdo přijde o blízkého, přijde i o ně. I proto mají lovci zakázané vztahy a rodinu.
:::

:::k7
Člověk, který ztratí místo, roli a důvod vstávat, se může změnit v monstrum. Přeřazení a nucená práce proto chrání hlavně jeho okolí.

Role drží člověka slaběji než ikigai. Stát ji přesto vynucuje, protože roli lze přidělit každému a ikigai nikomu.

Kdo má ikigai mimo svou roli, nepotřebuje, aby ho držel stát. Doktrína proto veřejně učí, že ikigai vzniká jen z role.
:::`,
  },
  {
    slug: "detektor-lzi",
    title: "Detektor pravdy a zkoušky loajality",
    category: "Řád a společnost",
    kaichi_required: 0,
    sort_order: 3,
    content: `# Detektor pravdy a zkoušky loajality

Systém čišiki stojí na tom, že se poznání nešíří mimo svůj stupeň. Dodržování se ověřuje pravidelně u všech, kdo drží čišiki IV a výše, a každý den na Akademii.

---

## Průběh zkoušky

1. Předvolání. Termín se neoznamuje dopředu.
2. Podání látky.
3. Otázky. Kladou se jednotlivě a odpovídá se okamžitě.
4. Zápis. Zapisuje se odpověď, ne průběh.

Zkoušku vede pověřená osoba, nikdy přímý nadřízený.

---

## Co detektor umí

Zajišťuje, že subjekt nemůže lhát. Neumí číst myšlenky a odpoví jen na to, na co se zkoušející zeptá.

---

## Omezení

Jedna dávka odpovídá jedné otázce. Zkoušky se plánují, otázky se volí předem a promarněnou otázku nelze opakovat.

:::k3
Látkou je **miasma**. Neurotoxický účinek krátkodobě otupí mysl a subjekt se stane vnímavějším a neschopným klamu.

Každá zkouška je tedy zároveň dávkou jedu a na lidech, kteří je podstupují často, je to vidět.
:::

:::k7
Na některé druhy monster látka nepůsobí. Doloženo je to u **lišek** (\`PS3I8N7K\`): dávka je neotupí a odpovídají dál volně, včetně lží.

Zkouška loajality proto není důkazem, že zkoušený je člověk.
:::

---

## Na Akanu

Zkoušky se týkají i studentů Akademie. Každý den se vybere několik z nich a předem se neví, kdo to bude. V odůvodněných případech lze zkoušku nařídit komukoli.`,
  },

  // ─── LOVCI ─────────────────────────────────────────────────────────────────
  {
    slug: "ryodan",
    title: "Ústřední lovecký řád",
    category: "Lovci",
    kaichi_required: 0,
    sort_order: 3,
    content: `# Ústřední lovecký řád

**中央猟士団**, *Čúó rjóši-dan*. V běžné řeči **Rjódan**.

---

## Co dělá

- Uděluje a odebírá **akreditace**
- Přiděluje **mise**
- Vede **soud** nad lovci

Soudní pravomoc plyne přímo z kovenantu: lovce soudí jenom jiní lovci. Zůstala v platnosti i poté, co kovenant nahradil Lovecký zákoník.

---

## Jak rozhoduje

Rjódan funguje demokraticky a každý lovec má jeden hlas. Většinu rozhodnutí dělá volený **Nejvyšší koncil**, který zasedá stále.

Být lovcem je zároveň nejbližší postavení k občanským právům v jejich starém smyslu, jaké lze v Šin Džunkinu získat.

---

## Rjódan a stát

Rjódan má monopol na lov monster. Je to jediná organizace ve státě, bez které se stát neobejde a kterou zároveň neřídí.

Stát si drží kontrolu třemi způsoby a nezakrývá to:

- **Rozpočet.** Lovci jsou závislí na státním financování rent i provozu.
- **Politický dohled.** Velké operace musí formálně schválit státní rada, často až zpětně. Rada má vyhrazená místa v koncilu.
- **Armáda.** Existuje mimo jiné proto, aby Rjódan nebyl jedinou ozbrojenou silou s privilegii.

Napětí mezi řádem a státem je trvalé, oboustranně uznávané a záměrné.`,
  },
  {
    slug: "generace-lovcu",
    title: "Generace lovců",
    category: "Lovci",
    kaichi_required: 0,
    sort_order: 4,
    content: `# Generace lovců

Lovci se mezi sebou dělí podle toho, kdy se jimi stali. Je to neformální označení, které se nikde neeviduje a nemá vliv na postavení. Říká, jaký svět dotyčný zažil.

:::karta Nultá generace
Zabíječi monster z doby **před válkou**, vojáci zvláštních armádních složek. Tehdy se jim neříkalo lovci, ten název dostali zpětně.

Nedělili se na specializace a fungovali samostatně. Zažili Zlatou generaci a pamatují si ji.

**Dnes:** pětašedesát a víc, většina už nežije.
:::

:::karta První generace
Ti, kdo po zkáze chodili světem a chránili lidi. Postavy v šedivých cestovních pláštích, které přicházely mezi populační centra.

Vznikl s nimi lovecký kovenant. Válku si pamatují, dobu před ní ne: byli tehdy děti z rozbitých měst.

**Dnes:** padesát až šedesát.
:::

:::karta Druhá generace
Učedníci první generace přes Šidósei a poté všichni, kdo se stali lovci po ustavení Šin Džunkinu v roce 2120.

Lovectví převzali jako hotovou instituci s akreditacemi, zákoníkem a rozpočtem.

**Dnes:** pětadvacet až padesát, tvoří většinu činných lovců.
:::

:::karta Třetí generace
Studenti projektu Akano, kteří se jako první dostávají k lovectví přes školu.

**Dnes:** patnáct až devatenáct.
:::`,
  },
  {
    slug: "divize-lovcu",
    title: "Divize",
    category: "Lovci",
    kaichi_required: 0,
    sort_order: 5,
    content: `# Divize

Rjódan se dělí na divize podle toho, proti čemu jeho lovci stojí.

:::karta Lovci
Základní a nejpočetnější divize. Fyzická monstra, fyzický terén, fyzický střet.

**Pracují:** po trojicích

**Ví se o nich:** všechno
:::

:::karta Virtuální divize
Trojice specializované na informační prostor. Ne každé monstrum má tělo a ne každé se dá potkat na ulici.

**Pracují:** po trojicích, se stejným rozdělením rolí

**Ví se o nich:** že existují
:::

:::k5
**Stínová divize.** Třetí divize Rjódanu. Loví lidi.

Slouží v ní nejčastěji lovci, kterým se rozpadla trojice a kteří nechtějí přejít na úřední ani výukové místo. Chtějí lovit dál.
:::

:::k6
Náplní jsou vnitřní hrozby: neposlušní lovci a všechno, co je nutné vyřešit tiše a co nelze svěřit armádě ani soudu.

Přidělení ke Stínům se nenabízí každému. Lovec, který ke Stínům odejde, přestává být uveden v běžných seznamech.
:::`,
  },
  {
    slug: "lovci-a-armada",
    title: "Lovci a armáda",
    category: "Lovci",
    kaichi_required: 0,
    sort_order: 6,
    content: `# Lovci a armáda

## Kdo dělá co

**Armáda** zajišťuje hranice, pořádek a válku. Je početná, hierarchická a řídí ji stát.

**Lovci** čelí tomu, co armáda nezvládne: přímému střetu s monstry. Jsou vzácní, samostatní a řídí se sami.

---

## Odkud je napětí

Důvodem jsou privilegia. Lovec stojí nad běžným zákonem, má doživotní rentu a soudí ho jen jeho vlastní lidé. Voják nic z toho nemá, i když ve službě také riskuje život.

- Vojáci vidí v lovcích elitu a zároveň jim závidí postavení.
- Lovci považují armádu za nutnou, ale méněcennou sílu.

Střety mezi oběma složkami se dějí, nejčastěji proto, že na tutéž situaci platí dva různé zákony.

---

## Rovnováha sil

Armáda je přiznaně tím, kdo drží lovce v mezích. Bez ní by byl Rjódan jedinou ozbrojenou silou s výsadami, což stát nepřipustí.

Stát obě složky záměrně drží v rovnováze: podporuje spolupráci a zároveň využívá jejich rivalitu jako kontrolní mechanismus.

---

## Bývalí lovci v armádě

Lovci, kterým se rozpadla trojice, zpravidla odcházejí do armády. V armádě proto slouží nezanedbatelný počet bývalých lovců, kteří mají mezi lovci dál kamarády.

Díky nim spolu obě složky dokážou spolupracovat.`,
  },
]

// Kanonické vazby mezi články. Zámek hrany kopíruje :::kN blok, ze kterého vztah plyne.
const LINKS = [
  // ─── AKANO3 ───
  { from_slug: "akano3-projekt", to_slug: "lovci", label: "cvičí", kaichi_required: 0 },
  { from_slug: "akano3-projekt", to_slug: "generace-lovcu", label: "vychovává", kaichi_required: 0 },
  { from_slug: "akano3-projekt", to_slug: "shin-junkin", label: "řídí ho", kaichi_required: 0 },
  { from_slug: "akano3-projekt", to_slug: "ukonceni-studia", label: "vrcholí v", kaichi_required: 0 },
  { from_slug: "specializace", to_slug: "tymy-a-jednotky", label: "skládá", kaichi_required: 0 },
  { from_slug: "specializace", to_slug: "divize-lovcu", label: "zrcadlí role", kaichi_required: 0 },
  { from_slug: "tymy-a-jednotky", to_slug: "lovci", label: "připravuje na", kaichi_required: 0 },
  { from_slug: "tymy-a-jednotky", to_slug: "ukonceni-studia", label: "podmínka akreditace", kaichi_required: 5 },
  { from_slug: "shidosei", to_slug: "putujici-svetla", label: "pochází z", kaichi_required: 0 },
  { from_slug: "shidosei", to_slug: "ukonceni-studia", label: "mentor ručí při", kaichi_required: 0 },
  { from_slug: "hodnoceni", to_slug: "shidosei", label: "promítá se do", kaichi_required: 0 },
  { from_slug: "hodnoceni", to_slug: "ukonceni-studia", label: "rozhoduje o", kaichi_required: 0 },
  { from_slug: "ukonceni-studia", to_slug: "co-jsou-monstra", label: "odhaluje proměněné", kaichi_required: 3 },
  { from_slug: "ukonceni-studia", to_slug: "system-kaichi", label: "uděluje stupeň", kaichi_required: 0 },
  { from_slug: "ukonceni-studia", to_slug: "ryodan", label: "jmenuje skrze", kaichi_required: 0 },
  { from_slug: "kruhy", to_slug: "transmutace", label: "učí transmutaci", kaichi_required: 6 },
  // ─── LOVCI ───
  { from_slug: "lovci", to_slug: "co-jsou-monstra", label: "loví", kaichi_required: 0 },
  { from_slug: "lovci", to_slug: "tezba-a-rafinace", label: "odvádí surovinu", kaichi_required: 3 },
  { from_slug: "lovci", to_slug: "divize-lovcu", label: "rozpadlí ke Stínům", kaichi_required: 5 },
  { from_slug: "navrat", to_slug: "lovci", label: "naděje lovců", kaichi_required: 0 },
  { from_slug: "navrat", to_slug: "co-jsou-monstra", label: "vrací proměněné", kaichi_required: 4 },
  { from_slug: "ryodan", to_slug: "lovci", label: "sdružuje", kaichi_required: 0 },
  { from_slug: "ryodan", to_slug: "putujici-svetla", label: "dědí kovenant", kaichi_required: 0 },
  { from_slug: "ryodan", to_slug: "ustaveni-shin-junkinu", label: "vznikl při", kaichi_required: 0 },
  { from_slug: "ryodan", to_slug: "tezba-a-rafinace", label: "žije z kvót", kaichi_required: 3 },
  { from_slug: "generace-lovcu", to_slug: "putujici-svetla", label: "mapuje éru", kaichi_required: 0 },
  { from_slug: "generace-lovcu", to_slug: "zlata-generace", label: "pamatuje", kaichi_required: 0 },
  { from_slug: "divize-lovcu", to_slug: "ryodan", label: "člení", kaichi_required: 0 },
  { from_slug: "lovci-a-armada", to_slug: "ryodan", label: "drží v mezích", kaichi_required: 0 },
  { from_slug: "lovci-a-armada", to_slug: "ukonceni-studia", label: "přijímá nelovce", kaichi_required: 0 },
  // ─── MONSTRA + JUNKIN ───
  { from_slug: "co-jsou-monstra", to_slug: "junkin", label: "obsahují", kaichi_required: 3 },
  { from_slug: "co-jsou-monstra", to_slug: "rad-vyznam-role", label: "proměna bez řádu", kaichi_required: 7 },
  { from_slug: "miasma", to_slug: "co-jsou-monstra", label: "šíří ji", kaichi_required: 0 },
  { from_slug: "miasma", to_slug: "detektor-lzi", label: "surovina detektoru", kaichi_required: 3 },
  { from_slug: "klasifikace-monster", to_slug: "co-jsou-monstra", label: "kóduje", kaichi_required: 0 },
  { from_slug: "klasifikace-monster", to_slug: "miasma", label: "T značí miasmu", kaichi_required: 0 },
  { from_slug: "junkin", to_slug: "zlata-generace", label: "těžen za", kaichi_required: 0 },
  { from_slug: "junkin", to_slug: "transmutace", label: "mění hmotu skrze", kaichi_required: 0 },
  { from_slug: "junkin", to_slug: "co-jsou-monstra", label: "surový plodí", kaichi_required: 4 },
  { from_slug: "transmutace", to_slug: "zlata-generace", label: "umožnila", kaichi_required: 0 },
  { from_slug: "transmutace", to_slug: "co-jsou-monstra", label: "selhaná pečeť plodí", kaichi_required: 6 },
  { from_slug: "tezba-a-rafinace", to_slug: "rozpad-a-valka", label: "ztracena při", kaichi_required: 0 },
  { from_slug: "tezba-a-rafinace", to_slug: "transmutace", label: "pečetí do nosičů", kaichi_required: 6 },
  // ─── HISTORIE + SVĚT + ŘÁD ───
  { from_slug: "svet-pred-zlatou-generaci", to_slug: "zlata-generace", label: "končí objevem", kaichi_required: 0 },
  { from_slug: "svet-pred-zlatou-generaci", to_slug: "co-jsou-monstra", label: "monstra slabší", kaichi_required: 0 },
  { from_slug: "zlata-generace", to_slug: "rozpad-a-valka", label: "zlomí se v", kaichi_required: 0 },
  { from_slug: "zlata-generace", to_slug: "ostatni-mocnosti", label: "zrodila skeptiky", kaichi_required: 4 },
  { from_slug: "rozpad-a-valka", to_slug: "ozvena-zkazy", label: "vyústila v", kaichi_required: 0 },
  { from_slug: "rozpad-a-valka", to_slug: "regiony", label: "naše údery zničily", kaichi_required: 2 },
  { from_slug: "ozvena-zkazy", to_slug: "putujici-svetla", label: "následují", kaichi_required: 0 },
  { from_slug: "ozvena-zkazy", to_slug: "co-jsou-monstra", label: "probudila všude", kaichi_required: 0 },
  { from_slug: "putujici-svetla", to_slug: "lovci", label: "zrodila lovectví", kaichi_required: 0 },
  { from_slug: "putujici-svetla", to_slug: "ustaveni-shin-junkinu", label: "ústí v", kaichi_required: 0 },
  { from_slug: "ustaveni-shin-junkinu", to_slug: "shin-junkin", label: "založil", kaichi_required: 0 },
  { from_slug: "ustaveni-shin-junkinu", to_slug: "ostatni-mocnosti", label: "rozdělil svět", kaichi_required: 0 },
  { from_slug: "shin-junkin", to_slug: "zlata-generace", label: "chce obnovit", kaichi_required: 0 },
  { from_slug: "shin-junkin", to_slug: "junkin", label: "hospodaří s", kaichi_required: 0 },
  { from_slug: "shin-junkin", to_slug: "regiony", label: "ovládá", kaichi_required: 0 },
  { from_slug: "shin-junkin", to_slug: "ostatni-mocnosti", label: "soupeří s", kaichi_required: 0 },
  { from_slug: "puvod", to_slug: "shin-junkin", label: "určuje postavení v", kaichi_required: 0 },
  { from_slug: "puvod", to_slug: "regiony", label: "Příbuzní pocházejí z", kaichi_required: 0 },
  { from_slug: "puvod", to_slug: "ryodan", label: "původ nerozhoduje", kaichi_required: 0 },
  { from_slug: "system-kaichi", to_slug: "co-jsou-monstra", label: "prevence proměny", kaichi_required: 7 },
  { from_slug: "system-kaichi", to_slug: "detektor-lzi", label: "ověřuje skrz", kaichi_required: 0 },
  { from_slug: "system-kaichi", to_slug: "lovci", label: "VI. otevírá Lovce", kaichi_required: 0 },
  // ─── AOKAMI + BESTIÁŘ ───
  { from_slug: "aokami", to_slug: "akano3-projekt", label: "sirotci přiděleni", kaichi_required: 0 },
  { from_slug: "aokami", to_slug: "lovci-a-armada", label: "zásah vedla armáda", kaichi_required: 0 },
  { from_slug: "aokami", to_slug: "co-jsou-monstra", label: "proměnili se místní", kaichi_required: 3 },
  { from_slug: "aokami", to_slug: "navrat", label: "žádosti o Návrat", kaichi_required: 4 },
  { from_slug: "aokami", to_slug: "divize-lovcu", label: "dohledávaly Stíny", kaichi_required: 6 },
  { from_slug: "aokami", to_slug: "rad-vyznam-role", label: "linie jako riziko", kaichi_required: 7 },
  { from_slug: "ozvena-zkazy", to_slug: "aokami", label: "pozdní ozvěna", kaichi_required: 0 },
  { from_slug: "puvod", to_slug: "aokami", label: "kraj bez návratu", kaichi_required: 0 },
]

export async function POST(req: Request) {
  const denied = await requireAdmin(req)
  if (denied) return denied

  try {
    const slugs = new Set(ARTICLES.map(a => a.slug))
    const bad = validateLinks(slugs, LINKS)
    if (bad.length > 0) {
      return new Response(`Neznámé sluggy vazeb: ${bad.join(", ")}`, { status: 400 })
    }
    // Nedestruktivní: co je v seedu, přepíše se; co GM přidal v appce, zůstává.
    for (const a of ARTICLES) {
      await sql`
        INSERT INTO wiki_articles (slug, title, category, kaichi_required, sort_order, content)
        VALUES (${a.slug}, ${a.title}, ${a.category}, ${a.kaichi_required}, ${a.sort_order}, ${a.content})
        ON CONFLICT (slug) DO UPDATE SET
          title = EXCLUDED.title, category = EXCLUDED.category,
          kaichi_required = EXCLUDED.kaichi_required, sort_order = EXCLUDED.sort_order,
          content = EXCLUDED.content, updated_at = NOW()
      `
    }

    // wiki_links nemá unique klíč, párujeme na dvojici from+to.
    for (const l of LINKS) {
      const [existing] = await sql`
        SELECT id FROM wiki_links WHERE from_slug = ${l.from_slug} AND to_slug = ${l.to_slug}
      `
      if (existing) {
        await sql`
          UPDATE wiki_links SET label = ${l.label}, kaichi_required = ${l.kaichi_required}
          WHERE id = ${existing.id}
        `
      } else {
        await sql`
          INSERT INTO wiki_links (from_slug, to_slug, label, kaichi_required)
          VALUES (${l.from_slug}, ${l.to_slug}, ${l.label}, ${l.kaichi_required})
        `
      }
    }

    // Články v DB, které v seedu nejsou. Nemažeme je, jen hlásíme drift.
    const extraRows = await sql`
      SELECT slug FROM wiki_articles WHERE slug <> ALL(${[...slugs]})
    `
    return Response.json({
      ok: true,
      articles: ARTICLES.length,
      links: LINKS.length,
      mimoSeed: extraRows.map(r => r.slug),
    })
  } catch (err) {
    console.error("[seed-wiki]", err)
    return new Response(String(err), { status: 500 })
  }
}
