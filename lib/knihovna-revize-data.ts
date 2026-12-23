// Data revize knihovny (lib/knihovna-revize.ts).

/** Japonské názvy: anglický přepis → český. */
export const NAMES: [string, string][] = [
  ["Shin Junkin", "Šin Džunkin"],
  ["Junkin", "Džunkin"],
  ["junkin", "džunkin"],
  ["Shidōsei", "Šidósei"],
  ["Chūō Ryōshi-dan", "Čúó rjóši-dan"],
  ["Ryōshi", "Rjóši"],
  ["Ryōdan", "Rjódan"],
  ["Shōka", "Šóka"],
  ["Akano Shōko-dan", "Akano šóko-dan"],
  ["Kuchi-Kuchi", "Kuči-Kuči"],
  ["Gōkasekai", "Gókasekai"],
  ["Kogane Sedai", "Kogane sedai"],
]

/** [slug, původní znění, nové znění]; názvy se překládají až potom. */
export const EDITS: [string, string, string][] = [
  ["akano3-projekt", "Akano3 jke sice škola, ale nemá ročníky, místo toho naráz cvičí celou generaci naráz, a poté skončí. Všichni studenti jsou proto v jednom ročníku a jsou různě staří, mezi nejmladším a nejstarším je až pět let rozdílu.", "Akano3 cvičí celou generaci naráz a potom skončí. Všichni studenti jsou proto v jednom ročníku, i když je mezi nejmladším a nejstarším až pět let rozdílu."],
  ["specializace", "s informacemi přípdně i materiálem", "s informacemi, případně i s materiálem"],
  ["specializace", "očekává snaha ve všem. při rozřazovacích zkouškách se jednak přiřadí specializace, a také rozdělí studenti do týmů. Čím je student úspěšnější, tím spíš si může vybírat, co bude za specializaci a s kým bude v týmu.", "očekává snaha ve všem. Při rozřazovacích zkouškách se studentům přidělí specializace a rozdělí se do týmů. Čím je student úspěšnější, tím spíš si může vybrat specializaci i členy týmu."],
  ["specializace", "V terénu se pak tým musí spolehnout na to, co ostatní dva vědí a on ne.", "V terénu se pak každý musí spolehnout na znalosti ostatních dvou."],
  ["tymy-a-jednotky", "Body získává tým, ne jednotlivec.", "Body dostávají jednotlivci a sčítají se pro celý tým."],
  ["tymy-a-jednotky", "Tým je zároveň to, co ze studenta jednou udělá lovce. Akreditovaní lovci", "Akreditovaní lovci"],
  ["tymy-a-jednotky", "Obnovující se civilizace si na to nemohla počkat.\n\nTři lidé, z nichž každý umí něco jiného, zvládnou dohromady to, co jeden člověk sám nezvládne skoro nikdy.", "Tři lidé s různou specializací se vycvičí rychleji a dohromady zvládnou celý lov."],
  ["tymy-a-jednotky", "Pravidlo trojic není organizační doporučení. Bez kompletní trojice se akreditace neuděluje.\n\nSkládáním týmů na Akademii si student vybírá lidi, se kterými stráví celou kariéru a bez kterých žádnou mít nebude.", "Bez kompletní trojice se akreditace neuděluje.\n\nV týmu si tedy student vybírá lidi, se kterými bude lovit celou kariéru."],
  ["shidosei", "předal vše co chtěl. Případně naopak, když posoudí, že ho učedník příliš zklamal. Takové předčasé ukončení", "předal vše, co chtěl, nebo že ho učedník příliš zklamal. Takové předčasné ukončení"],
  ["hodnoceni", "Je to informace, na kterou má nárok každý, kdo se jednou postaví vedle druhého proti monstru.", "Každý má právo vědět, s kým jednou půjde proti monstru."],
  ["hodnoceni", "Zpravidla **tým**, ne jednotlivec. Některá ocenění míří na jednotku nebo na zájmový kruh.\n\nVyniknout na úkor ostatních dvou se proto nevyplácí. Výsledek jednoho je výsledkem všech tří.", "**Jednotlivci.** Body všech tří členů se sčítají do výsledku týmu. Ocenit lze i celý tým, jednotku nebo zájmový kruh, body pak dostane každý člen.\n\nVyniknout na úkor ostatních dvou se nevyplácí, protože se jejich body počítají do stejného výsledku."],
  ["ukonceni-studia", "administrativní role v loveckém řádů. Oproti samostatnosti a úctě se z člověka stává pracovník pod dohledem. Také je možné jít učit.", "administrativní role v loveckém řádu. Místo samostatnosti a úcty čeká člověka práce pod dohledem. Může také učit."],
  ["ukonceni-studia", "není poskytnuta náhrada náhradu, lovcem", "nedostane náhradu, lovcem"],
  ["kruhy", "Jejich obrázek má doma spousta malý dětí a chtějí být jak ony.", "Jejich obrázek má doma spousta malých dětí a chtějí být jako ony."],
  ["kruhy", "monstra a cbránit jedince i instituci, špatně provedený je přitahuje.\nBýt v Kaligrafickém kruh je proto velká čest, a nejlepší student z kruhu má privilegium a právo psát ochranné pečetě.", "monstra a chránit jedince i instituci, špatně provedený je přitahuje.\nBýt v Kaligrafickém kruhu je proto velká čest a nejlepší student z kruhu smí psát ochranné pečetě."],
  ["kruhy", "protože všechny na transmutaci hmoty pomocí junkinu.", "protože všechny fungují na transmutaci hmoty pomocí junkinu."],
  ["kruhy", "Vede je bývalý voják Ibuki a podle toho to vypadá. Nastupuje se, hlásí se reporty a Ibuki vyžaduje víc, než je nutné.", "Vede ho bývalý voják Ibuki. Nastupuje se, podávají se hlášení a Ibuki vyžaduje víc, než je nutné."],
  ["kruhy", "Literární kuh vede sewanin Nakamura", "Literární kruh vede sewanin Nakamura"],
  ["kruhy", "soustředí na širokou paletu sporty, ale poslední dobou se nejvíce soustředí na rituální souboje mezi členy.", "věnuje řadě sportů, poslední dobou ale nejvíc rituálním soubojům mezi členy."],
  ["kruhy", "Obřady pro společnost platí, ale nejsou to celé. \nRituální kruh se učí **transmutovat junkin**. Transmutace je rituál a tenhle kruh je jediné místo na Akademii a jenom jedno z pár míst v zemi, kde se ta dovednost předává a učí.", "Kromě obřadů pro společnost se Rituální kruh učí **transmutovat junkin**. Transmutace je rituál a na Akademii se jinde neučí. V celé zemi je takových míst jen několik."],
  ["svet-pred-zlatou-generaci", "Před rokem 2031 vypadal svět jinak, než si dnes kdokoli mladší padesáti let dokáže představit.", "Svět před rokem 2031 si nikdo z dnes žijících nepamatuje."],
  ["svet-pred-zlatou-generaci", "Lidé se dožívali osmdesáti let a považovali to za málo.", "Lidé se dožívali kolem osmdesáti let."],
  ["svet-pred-zlatou-generaci", "Je to jediné období lidských dějin, kdy lidstvo nežilo v ohrožení a nevědělo o tom. Nedokázalo si toho vážit a nedokázalo to udržet, protože mu nikdo neřekl, jakou cenu má řád, dokud ho mělo.", "Lidé brali bezpečí jako samozřejmost. Cenu řádu poznali, až když o něj přišli."],
  ["zlata-generace", "Nemocný člověk se uzdravil, starý člověk žil dál. Děti se rodily do světa, kde se nikdo nebál zítřka.", "Nemocní se uzdravovali a staří žili o desítky let déle."],
  ["zlata-generace", "lidstvo se na Měsíc vrátí, těžba začne znovu a to, co jsme měli, budeme mít zase. Tomuhle slouží každý příděl, každý program a každá mise.", "lidstvo se vrátí na Měsíc a obnoví těžbu. Tomu slouží příděly, státní programy i lovecké mise."],
  ["zlata-generace", "vlastní energie, vlastní voda, vlastní jídlo, žádná závislost na dodávkách odnikud.", "s vlastní energií, vodou i jídlem."],
  ["rozpad-a-valka", "Proti monstrům v té době nebojoval nikdo, protože nikdo neměl kapacitu.", "Na boj proti monstrům nikomu nezbývala kapacita."],
  ["rozpad-a-valka", "Válka tím fakticky skončila. Ne proto, že by někdo zvítězil, ale proto, že přestalo být kde a s kým bojovat.", "Válka tím fakticky skončila a nikdo v ní nezvítězil."],
  ["ozvena-zkazy", "Tektonické desky se pohybovaly rychlostí, pro kterou geologie neměla slovo.", "Tektonické desky se pohybovaly rychlostí, jakou geologie do té doby neznala."],
  ["ozvena-zkazy", "se objevují **monstra**. Ne ojediněle, ale všude.\n\nTím okamžikem přestala být otázka, jestli lidstvo přežilo katastrofu, a začala otázka, jestli přežije to, co po ní zbylo.", "se objevují **monstra**."],
  ["putujici-svetla", "**巡灯** Devět let mezi zastavením pohybu tektoniských desek", "Devět let mezi zastavením pohybu tektonických desek"],
  ["putujici-svetla", "Civilizace v troskách si nemohla dovolit čekat na nadlidi.", "Trojici šlo vycvičit rychleji."],
  ["putujici-svetla", "a stal se z nch tým", "a stal se z nich tým"],
  ["putujici-svetla", "**Shidōsei** existuje do dnešního dne, byť jeho důležitost je menší, a trojice zůstávají dál jako funkční skupina na zabijení monster.", "**Shidōsei** existuje dodnes, i když má menší váhu. V trojicích lovci pracují dál."],
  ["putujici-svetla", "Důležitá číst hisotrie loveckého řádu se vrací k lovci jménem *Taka*, příslušníkovi první generace. Ten v jedné venkovské dívce nenašel jen učednici, ale i lásku. Ale jeho jeho milovanou postihl příšerný osud a proměnila se v monstrum.", "Důležitá část historie loveckého řádu se týká lovce jménem *Taka* z první generace. Zamiloval se do své učednice, venkovské dívky, a ta se proměnila v monstrum."],
  ["putujici-svetla", "zákaz partnerského života a rodiny pro lovci i v **Shidōsei**. Jako úcta obětem tohoto masakru se změnily pláště lovců na sytě rudé.", "zákaz partnerského života a rodiny pro lovce i zákaz partnerství v **Shidōsei**. Na památku obětí masakru nosí lovci sytě rudé pláště."],
  ["aokami", "Tehdy nepřišli lovci, ale armáda, ale přišli pozdě.", "Místo lovců přišla armáda, a to pozdě."],
  ["aokami", "ztráty na životech byli masivní", "ztráty na životech byly masivní"],
  ["aokami", ", ať je jakkoli staré a zachovalé. Kraj, který přečkal konec světa, nepřečkal jedinou zimu poté, co k němu monstra našla cestu.", ", ať je jakkoli staré a zachovalé. Kraj podlehl během jediné zimy."],
  ["aokami", "je prokázáno, že tomu šlo zabránit. Ale sérum pro proměnu zpět do kraje nikdy nedorazilo.", "je prokázáno, že tomu šlo zabránit. Sérum pro proměnu zpět do kraje nikdy nedorazilo."],
  ["aokami", "kontrolu nad cvilizací a světem", "kontrolu nad civilizací a světem"],
  ["junkin", "výroba potravin, medicína, zbraně, vše...", "výroba potravin, medicína i zbraně."],
  ["junkin", "Velké zásoby jsou na měsíci, odkud se ale lidstvo stáhlo. Na zemi je ho oproti měsíci stopové množství a je proto extrémně drahou surovinou.", "Velké zásoby jsou na Měsíci, odkud se ale lidstvo stáhlo. Na Zemi je ho jen stopové množství, a je proto extrémně drahý."],
  ["transmutace", "Navenek provádí obřady pro společnost. To platí a je to jen část pravdy.", "Navenek provádí jen obřady pro společnost."],
  ["transmutace", "Odtud přísnost předpisů. Amatér s junkinem není nebezpečný sobě.", "Předpisy jsou proto přísné: amatér s junkinem ohrožuje všechny kolem."],
  ["transmutace", "Svět nebyl nejdřív plný zázraků a potom plný monster proto, že by se změnil svět. Změnilo se, jak rychle do něj lidé sahali. Každý zázrak měl svůj stín a ten se někde zhmotnil.\n\nShin Junkin to ví a pokračuje v tom. Alternativou je zastavit se, což znamená zemřít pomaleji.", "Monster přibylo, protože lidé začali svět měnit mnohem rychleji.\n\nShin Junkin to ví a pokračuje v tom. Zastavení transmutace by podle něj vedlo k pomalému zániku."],
  ["tezba-a-rafinace", "Nikdo nehladověl, nikdo nestonal, jedenáct miliard lidí žilo lépe než dnes žije kdokoli.\n\nTa těžba je pryč a její obnova", "Jedenácti miliardám lidí zajistila jídlo i zdraví.\n\nTěžba skončila a její obnova"],
  ["tezba-a-rafinace", "Čím horší rok, tím horší vybavení a tím horší další rok.", "Po špatném roce mají horší vybavení a další rok uloví ještě méně."],
  ["lovci", "Trojice není doporučení. Bez kompletní trojice není akreditace.", "Bez kompletní trojice se akreditace neuděluje."],
  ["lovci", "Veřejnost i většina lovců to považuje za slib. Rozhodnutí padlo za ně a je nevratné.", "Veřejnost i většina lovců se domnívá, že jde jen o slib. Budoucích lovců se na zákrok nikdo neptá a je nevratný."],
  ["navrat", "Naděje na jediný možný zvrat udrží člověka ve službě tam, kde by jinak selhal, a udržela jich už mnoho.", "Naděje na Návrat drží ve službě lovce, kteří by jinak selhali."],
  ["generace-lovcu", "První generace, která lovectví nevynalezla, ale zdědila. Vyrostla v hotové instituci s licencemi, zákoníkem a rozpočtem.", "Lovectví převzali jako hotovou instituci s licencemi, zákoníkem a rozpočtem."],
  ["generace-lovcu", "První generace, která se lovcem nestává tím, že by ji někdo našel a vzal si ji k sobě, ale tím, že projde školou. Jak to lovectví změní, se teprve ukáže.", "První generace, která se k lovectví dostává přes školu."],
  ["divize-lovcu", "Chtějí lovit dál a tohle je práce, která zbývá.", "Chtějí lovit dál."],
  ["lovci-a-armada", "Z privilegií. Lovec stojí", "Důvodem jsou privilegia. Lovec stojí"],
  ["lovci-a-armada", "Voják nemá nic z toho a dělá práci, ve které se také umírá.", "Voják nic z toho nemá, i když ve službě také riskuje život."],
  ["lovci-a-armada", "Právě oni drží vztah obou složek v mezích, ve kterých se dá pracovat.", "Díky nim spolu obě složky dokážou spolupracovat."],
  ["co-jsou-monstra", "Rybník má smysl: napájí, živí, slouží. A brzy se u něj začne topit lidi něco, co tam dřív nebylo.", "Rybník dává vodu a ryby. Brzy se v něm objeví něco, co topí lidi."],
  ["co-jsou-monstra", "Neděje se to každému ani hned, ale děje se to.", "Nestává se to každému a nestane se to hned."],
  ["klasifikace-monster", "Lidový název řekne, na co se díváš. Kód řekne, co s tebou udělá.", "Lidový název popisuje vzhled, kód nebezpečnost."],
  ["klasifikace-monster", "šíří nebo využívá miasmu. Maska není doporučení.", "šíří nebo využívá miasmu. Maska je povinná."],
  ["klasifikace-monster", "Odhaduje pravděpodobnost, že tě to zabije.", "Odhaduje pravděpodobnost, že střet skončí smrtí."],
  ["klasifikace-monster", "Síla a inteligence slouží k plánování. Zbytek potřebuješ znát v běhu.", "Síla a inteligence slouží k plánování. Zbytek je potřeba znát přímo v akci."],
  ["shin-junkin", "Že junkin nebyl chyba.\n\nKatastrofu podle státní doktríny nezpůsobila látka ani její těžba, ale přílišná individualizace a sobectví lidstva. Lidé si brali, nedávali a nikdo je nedržel v řádu.", "Podle státní doktríny katastrofu nezpůsobil junkin ani jeho těžba, ale přílišná individualizace a sobectví lidstva."],
  ["shin-junkin", "Shin Junkin je o své nadřazenosti a pravdě přesvědčen a považuje to za zjištěný fakt, ne za názor. Toto přesvědčení je oficiální a veřejné.", "Shin Junkin oficiálně a veřejně prohlašuje svou nadřazenost za zjištěný fakt."],
  ["regiony", "Zda je ta výměna spravedlivá, není otázka, která by se veřejně kladla.", "Veřejně se o téhle výměně nediskutuje."],
  ["ostatni-mocnosti", "Z pohledu Shin Junkinu je to přesně ta chyba, která svět zabila, zopakovaná znovu a vědomě.", "Podle Shin Junkinu právě tenhle přístup zničil svět."],
  ["puvod", "Je to zvyk, ne předpis, a je poznat.", "Předpis to není, jen zvyk."],
  ["puvod", "Cokoli dělají pro stát, dělají pro sebe. Jejich rodiny tu byly před válkou a budou tu po ní.", "Práci pro stát berou jako práci pro sebe. Jejich rodiny tu žily už před válkou."],
  ["rad-vyznam-role", "Ztráta role je víc než sociální problém.\n\nČlověk, který přijde o práci, postavení a důvod vstávat, není ponechán osudu. Prázdné místo v řádu je nebezpečné pro okolí.\n\nSystém podpory, přeřazení a nucené práce, který cizincům připadá tvrdý, existuje právě proto. Je opatřením proti tomu, co po pádu přichází.", "Člověk bez práce a postavení je nebezpečný pro okolí, a stát ho proto nenechá bez pomoci.\n\nSlouží k tomu systém podpory, přeřazení a nucené práce. Cizincům připadá tvrdý."],
  ["detektor-lzi", "a promarněná otázka se nevrací.", "a promarněnou otázku nelze opakovat."],
  ["detektor-lzi", "Každá zkouška je tedy zároveň dávkou jedu. Kdo chodí na zkoušky často, nese to na sobě.", "Každá zkouška je tedy zároveň dávkou jedu a na lidech, kteří je podstupují často, je to vidět."],
  ["shidosei", "- **Shidōsha** (指導者), *mentor*. Přebírá", "- **Mentor** přebírá"],
  ["shidosei", "- **Deshi** (弟子), *učedník*. Skládá", "- **Učedník** skládá"],
  ["rozpad-a-valka", "**終焉世界大戦**, *Shūen Sekai Taisen*, Světová válka konce.\n\nTrvala něco přes rok.", "**Světová válka konce** trvala něco přes rok."],
  ["ozvena-zkazy", "**亡響**, *Bōkyō*. Roky 2101", "Roky 2101"],
  ["system-kaichi", "- **Čišiki I** — 第一知識 *Dai Ichi čišiki* — ", "- **Čišiki I** — "],
  ["system-kaichi", "- **Čišiki II** — 第二知識 *Dai Ni čišiki* — ", "- **Čišiki II** — "],
  ["system-kaichi", "- **Čišiki III** — 第三知識 *Dai San čišiki* — ", "- **Čišiki III** — "],
  ["system-kaichi", "- **Čišiki IV** — 第四知識 *Dai Shi čišiki* — ", "- **Čišiki IV** — "],
  ["system-kaichi", "- **Čišiki V** — 第五知識 *Dai Go čišiki* — ", "- **Čišiki V** — "],
  ["system-kaichi", "- **Čišiki VI** — 第六知識 *Dai Roku čišiki* — ", "- **Čišiki VI** — "],
  ["system-kaichi", "- **Čišiki VII** — 第七知識 *Dai Nana čišiki* — ", "- **Čišiki VII** — "],
]

