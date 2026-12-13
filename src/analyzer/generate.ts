import type { Dialect, Table } from '../parser/types'

const MAP: Record<Exclude<Dialect, 'generic'>, Record<string, string>> = {
  tsql: { VARCHAR2: 'VARCHAR', NUMBER: 'DECIMAL', TIMESTAMP: 'DATETIME2', BOOLEAN: 'BIT', TEXT: 'NVARCHAR(MAX)', CLOB: 'NVARCHAR(MAX)' },
  oracle: { INT: 'NUMBER(10)', INTEGER: 'NUMBER(10)', BIGINT: 'NUMBER(19)', VARCHAR: 'VARCHAR2', NVARCHAR: 'NVARCHAR2', DATETIME: 'TIMESTAMP', DECIMAL: 'NUMBER', BOOLEAN: 'NUMBER(1)', BIT: 'NUMBER(1)', TEXT: 'CLOB', FLOAT: 'BINARY_DOUBLE' },
  postgres: { DATETIME: 'TIMESTAMP', NVARCHAR: 'VARCHAR', VARCHAR2: 'VARCHAR', NUMBER: 'NUMERIC', FLOAT: 'DOUBLE PRECISION', BIT: 'BOOLEAN', TINYINT: 'SMALLINT' },
  mysql: { VARCHAR2: 'VARCHAR', NVARCHAR: 'VARCHAR', NUMBER: 'DECIMAL', BOOLEAN: 'TINYINT(1)', BIT: 'TINYINT(1)', CLOB: 'LONGTEXT' },
}
export function mapType(type: string, d: Dialect): string {
  if (d === 'generic') return type
  const m = type.match(/^([A-Z0-9_]+)(\(.*\))?$/); if (!m) return type
  const to = MAP[d][m[1]]; if (!to) return type
  return m[2] && !to.includes('(') ? to + m[2] : to
}

export function generateSQL(tables: Table[], d: Dialect = 'generic'): string {
  return tables.map(t => {
    const lines = t.columns.map(c => `  ${c.name} ${mapType(c.type, d)}${c.nn && !c.pk ? ' NOT NULL' : ''}${c.unique ? ' UNIQUE' : ''}`)
    const pks = t.columns.filter(c => c.pk).map(c => c.name)
    if (pks.length) lines.push(`  PRIMARY KEY (${pks.join(', ')})`)
    t.columns.filter(c => c.fk).forEach(c => lines.push(`  FOREIGN KEY (${c.name}) REFERENCES ${c.fk!.table}(${c.fk!.column})`))
    return `CREATE TABLE ${t.name} (\n${lines.join(',\n')}\n);`
  }).join('\n\n')
}

export function generateMermaid(tables: Table[]): string {
  const out = ['erDiagram']
  tables.forEach(t => {
    out.push(`  ${t.name} {`)
    t.columns.forEach(c => out.push(`    ${c.type.replace(/\(.*\)/, '').toLowerCase()} ${c.name}${c.pk ? ' PK' : c.fk ? ' FK' : ''}`))
    out.push('  }')
  })
  tables.forEach(t => t.columns.filter(c => c.fk).forEach(c =>
    out.push(`  ${c.fk!.table} ${c.unique || c.pk ? '||--o|' : '||--o{'} ${t.name} : "${c.name}"`)))
  return out.join('\n')
}
