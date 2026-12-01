// Všechny maily, které aplikace posílá. Text se píše s proměnnými {{jmeno}}
// a jednoduchým formátováním (**tučně**, *kurzíva*, odstavce prázdným řádkem,
// řádek jen s odkazem = tlačítko). Z jednoho zdroje vzniká HTML i textová verze.
// Bez aliasů importů, ať jde testovat přímo přes node --test.

export const MAIL_CONTACT = "akano3@rolling.cz"

export type MailVar = { key: string; label: string; sample: string }
export type MailTemplate = {
  id: string
  label: string
  when: string
  vars: MailVar[]
  subject: string
  body: string
}
export type MailContent = { subject: string; body: string }

export const MAIL_TEMPLATES: MailTemplate[] = [
  {
    id: "prihlaska-potvrzeni",
    label: "Potvrzení přihlášky",
    when: "Hned po odeslání přihlášky z veřejného formuláře.",
    vars: [
      { key: "jmeno", label: "Přezdívka, jinak křestní jméno", sample: "Terka" },
      { key: "odkaz", label: "Tajný odkaz na úpravu přihlášky", sample: "https://akano3.cz/prihlaska/ukazkovy-odkaz-123456" },
      { key: "do", label: "Do kdy jde přihláška upravit", sample: "31. 1. 2027" },
      { key: "kontakt", label: "Kontaktní e-mail", sample: MAIL_CONTACT },
    ],
    subject: "Akano3: přihláška přijata",
    body: `Ahoj {{jmeno}},

tvoji přihlášku na Akano3 jsme dostali.

Upravit ji můžeš tady, do {{do}}:

{{odkaz}}

Odkaz si schovej a nikomu ho neposílej. Kdo ho má, může přihlášku měnit. Když ho ztratíš, napiš na {{kontakt}}.

Akano3`,
  },
  {
    id: "obsazeni-prijeti",
    label: "Oznámení o přijetí",
    when: "Ručně z Přípravy → Hráči, přijatým hráčům s postavou.",
    vars: [
      { key: "jmeno", label: "Přezdívka, jinak křestní jméno", sample: "Terka" },
      { key: "postava", label: "Jméno postavy", sample: "Aiko Takeda" },
      { key: "beh", label: "Běh a jeho termín", sample: "1. běh, 22.–25. července 2027" },
      { key: "odkaz", label: "Tajný odkaz na Kartu hráče (postava, platba, fotka, obsazení)", sample: "https://akano3.cz/karta/ukazkovy-odkaz-123456" },
      { key: "kontakt", label: "Kontaktní e-mail", sample: MAIL_CONTACT },
    ],
    subject: "Akano3: jedeš! Tvoje postava je {{postava}}",
    body: `Ahoj {{jmeno}},

máme radost: na Akano3 jedeš, a to na **{{beh}}**. Tvoje postava je **{{postava}}**.

Na své Kartě hráče uvidíš postavu, stav platby a obsazení celého běhu. Nahraj tam svou fotku, ať tě spoluhráči poznají. Později tam najdeš i odkaz na spis postavy:

{{odkaz}}

Dotazy posílej na {{kontakt}}.

Akano3`,
  },
  {
    id: "upominka",
    label: "Upomínka",
    when: "Ručně z Přípravy → Hráči, přijatým hráčům, kterým něco chybí.",
    vars: [
      { key: "jmeno", label: "Přezdívka, jinak křestní jméno", sample: "Terka" },
      { key: "chybi", label: "Co chybí („zaplatit hru a nahrát fotku“)", sample: "zaplatit hru a nahrát fotku" },
      { key: "odkaz", label: "Tajný odkaz na Kartu hráče", sample: "https://akano3.cz/karta/ukazkovy-odkaz-123456" },
      { key: "kontakt", label: "Kontaktní e-mail", sample: MAIL_CONTACT },
    ],
    subject: "Akano3: ještě ti chybí {{chybi}}",
    body: `Ahoj {{jmeno}},

připomínáme, že před hrou ti ještě zbývá **{{chybi}}**.

Stav platby a nahrání fotky najdeš na své Kartě hráče:

{{odkaz}}

Jestli už je hotovo, nebo něco nejde, napiš na {{kontakt}}.

Akano3`,
  },
  {
    id: "neprijeti",
    label: "Nepřijetí na hru",
    when: "Ručně z Přípravy → Přihlášky, přihláškám ve stavu Náhradník nebo Nejede.",
    vars: [
      { key: "nahradnik", label: "Věta o náhradnickém seznamu podle přihlášky", sample: "Podle tvé přihlášky tě necháváme na náhradnickém seznamu **až do konání hry**. Když se uvolní role, která ti sedí, ozveme se." },
      { key: "kontakt", label: "Kontaktní e-mail", sample: MAIL_CONTACT },
    ],
    subject: "Akano3: tentokrát bez role",
    body: `Ahoj,

díky za přihlášku na Akano3. Zájemců je víc než postav, a tak na tebe tentokrát role bohužel nevyšla.

{{nahradnik}}

Dotazy posílej na {{kontakt}}.

Akano3`,
  },
]