/** Obsahové změny z 24. 12. 2026: detektor pravdy, Taka, doplnění trojice učedníkem. */
export const NAMES_2: [string, string][] = [
  ["Detektor lži", "Detektor pravdy"],
  ["detektor lži", "detektor pravdy"],
  ["detektoru lži", "detektoru pravdy"],
]

export const EDITS_2: [string, string, string][] = [
  ["detektor-lzi", "u všech, kdo drží čišiki IV a výše.", "u všech, kdo drží čišiki IV a výše, a každý den na Akademii."],
  ["detektor-lzi", "## Proč se nepoužívá častěji\n\nJedna dávka odpovídá jedné otázce a dávek je málo. Zkoušky", "## Omezení\n\nJedna dávka odpovídá jedné otázce. Zkoušky"],
  ["detektor-lzi", "Studenti Akademie zkouškám běžně nepodléhají. Setkají se s nimi až jako lovci nebo při vstupu do struktur, kde se to vyžaduje. V odůvodněných", "Zkoušky se týkají i studentů Akademie. Testuje se pravidelně, každý den. V odůvodněných"],
  ["miasma", "Detektor se proto nepoužívá plošně a nelze se jím denně ptát každého. Omezuje ho spotřeba.", "Počet otázek proto omezuje spotřeba miasmy a každá se vybírá předem."],
  ["putujici-svetla", "Důležitá část historie loveckého řádu se týká lovce jménem *Taka* z první generace. Zamiloval se do své učednice, venkovské dívky, a ta se proměnila v monstrum. \n\nTaka odmítl následovat lovecký kovenant a zabít ji. Když tu povinnost splnili jiní, postavil se jim a v krutém souboji se v lidožravé monstrum proměnil i on. Než ho porazili, zmasakroval desítky lovců a vysoké desítky civilistů.\n\nZ toho dne pochází zákaz partnerského života a rodiny pro lovce i zákaz partnerství v **Šidósei**. Na památku obětí masakru nosí lovci sytě rudé pláště.", "K historii loveckého řádu patří příběh lovce jménem *Taka*. Kvůli svým citům a vztahům podlehl iluzi a zabil svého blízkého přítele a mentora.\n\nPo jeho činu bylo rozhodnuto, že vztahy a rodina dělají lovce zranitelnými. Od té doby je mají lovci zakázané. Mnoho lovců tehdy řád opustilo."],
  ["putujici-svetla", "i když má menší váhu. V trojicích lovci pracují dál.", "i když má menší váhu. Lovcům slouží i k doplnění rozbité trojice: chybějícího člena nahradí učedník jednoho ze zbylých."],
  ["shidosei", "Mentor tím svým jménem ručí, že učedník bude dobrý lovec i dobrý člověk.", "Mentor tím svým jménem ručí, že učedník bude dobrý lovec i dobrý člověk.\n\n---\n\n## Doplnění trojice\n\nKdyž trojice lovců přijde o člena a jeden ze zbylých má učedníka, může učedník trojici doplnit."],
  ["lovci", "Když se trojice rozpadne smrtí, zraněním nebo vyloučením, lovecká kariéra zbylých dvou zpravidla končí.", "Když se trojice rozpadne smrtí, zraněním nebo vyloučením, může ji doplnit učedník jednoho ze zbylých dvou. Pokud žádný z nich učedníka nemá, jejich lovecká kariéra zpravidla končí."],
  ["ukonceni-studia", "Náhrada se hledá výjimečně a spojení", "Chybějícího člena může nahradit učedník někoho z trojice. Jiná náhrada se hledá výjimečně a spojení"],
]

