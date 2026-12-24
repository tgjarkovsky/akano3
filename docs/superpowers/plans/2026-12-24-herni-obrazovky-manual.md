# Herní obrazovky podle vizuálního manuálu

Stav: schváleno 24. 12. 2026, všech sedm etap hotových a nasazených (commit 8b23abc). Vzor vzhledu je přihláška (`.pr` v `app/globals.css`),
pravidla jsou v `docs/vizualni-manual.md`. Nahrazuje vzhled ze specifikace
`docs/superpowers/specs/2026-07-29-role-themes-design.md`.

## Co je rozhodnuto

| Otázka | Rozhodnutí |
|---|---|
| Rozsah | Přihlášení do hry, student, knihovna, učitel, Velín, projekce |
| Role | Okrové tělo mají všichni. Pozadí: student rudé, učitel petrolejové, Velín černé |
| Barvy týmů | Zůstanou jen v grafu vývoje bodů. Jinde tým pozná ikona a jméno |
| Hloubka | Vzhled a drobné rozvržení. Funkce, data a API beze změny |
| Čiu | Odkrytý režim zůstává růžový a hackerský, skrytý vypadá jako student |
| Tmavý režim | Přepínač se ruší |
| Zařízení | Ladí se pro notebooky a počítače, telefon nesmí být rozbitý |
| Vydání | Vše ve vedlejší větvi, ven najednou a jen na pokyn |

Mimo rozsah: Příprava. Přihláška, karta hráče a spis už styl mají.

## Jak bude vypadat společný základ

- **Pozadí a tělo.** Barva role přes celou šířku, na ní okrové tělo pevné šířky (student 1000 px,
  učitel, Velín a knihovna 1240 px jako přihláška).
- **Hlavička.** Na barvě role, bílý text: logo, jméno postavy, role, Odejít. Pod ní záložky
  stejné jako kroky přihlášky: aktivní je okrová plocha s černým textem a navazuje na tělo.
- **Písma.** Inknut Antiqua na h1, h2, záložky a tlačítka. Zbytek Inria Serif, číslice
  tabulkové, aby body v žebříčku lícovaly. Nejmenší písmo 12 px (dnes místy 8 až 11 px).
- **Prvky.** Ostré rohy, bez stínů a přechodů, černé linky. Vybráno = petrolejová plocha,
  hlavní tlačítko petrolejové, vlastní řádek v žebříčku = petrolejová plocha s bílým textem.
- **Body.** Přírůstek je bílé číslo na petrolejové ploše, úbytek bílé na rudé. Vždy se
  znaménkem, aby význam nestál jen na barvě.
- **Štítky** (role, specializace, typ akce, čišiki). Místo duhy barev černá linka a text,
  čišiki bílá římská číslice na černé ploše.
- **Alarm.** Rudý pruh s bílou linkou, na projekci střídání rudé a černé. Typ alarmu říká
  ikona a slovo, ne barva.

## Technický postup

Herní obrazovky mají zhruba 440 inline stylů, většina čte proměnné `--c-*`. Stejné proměnné,
`components/ui/*`, `toast.tsx` a `wiki-renderer.tsx` používá i Příprava. Proto:

1. Nový soubor `app/hra.css` s rozsahem `.hra` a barvou role v `data-role`. Přemapuje `--c-*`,
   proměnné shadcn a písma na barvy manuálu. Příprava zůstane na `.theme-ink`.
2. `character-app.tsx` dá `.hra` a roli na obal i na `<body>`, protože výsuvné panely,
   výběry a dialogy se kreslí mimo strom stránky.
3. Obrazovka po obrazovce se inline styly nahradí třídami `hra-*`. Sdílené prvky vzniknou
   v základu, ne kopií z `.pr`.
4. Pět barev se nadefinuje jednou; dnes je mají zvlášť přihláška, spis a maily. Sjednotí se
   přihláška, spis a hra. Maily potřebují barvy přímo v textu, ty zůstanou.

## Etapy

Každá etapa je samostatný commit ve větvi `herni-obrazovky-manual`.

### 0. Základ
- Větev, `app/hra.css`, hlavička, záložky, tlačítka, pole, štítky, řádek s body, dialogy,
  výsuvný panel, oznámení, pruh alarmu.
- Zrušit přepínač režimu a `lib/theme-context.tsx`.
- `AGENTS.md`: manuál nově platí i pro herní panely, s výjimkami uvedenými níž.
- `docs/vizualni-manual.md`: nový odkaz na originál (starý dokument je od 11. 12. označený jako
  zastaralý, obsah nové kopie je stejný).

### 1. Přihlášení do hry
`login.tsx`: kód postavy, „nehraje se“, povolení zařízení, chyba serveru. Nejmenší obrazovka,
ověří základ i `app/page.tsx`, chybovou stránku a `error-boundary.tsx`.

