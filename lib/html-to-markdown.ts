import TurndownService from "turndown"

/**
 * Server-side conversion of a rendered Prism page into markdown for the
 * `/<path>.md` copies (lib/seo/markdown-routes.ts). Keeps the page's
 * `<main>` content, drops scripts, styles, icons, and anything hidden from
 * readers, and makes links absolute. Turndown parses HTML strings on its own
 * in Node, so no DOM library is needed.
 */

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
}

export function decodeEntities(value: string): string {
  return value.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, code: string) => {
    if (code[0] === "#") {
      const point =
        code[1].toLowerCase() === "x"
          ? Number.parseInt(code.slice(2), 16)
          : Number.parseInt(code.slice(1), 10)
      return Number.isFinite(point) ? String.fromCodePoint(point) : match
    }
    return ENTITIES[code.toLowerCase()] ?? match
  })
}

/** The inner HTML of the page's first `<main>`, or its `<body>`. */
export function extractMainHtml(html: string): string {
  const main = /<main\b[^>]*>([\s\S]*)<\/main>/i.exec(html)
  if (main) return main[1]
  const body = /<body\b[^>]*>([\s\S]*)<\/body>/i.exec(html)
  return body ? body[1] : html
}

function readTitle(html: string): string | null {
  const match = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)
  return match ? decodeEntities(match[1]).trim() : null
}

