import type { Table } from '../parser/types'
export interface Issue { level: 'warn' | 'info'; msg: string }
export function lint(tables: Table[]): Issue[] {
  const r: Issue[] = []; const names = new Set(tables.map(t => t.name.toLowerCase()))
  for (const t of tables) {
    if (!t.columns.some(c => c.pk)) r.push({ level: 'warn', msg: `Bảng ${t.name} chưa có khóa chính.` })
    for (const c of t.columns) {
      if (c.fk) {
        r.push({ level: 'info', msg: `Nên tạo Index trên cột khóa ngoại ${t.name}.${c.name}.` })
        if (!names.has(c.fk.table.toLowerCase())) r.push({ level: 'warn', msg: `${t.name}.${c.name} tham chiếu bảng không tồn tại: ${c.fk.table}.` })
      }
      if (/^(FLOAT|REAL|DOUBLE)/.test(c.type) && /price|amount|total|balance|cost|fee|gia|tien/i.test(c.name))
        r.push({ level: 'info', msg: `Gợi ý đổi ${t.name}.${c.name} từ ${c.type} sang DECIMAL(18,2) cho cột tiền tệ.` })
    }
  }
  return r
}