### 2. Student
- Hlavička: jméno, tým, čišiki, body a pořadí čitelně v jednom pohledu.
- Žebříček (`scoreboard.tsx`) a graf (`charts.tsx`), Akce, Moje body, Lidé.
- Tady si odsouhlasíme podobu žebříčku, řádku s body a grafu; další etapy je přebírají.

### 3. Knihovna
- `library-view.tsx`, `wiki.tsx`, `wiki-index.tsx`, `wiki-reader.tsx`, `wiki-map.tsx`.
- Mapa bez sedmi odstínů: shluk drží černá linka a název, vybraný uzel je rudý, zamčená
  vazba přerušovaná. Rámečky shluků se nepřekrývají, článek se otevírá vedle mapy.
- `wiki-renderer.tsx`: revize a utajené oddíly bez zlaté a červené, začerněné pruhy zůstávají.
  Komponentu používá i editor textů v Přípravě, takže zkontrolovat i ten.

### 4. Učitel
`teacher-dashboard.tsx`, `dashboard-parts.tsx`, `point-assignment.tsx`, `transaction-log.tsx`,
`people.tsx`, `alarm.tsx`. Většina částí se hned hodí i Velínu.
Tabulky mají třídu `.hra-table`, formulář bodů `.hra-form`, typy alarmu jsou rudé dlaždice.

### 5. Velín
`gm-dashboard.tsx`, `kaichi.tsx`, `game-setup.tsx`.

### 6. Projekce
`display-screen.tsx`: rudé pozadí, okrové řádky s černým textem, větší písmo pro čtení
z několika metrů, graf týmů, celoobrazovkový alarm. Graf kreslí `TeamPlot` z `charts.tsx`,
stejný jako v záložkách. Rozhlas býval jen místní stav okna, od 24. 12. ho drží server
(`game_config.broadcast_by`, `/api/broadcast`), takže štítek „Živé vysílání“ na projekci funguje.

### 7. Čiu, úklid, spojení
- Skrytá Čiu má na obrazovce přesně to, co ostatní studenti. Tlačítko Rozhlas a přepínač
  „ACCESS: STANDARD“ zmizely. Odkryje se pěti klepnutími na vlastní jméno v hlavičce během tří
  vteřin, zpátky ji schová tlačítko „ACCESS: OVERRIDE“.
- Učitel nevidí štítek ani filtr „Růže“ a v logu hledá jen v tom, co má v tabulce. Velín vidí vše.
- Záblesky růže v logu a na pozadí u učitele a Velínu zůstaly, jsou to záměrné stopy ze
  specifikace `2026-07-29-ruze-hacker-design.md`. Neříkají, kdo Růže je.
- Skrytí je jen na obrazovce. Kdo otevře vývojářské nástroje prohlížeče, roli Růže v datech najde.
- Smazáno: `components/ui/switch.tsx`, `.dark`, `.theme-teal`, nepoužité třídy a písmo Rock Salt.
  `.theme-paper` zůstává, drží náhled textů v Přípravě.

## Kontrola každé etapy

- Zkušebna ve všech situacích: začátek, rozehraná hra, hodina, alarm.
- Šířky 1440 a 1280 px pečlivě, 768 a 375 px bez rozbití a vodorovného posunu.
- Kontrast textu aspoň 4,5 : 1, ovládání klávesnicí, viditelný fokus.
- Příprava, přihláška a spis vypadají stejně jako předtím.
- `npm test`, `npm run build`, zápis do `CHANGELOG.md`.
- Souhrn odchylek od manuálu. Pak tvoje schválení a commit.

Zkušebna je za heslem Přípravy. Zadáš ho jednou v okně prohlížeče v aplikaci.

Opravy přihlášek jdou mezitím do `main` jako dosud. Větev si je průběžně přebírá, hlavně
kvůli `globals.css`.

## Odchylky od manuálu

| Co | Proč | Stav |
|---|---|---|
| Barvy týmů v grafu | Deset čar by bez barev nešlo rozlišit | rozhodnuto |
| Graf na černé ploše | Na okrové mají barvy týmů kontrast jen 1,0 až 2,5 : 1, na černé 4,3 až 12,5 : 1 | hotovo v etapě 2, plyne z barev týmů |
| Černé pozadí Velínu | Manuál chce pozadí v jedné z hlavních barev | rozhodnuto |
| Růžový režim Čiu | Vzhled uvnitř hry, má působit cizorodě | rozhodnuto |
| Nedostupná tlačítka jsou zesvětlená | Manuál nechce průhlednost, ale stav musí být poznat | oznámeno, zatím ponecháno |
| Rudý alarm na petrolejovém pozadí učitele | Malý kontrast obou barev | řeší bílá linka, jak manuál radí |

## K potvrzení během práce

1. **Logo.** Dnes jsou ve hře dvě různá, přihláška má kruhové „3“. Navrhuju kruhové všude.
2. **Ata.** Doporučuju jí po etapě 2 ukázat studentský panel, graf a záměr s černým Velínem, než se
   podle ní udělá zbytek.