export const findTemplate = (id: string) => MAIL_TEMPLATES.find(t => t.id === id)

/** Dosadí proměnné. Neznámá proměnná zůstane vidět, ať si jí autor všimne. */
export function fillVars(source: string, vars: Record<string, string>): string {
  return source.replace(/\{\{\s*([a-z0-9_]+)\s*\}\}/gi, (whole, key: string) => vars[key] ?? whole)
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")

const URL_RE = /https?:\/\/[^\s<>"]+[^\s<>".,;:!?)]/g
const isLoneUrl = (line: string) => /^https?:\/\/\S+$/.test(line.trim())

// Vizuální manuál (docs/vizualni-manual.md), stejně jako přihláška: okrové tělo
// na rudé ploše, jen pět barev, ostré rohy, bez stínů. Inria Serif na text,
// Inknut Antiqua (jen regular) na hlavičku a tlačítko. Gmail a Outlook webová
// písma nenačtou, tam naskočí Georgia.
const RED = "#72150C", TEAL = "#14797C", OCHRE = "#DDB57E", BLACK = "#060606", WHITE = "#FFFFFF"
const TEXT_FONT = "'Inria Serif',Georgia,serif"
const TITLE_FONT = "'Inknut Antiqua',Georgia,serif"
const FONTS_CSS = "https://fonts.googleapis.com/css2?family=Inknut+Antiqua&family=Inria+Serif:ital,wght@0,400;0,700;1,400&display=swap"

function inlineHtml(line: string): string {
  return escapeHtml(line)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(URL_RE, url => `<a href="${url}" style="color:${BLACK};text-decoration:underline">${url}</a>`)
}

function button(url: string): string {
  const href = escapeHtml(url.trim())
  return `<p style="margin:0 0 10px"><a href="${href}" style="display:inline-block;padding:12px 22px;background:${TEAL};color:${WHITE};text-decoration:none;border-radius:0;font:400 15px/1.3 ${TITLE_FONT}">Otevřít odkaz</a></p>`
    + `<p style="margin:0 0 16px;font-size:13px;color:${BLACK};word-break:break-all">${href}</p>`
}

function header(siteUrl?: string): string {
  const logo = siteUrl
    ? `<img src="${escapeHtml(siteUrl.replace(/\/+$/, ""))}/akano3-kruh.png" alt="" width="40" height="42" style="display:block;border:0">`
    : ""
  return `<table role="presentation" cellpadding="0" cellspacing="0"><tr>`
    + (logo ? `<td style="padding:0 12px 0 0;vertical-align:middle">${logo}</td>` : "")
    + `<td style="vertical-align:middle;font:400 20px/1.3 ${TITLE_FONT};color:${WHITE}">Akano3</td></tr></table>`
}

function bodyHtml(text: string): string {
  return text.trim().split(/\n\s*\n/).map(block =>
    isLoneUrl(block) ? button(block)
      : `<p style="margin:0 0 16px">${block.split("\n").map(inlineHtml).join("<br>")}</p>`,
  ).join("\n")
}

/** Celé HTML mailu (inline styly kvůli poštovním klientům). Logo jen se známou adresou webu. */
export function mailHtml(subject: string, text: string, siteUrl = process.env.NEXT_PUBLIC_SITE_URL): string {
  return `<!doctype html>
<html lang="cs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${escapeHtml(subject)}</title><link href="${FONTS_CSS}" rel="stylesheet"></head>
<body style="margin:0;padding:0;background:${RED}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${RED}"><tr><td align="center" style="padding:20px 12px 28px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px">
<tr><td style="padding:0 0 14px">${header(siteUrl)}</td></tr>
<tr><td style="padding:28px 28px 12px;background:${OCHRE};font:17px/1.55 ${TEXT_FONT};color:${BLACK}">
${bodyHtml(text)}
</td></tr>
<tr><td style="padding:14px 0 0;font:13px/1.5 ${TEXT_FONT};color:${WHITE}">Dotazy: <a href="mailto:${MAIL_CONTACT}" style="color:${WHITE};text-decoration:underline">${MAIL_CONTACT}</a></td></tr>
</table></td></tr></table>
</body></html>`
}

/** Textová verze: bez formátovacích hvězdiček. */
export function mailText(text: string): string {
  return text.trim().replace(/\*\*(.+?)\*\*/g, "$1").replace(/\*(.+?)\*/g, "$1") + "\n"
}

export function renderMail(content: MailContent, vars: Record<string, string>): { subject: string; html: string; text: string } {
  const subject = fillVars(content.subject, vars).replace(/\s+/g, " ").trim()
  const body = fillVars(content.body, vars)
  return { subject, html: mailHtml(subject, body), text: mailText(body) }
}

export const sampleVars = (t: MailTemplate) => Object.fromEntries(t.vars.map(v => [v.key, v.sample]))
