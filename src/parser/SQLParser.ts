import type { Column, Table } from './types'

function splitTop(s: string): string[] {
  const out: string[] = []; let d = 0, cur = ''
  for (const ch of s) {
    if (ch === '(') d++
    if (ch === ')') d--
    if (ch === ',' && d === 0) { out.push(cur.trim()); cur = '' } else cur += ch
  }
  if (cur.trim()) out.push(cur.trim())
  return out
}
const id = (s: string) => s.replace(/[`"\[\]]/g, '').replace(/^\w+\./, '').trim()
const cols = (s: string) => s.split(',').map(id)

export function parseSQL(sql: string): Table[] {
  const src = sql.replace(/--.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '')
  const tables: Table[] = []
  const re = /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?([\w."`\[\]]+)\s*\(/gi
  let m: RegExpExecArray | null
  while ((m = re.exec(src))) {
    let i = re.lastIndex, d = 1
    while (i < src.length && d > 0) { if (src[i] === '(') d++; else if (src[i] === ')') d--; i++ }
    const body = src.slice(re.lastIndex, i - 1)
    const t: Table = { name: id(m[1]), columns: [] }
    const find = (n: string) => t.columns.find(c => c.name.toLowerCase() === n.toLowerCase())
    for (const raw of splitTop(body)) {
      const p = raw.replace(/^CONSTRAINT\s+\S+\s+/i, '')
      let x: RegExpMatchArray | null
      if ((x = p.match(/^PRIMARY\s+KEY\s*\(([^)]+)\)/i))) { cols(x[1]).forEach(c => { const col = find(c); if (col) { col.pk = true; col.nn = true } }); continue }
      if ((x = p.match(/^FOREIGN\s+KEY\s*\(([^)]+)\)\s*REFERENCES\s+([\w."`\[\]]+)\s*\(([^)]+)\)/i))) {
        const c = find(id(x[1])); if (c) c.fk = { table: id(x[2]), column: id(x[3]) }; continue }
      if ((x = p.match(/^UNIQUE\s*\(([^)]+)\)/i))) { cols(x[1]).forEach(c => { const col = find(c); if (col) col.unique = true }); continue }
      if (/^(KEY|INDEX|CHECK)\b/i.test(p)) continue
      const cm = p.match(/^([`"\[]?[\w]+[`"\]]?)\s+([A-Za-z0-9_]+(?:\s*\([^)]*\))?)(.*)$/s)
      if (!cm) continue
      const rest = cm[3]
      const col: Column = { name: id(cm[1]), type: cm[2].replace(/\s+/g, '').toUpperCase() }
      if (/PRIMARY\s+KEY/i.test(rest)) { col.pk = true; col.nn = true }
      if (/NOT\s+NULL/i.test(rest)) col.nn = true
      if (/\bUNIQUE\b/i.test(rest)) col.unique = true
      if ((x = rest.match(/REFERENCES\s+([\w."`\[\]]+)\s*\(([^)]+)\)/i))) col.fk = { table: id(x[1]), column: id(x[2]) }
      t.columns.push(col)
    }
    tables.push(t)
  }
  return tables
}
