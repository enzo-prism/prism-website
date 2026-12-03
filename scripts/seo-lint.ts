import fs from "fs"
import path from "path"
import { isRouteIndexable } from "../lib/seo/search-visibility.ts"
import { TITLE_MAX_LENGTH } from "../lib/seo/rules.ts"

type InventoryRow = Record<string, string>

type Finding = {
  code: string
  detail: string
}

const ROOT = process.cwd()
const INVENTORY_CSV = path.join(ROOT, "seo", "inventory.csv")
const ROBOTS_FILE = path.join(ROOT, "app", "robots.ts")

function parseCsv(content: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let field = ""
  let inQuotes = false

  for (let i = 0; i < content.length; i += 1) {
    const char = content[i]
    const next = content[i + 1]

    if (inQuotes) {
      if (char === '"' && next === '"') {
        field += '"'
        i += 1
      } else if (char === '"') {
        inQuotes = false
      } else {
        field += char
      }
      continue
    }

    if (char === '"') {
      inQuotes = true
      continue
    }

    if (char === ",") {
      row.push(field)
      field = ""
      continue
    }

    if (char === "\n") {
      row.push(field)
      rows.push(row)
      row = []
      field = ""
      continue
    }

    if (char === "\r") continue

    field += char
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field)
    rows.push(row)
  }

  return rows
}

function readInventory(): InventoryRow[] {
  if (!fs.existsSync(INVENTORY_CSV)) {
    throw new Error(`Missing inventory file: ${INVENTORY_CSV}. Run pnpm seo:inventory first.`)
  }

  const csv = fs.readFileSync(INVENTORY_CSV, "utf8")
  const rows = parseCsv(csv)
  if (rows.length < 2) return []

  const header = rows[0]
  return rows.slice(1).map((values) => {
    const record: InventoryRow = {}
    header.forEach((column, idx) => {
      record[column] = values[idx] ?? ""
    })
    return record
  })
}

function countBrandSuffixes(title: string) {
  return (title.match(/\|\s*Prism/gi) || []).length
}

function hasValidBranding(title: string) {
  const trimmed = title.trim()
  const suffixCount = countBrandSuffixes(trimmed)
  return suffixCount === 1 || (suffixCount === 0 && /^Prism(?:\s|$)/i.test(trimmed))
}

function extractDisallowRules(sourceText: string): string[] {
  const disallows: string[] = []
  const regex = /disallow:\s*\[([\s\S]*?)\]/g
  let match = regex.exec(sourceText)
  while (match) {
    const items = Array.from(match[1].matchAll(/"([^"]+)"/g)).map((hit) => hit[1])
    disallows.push(...items)
    match = regex.exec(sourceText)
  }
  return Array.from(new Set(disallows))
}

function isExcludedBySitemap(row: InventoryRow) {
  return row.robots === "noindex" && !isRouteIndexable(row.route)
}

function lint() {
  const rows = readInventory()
  const findings: Finding[] = []

  if (rows.length === 0) {
    findings.push({ code: "inventory_empty", detail: "Inventory has no rows." })
  }

  const indexable = rows.filter((row) => row.indexability_class === "indexable")

  rows.forEach((row) => {
    const finalTitle = row.final_title ?? ""
    const description = row.meta_description ?? ""
    const canonical = row.canonical ?? ""

    if (!finalTitle.trim()) {
      findings.push({ code: "missing_final_title", detail: row.route })
    }
    if (!description.trim()) {
      findings.push({ code: "missing_description", detail: row.route })
    }
    if (!canonical.trim()) {
      findings.push({ code: "missing_canonical", detail: row.route })
    }
  })

  indexable.forEach((row) => {
    const finalTitle = row.final_title ?? ""
    if (!hasValidBranding(finalTitle)) {
      findings.push({
        code: "invalid_branding",
        detail: `${row.route} (${finalTitle})`,
      })
    }
    if (finalTitle.length > TITLE_MAX_LENGTH) {
      findings.push({
        code: "title_too_long",
        detail: `${row.route} (${finalTitle.length} chars > ${TITLE_MAX_LENGTH}: ${finalTitle})`,
      })
    }
    const stemBeforeBrand = finalTitle.replace(/\s*\|\s*Prism\s*$/i, "").trim()
    if (
      /\b(?:for|to|of|in|on|with|and|or|the|a|an|small|local|30-day|sell)\s*$/i.test(
        stemBeforeBrand,
      )
    ) {
      findings.push({
        code: "dangling_or_truncated_title",
        detail: `${row.route} (${finalTitle})`,
      })
    }
  })

  const titleGroups = new Map<string, string[]>()
  indexable.forEach((row) => {
    const key = (row.final_title ?? "").trim()
    if (!key) return
    const items = titleGroups.get(key) ?? []
    items.push(row.route)
    titleGroups.set(key, items)
  })
  titleGroups.forEach((routes, title) => {
    if (routes.length > 1) {
      findings.push({
        code: "duplicate_final_title",
        detail: `${title} => ${routes.join(", ")}`,
      })
    }
  })

  const descriptionGroups = new Map<string, string[]>()
  indexable.forEach((row) => {
    const key = (row.meta_description ?? "").trim()
    if (!key) return
    const items = descriptionGroups.get(key) ?? []
    items.push(row.route)
    descriptionGroups.set(key, items)
  })
  descriptionGroups.forEach((routes, description) => {
    if (routes.length > 1) {
      findings.push({
        code: "duplicate_description",
        detail: `${description.slice(0, 120)} => ${routes.join(", ")}`,
      })
    }
  })

  const robotsText = fs.readFileSync(ROBOTS_FILE, "utf8")
  const disallowRules = extractDisallowRules(robotsText)

  const utilityNoindex = rows.filter((row) => row.indexability_class === "utility_noindex")
  utilityNoindex.forEach((row) => {
    if (!isExcludedBySitemap(row)) {
      findings.push({
        code: "noindex_missing_from_sitemap_exclusions",
        detail: row.route,
      })
    }

    const blocked = disallowRules.some((rule) => {
      if (rule === "/") return true
      return row.route === rule || row.route.startsWith(`${rule}/`)
    })

    if (blocked) {
      findings.push({
        code: "noindex_blocked_by_robots_disallow",
        detail: row.route,
      })
    }
  })

  if (findings.length > 0) {
    console.error(`❌ SEO lint failed with ${findings.length} finding(s).`)
    findings.forEach((finding) => {
      console.error(`- [${finding.code}] ${finding.detail}`)
    })
    process.exit(1)
  }

  console.log(`✅ SEO lint passed (${rows.length} routes checked).`)
}

lint()
