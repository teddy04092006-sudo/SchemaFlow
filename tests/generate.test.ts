import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mapType, generateSQL, generateMermaid } from '../src/analyzer/generate.ts';
import type { Table } from '../src/parser/types.ts';

const sampleTables: Table[] = [
  {
    name: 'users',
    columns: [
      { name: 'id', type: 'INT', pk: true, nn: true },
      { name: 'email', type: 'NVARCHAR(120)', nn: true, unique: true },
    ],
  },
  {
    name: 'orders',
    columns: [
      { name: 'id', type: 'INT', pk: true, nn: true },
      { name: 'user_id', type: 'INT', nn: true, fk: { table: 'users', column: 'id' } },
      { name: 'active', type: 'BOOLEAN' },
    ],
  },
];

describe('generate', () => {
  it('maps column types across SQL dialects', () => {
    assert.equal(mapType('INT', 'generic'), 'INT');
    assert.equal(mapType('INT', 'oracle'), 'NUMBER(10)');
    assert.equal(mapType('BOOLEAN', 'mysql'), 'TINYINT(1)');
    assert.equal(mapType('NVARCHAR(120)', 'postgres'), 'VARCHAR(120)');
  });

  it('generates dialect-specific CREATE TABLE SQL with PK and FK', () => {
    const pgSql = generateSQL(sampleTables, 'postgres');
    assert.match(pgSql, /CREATE TABLE users/);
    assert.match(pgSql, /email VARCHAR\(120\) NOT NULL UNIQUE/);
    assert.match(pgSql, /PRIMARY KEY \(id\)/);
    assert.match(pgSql, /FOREIGN KEY \(user_id\) REFERENCES users\(id\)/);
  });

  it('generates valid Mermaid erDiagram output', () => {
    const mermaid = generateMermaid(sampleTables);
    assert.ok(mermaid.startsWith('erDiagram'));
    assert.match(mermaid, /int id PK/);
    assert.match(mermaid, /users \|\|--o\{ orders : "user_id"/);
  });
});