/** Učedník lovce může jít i mimo systém Akademie. */
export const EDITS_3: [string, string, string][] = [
  ["akano3-projekt", "Existují i jiné akreditované cesty, výrazně vzácnější.", "Existují i jiné akreditované cesty, výrazně vzácnější. Lovec si například může vzít učedníka mimo Akademii."],
  ["shidosei", "Škola vztah registruje a dohlíží na jeho dodržování, ale nenařizuje ho ani neorganizuje.", "Vztahy na Akademii škola registruje a dohlíží na jejich dodržování, ale nenařizuje je ani neorganizuje."],
  ["shidosei", "- Trvá do rozvázání svazku nebo do ukončení studia učedníka.", "- Trvá do rozvázání svazku, u studentů nejdéle do ukončení studia učedníka."],
  ["shidosei", "může učedník trojici doplnit.", "může učedník trojici doplnit. Lovec si učedníka může vzít i mimo systém Akademie."],
  ["lovci", "může ji doplnit učedník jednoho ze zbylých dvou.", "může ji doplnit učedník jednoho ze zbylých dvou, i když neprošel Akademií."],
]

/** Řád, význam a role: celý článek nově, po stupních čišiki. */
export const EDITS_4: [string, string, string][] = [
  ["rad-vyznam-role", "# Řád, význam a role\n\nZákladní společenská doktrína Šin Džunkinu. Vyučuje se od základní školy.\n\n> *Každý má své místo. Místo je povinnost. Povinnost je ochrana.*\n\nŘád se nechápe jako omezení svobody, ale jako to, co drží člověka pohromadě. Kdo ví, kam patří a co se od něj čeká, je v bezpečí. Kdo to neví, ohrožuje sebe i ostatní.\n\n---\n\n## Role\n\nKaždý má přidělenou nebo zvolenou roli: v rodině, v týmu, v jednotce, v odboru, v zaměstnání. Role je soubor konkrétních povinností, s jejichž splněním někdo jiný počítá.\n\nZměnit roli lze, ale je to formální úkon. Nikdo v Šin Džunkinu nezůstává mezi rolemi dlouho a stát to nedovolí.\n\n---\n\n## Proč se dbá na to, aby nikdo nezůstal bez místa\n\nČlověk bez práce a postavení je nebezpečný pro okolí, a stát ho proto nenechá bez pomoci.\n\nSlouží k tomu systém podpory, přeřazení a nucené práce. Cizincům připadá tvrdý.\n\n---\n\n## Ikigai\n\nDoktrína uznává vedle vnějšího řádu i **ikigai** (生き甲斐), vlastní vnitřní důvod k existenci.\n\nIkigai se považuje za hodnotnější než přidělená role. Kdo ho má, nepotřebuje, aby ho držel někdo zvenčí.\n\nStát na něj přesto nespoléhá: najde si ho málokdo, drží nespolehlivě a ztrácí se snadno.", "# Řád, význam a role\n\nZákladní společenská doktrína Šin Džunkinu. Vyučuje se od základní školy.\n\n> *Každý má své místo. Místo je povinnost. Povinnost je ochrana.*\n\nKdo ví, kam patří a co se od něj čeká, je v bezpečí. Kdo to neví, ohrožuje sebe i ostatní.\n\n---\n\n## Role\n\nKaždý má přidělenou nebo zvolenou roli: v rodině, v týmu, v jednotce, v odboru, v zaměstnání. Role je soubor konkrétních povinností, s jejichž splněním někdo jiný počítá.\n\nZměnit roli lze, ale je to formální úkon. Nikdo v Šin Džunkinu nezůstává mezi rolemi dlouho a stát to nedovolí.\n\n---\n\n## Když člověk o roli přijde\n\nStát mu najde novou. Slouží k tomu systém podpory, přeřazení a nucené práce. Cizincům připadá tvrdý, Šin Džunkin ho považuje za péči.\n\n:::k3\nČlověk, který ztratí místo, roli a důvod vstávat, se může změnit v monstrum. Přeřazení a nucená práce proto chrání hlavně jeho okolí.\n\nKdo ví o někom, kdo zůstal bez místa, má povinnost to ohlásit.\n:::\n\n---\n\n## Ikigai\n\n**Ikigai** (生き甲斐) je vlastní vnitřní důvod k životu. Podle doktríny ho člověk najde, když svou roli plní dlouho a dobře.\n\n:::k5\nIkigai vzniká i mimo přidělenou roli, například ze vztahu k blízkému člověku. Drží pevněji než role, ale snadno se ztrácí.\n\nKdo o něj přijde, je v ohrožení proměnou. I proto mají lovci zakázané vztahy a rodinu.\n:::\n\n:::k7\nRole drží člověka slaběji než ikigai. Stát ji přesto vynucuje, protože roli lze přidělit každému a ikigai nikomu.\n\nKdo má ikigai mimo svou roli, nepotřebuje, aby ho držel stát. Doktrína proto veřejně učí, že ikigai vzniká jen z role.\n:::"],
]

/** Lovec z historie řádu zůstává v knihovně nejmenovaný. */
export const EDITS_5: [string, string, string][] = [
  ["putujici-svetla", "K historii loveckého řádu patří příběh lovce jménem *Taka*.", "K historii loveckého řádu patří příběh nejmenovaného lovce."],
]
