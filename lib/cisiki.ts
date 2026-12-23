// Kaichi se ve hře přejmenovalo na čišiki: uprostřed věty s malým č, na začátku věty,
// odstavce nebo odrážky s velkým, v nápisech verzálkami ČIŠIKI. Znaky 階知 (čtení „kaichi“) nahrazuje 知識 (čišiki).
// Vnitřní názvy (kaichi_level, slug system-kaichi) se nemění.

const START = /(^[ \t]*(?:(?:[-*>]|#+|\d+\.)[ \t]+)*|[.!?…][ \t]+)([*_„“"]*)čišiki/gm

export function renameKaichi(text: string): string {
  return text
    .replace(/KAICHI/g, "ČIŠIKI")
    .replace(/Kaichi/g, "čišiki")
    .replace(/階知/g, "知識")
    .replace(START, "$1$2Čišiki")
}