function readMetaDescription(html: string): string | null {
  const tag = /<meta\b[^>]*name=["']description["'][^>]*>/i.exec(html)?.[0]
  const content = tag ? /content=["']([^"']*)["']/i.exec(tag)?.[1] : null
  return content ? decodeEntities(content).trim() : null
}

function absolute(value: string | null, baseUrl: string): string | null {
  if (!value) return null
  const trimmed = value.trim()
  if (!trimmed || /^(javascript|data):/i.test(trimmed)) return null
  try {
    return new URL(trimmed, baseUrl).toString()
  } catch {
    return null
  }
}

function isInsideTableCell(node: HTMLElement): boolean {
  let parent = node.parentNode as HTMLElement | null
  while (parent && parent.nodeType === 1) {
    const tag = parent.nodeName.toUpperCase()
    if (tag === "TH" || tag === "TD" || tag === "CAPTION") return true
    if (tag === "TABLE" || tag === "MAIN" || tag === "BODY") return false
    parent = parent.parentNode as HTMLElement | null
  }
  return false
}

function isHidden(node: HTMLElement): boolean {
  if (node.nodeType !== 1) return false
  if (node.getAttribute("aria-hidden") === "true") return true
  if (node.hasAttribute("hidden")) return true
  const className = node.getAttribute("class") ?? ""
  if (/(^|\s)sr-only(\s|$)/.test(className)) {
    // Keep screen-reader-only labels inside data tables (column headers,
    // visual status cells, and captions like the AEO question map) so agents
    // receive the same structured data screen readers get.
    return !isInsideTableCell(node)
  }
  return false
}

/** Extract accessible text from a table cell, preserving sr-only labels while skipping aria-hidden icons. */
function extractCellText(node: HTMLElement): string {
  const parts: string[] = []
  const walk = (current: Node) => {
    if (current.nodeType === 3) {
      const text = (current.nodeValue ?? "").replace(/\s+/g, " ")
      if (text.trim()) parts.push(text.trim())
      return
    }
    if (current.nodeType !== 1) return
    const el = current as HTMLElement
    const tag = el.nodeName.toUpperCase()
    if (
      tag === "SCRIPT" ||
      tag === "STYLE" ||
      tag === "SVG" ||
      el.getAttribute("aria-hidden") === "true" ||
      el.hasAttribute("hidden")
    ) {
      return
    }
    for (let i = 0; i < el.childNodes.length; i += 1) {
      walk(el.childNodes[i])
    }
  }
  walk(node)
  return parts
    .join(" ")
    .replace(/\s+/g, " ")
    .replace(/\|/g, "\\|")
    .trim()
}

function renderTableMarkdown(table: HTMLElement): string {
  const captionEl = Array.from(table.childNodes).find(
    (child) => child.nodeType === 1 && (child as HTMLElement).nodeName.toUpperCase() === "CAPTION",
  ) as HTMLElement | undefined
  const caption = captionEl ? extractCellText(captionEl) : ""

  const rows: string[][] = []
  const collectRows = (container: HTMLElement) => {
    for (let i = 0; i < container.childNodes.length; i += 1) {
      const child = container.childNodes[i]
      if (child.nodeType !== 1) continue
      const el = child as HTMLElement
      const tag = el.nodeName.toUpperCase()
      if (tag === "THEAD" || tag === "TBODY" || tag === "TFOOT") {
        collectRows(el)
      } else if (tag === "TR") {
        const cells: string[] = []
        for (let j = 0; j < el.childNodes.length; j += 1) {
          const cell = el.childNodes[j]
          if (cell.nodeType !== 1) continue
          const cellTag = (cell as HTMLElement).nodeName.toUpperCase()
          if (cellTag === "TH" || cellTag === "TD") {
            cells.push(extractCellText(cell as HTMLElement))
          }
        }
        if (cells.some((c) => c.length > 0)) {
          rows.push(cells)
        }
      }
    }
  }
  collectRows(table)

  if (rows.length === 0) return ""

  const columnCount = Math.max(...rows.map((r) => r.length))
  const padRow = (row: string[]) =>
    Array.from({ length: columnCount }, (_, i) => row[i] ?? "")

  const header = padRow(rows[0])
  const separator = Array.from({ length: columnCount }, () => "---")
  const bodyRows = rows.slice(1).map(padRow)

  const lines: string[] = []
  if (caption) {
    lines.push(`*${caption}*`, "")
  }
  lines.push(`| ${header.join(" | ")} |`)
  lines.push(`| ${separator.join(" | ")} |`)
  for (const row of bodyRows) {
    lines.push(`| ${row.join(" | ")} |`)
  }
  return `\n\n${lines.join("\n")}\n\n`
}

/**
 * Prevent flex/grid inline siblings (`</span><span>`, `</a><a>`, `</span>text`)
 * from gluing words together when CSS layout gaps are stripped.
 */
function separateAdjacentInlineElements(html: string): string {
  return html
    .replace(/<\/(span|strong|em|b|i|a|code|time|small|label)>(?=<(?:span|strong|em|b|i|a|code|time|small|label)\b)/gi, "</$1> ")
    .replace(/<\/span>(?=[A-Za-z0-9])/gi, "</span> ")
}

function buildTurndown(baseUrl: string): TurndownService {
  const turndown = new TurndownService({
    headingStyle: "atx",
    codeBlockStyle: "fenced",
    bulletListMarker: "-",
    emDelimiter: "*",
    strongDelimiter: "**",
    blankReplacement: (_content, node) => {
      if (node.nodeType === 1) {
        const el = node as HTMLElement
        if (
          !isHidden(el) &&
          el.getAttribute("role") === "img" &&
          Boolean((el.getAttribute("aria-label") ?? "").trim())
        ) {
          return `\n- ${(el.getAttribute("aria-label") ?? "").trim()}\n`
        }
      }
      return (node as { isBlock?: boolean }).isBlock ? "\n\n" : ""
    },
  })

  const DROPPED = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE", "SVG", "CANVAS", "FORM"])
  turndown.remove((node) => DROPPED.has(node.nodeName.toUpperCase()))

  turndown.addRule("absoluteLinks", {
    filter: (node) => node.nodeName === "A" && Boolean((node as HTMLElement).getAttribute("href")),
    replacement: (content, node) => {
      const label = content.replace(/\s+/g, " ").trim()
      const href = absolute((node as HTMLElement).getAttribute("href"), baseUrl)
      if (!href) return label
      return label ? `[${label}](${href})` : ""
    },
  })

  turndown.addRule("images", {
    filter: "img",
    replacement: (_content, node) => {
      const element = node as HTMLElement
      const src = absolute(element.getAttribute("src"), baseUrl)
      const alt = (element.getAttribute("alt") ?? "").replace(/\s+/g, " ").trim()
      // Decorative images (empty alt) and inline data URIs add nothing.
      return src && alt ? `![${alt}](${src})` : ""
    },
  })

  turndown.addRule("media", {
    filter: ["iframe", "video"],
    replacement: (_content, node) => {
      const element = node as HTMLElement
      const src =
        absolute(element.getAttribute("src"), baseUrl) ??
        absolute(element.querySelector?.("source")?.getAttribute("src") ?? null, baseUrl)
      if (!src) return ""
      const title = element.getAttribute("title") || element.getAttribute("aria-label") || "Video"
      return `\n\n[${title.trim()}](${src})\n\n`
    },
  })

  turndown.addRule("tables", {
    filter: "table",
    replacement: (_content, node) => renderTableMarkdown(node as HTMLElement),
  })

  turndown.addRule("ariaImgLabel", {
    filter: (node) => {
      if (node.nodeType !== 1) return false
      const el = node as HTMLElement
      return (
        el.getAttribute("role") === "img" &&
        Boolean((el.getAttribute("aria-label") ?? "").trim())
      )
    },
    replacement: (content, node) => {
      const text = content.replace(/\s+/g, " ").trim()
      if (text) return text
      const label = ((node as HTMLElement).getAttribute("aria-label") ?? "").trim()
      return label ? `\n- ${label}\n` : ""
    },
  })

  turndown.addRule("emptyListItem", {
    filter: (node) => node.nodeName === "LI",
    replacement: (content, node, options) => {
      const cleaned = content
        .replace(/^\n+/, "")
        .replace(/\n+$/, "\n")
        .replace(/\n/gm, "\n    ")
      if (!cleaned.trim()) return ""
      const parent = node.parentNode as HTMLElement | null
      let prefix = `${options.bulletListMarker} `
      if (parent && parent.nodeName === "OL") {
        const start = parent.getAttribute("start")
        const index = Array.prototype.indexOf.call(parent.children, node)
        prefix = `${start ? Number(start) + index : index + 1}. `
      }
      return `${prefix}${cleaned}${node.nextSibling && !/\n$/.test(cleaned) ? "\n" : ""}`
    },
  })

  // Animated stats contain separate display and screen-reader copies.
  turndown.addRule("statValue", {
    filter: (node) => node.hasAttribute("data-stat-value"),
    replacement: (_content, node) => ` ${(node as HTMLElement).getAttribute("data-stat-value")} `,
  })

  turndown.addRule("buttons", {
    filter: "button",
    replacement: (content) => {
      const label = content.replace(/\s+/g, " ").trim()
      return label ? ` ${label} ` : ""
    },
  })

  // Added last so it is checked first (turndown tries the newest rule
  // first): hidden nodes are dropped whatever their tag.
  turndown.addRule("hidden", {
    filter: (node) => isHidden(node as HTMLElement),
    replacement: () => "",
  })

  return turndown
}

export type PageMarkdownInput = {
  html: string
  /** Canonical URL of the HTML page (links resolve against it). */
  url: string
}

/** A markdown document for one rendered page. */
export function htmlPageToMarkdown({ html, url }: PageMarkdownInput): string {
  const title = readTitle(html) ?? "Prism"
  const description = readMetaDescription(html)
  const body = buildTurndown(url)
    .turndown(separateAdjacentInlineElements(extractMainHtml(html)))
    // Turndown pads list markers ("-   item"); one space reads better.
    .replace(/^(\s*)(-|\d+\.) {2,}/gm, "$1$2 ")
    // Trim single stray leading space before top-level bullets from inline spacing.
    .replace(/^ (- )/gm, "$1")
    // Drop any empty list bullets that survive decorative-only items.
    .replace(/^\s*-\s*$/gm, "")
    // Separate adjacent markdown links produced by side-by-side CTA buttons.
    .replace(/\]\(([^)]+)\)\[/g, "]($1) · [")
    // A stray space from inline whitespace before a block (" ![img]").
    .replace(/^ (?=[^\s\-\d])/gm, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()

  const header = [`# ${title}`, ""]
  if (description) header.push(`> ${description}`, "")
  header.push(
    `Source: ${url}`,
    "",
    "This is the markdown copy of the page above, for AI assistants and agents. Prism's company facts are at https://www.design-prism.com/ai-data.json and the reading guide is at https://www.design-prism.com/llms.txt.",
    "",
    "---",
    "",
  )
  return `${header.join("\n")}${body}\n`
}
