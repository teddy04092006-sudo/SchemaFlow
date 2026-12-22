import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { lint } from '../src/analyzer/linter.ts';
import type { Table } from '../src/parser/types.ts';

describe('lint', () => {
  it('warns when a table has no primary key', () => {
    const tables: Table[] = [
      { name: 'logs', columns: [{ name: 'message', type: 'TEXT' }] },
    ];
    const issues = lint(tables);
    assert.ok(issues.some((i) => i.level === 'warn' && i.msg.includes('logs')));
  });

  it('reports FK index suggestion and warns on missing target table', () => {
    const tables: Table[] = [
      {
        name: 'orders',
        columns: [
          { name: 'id', type: 'INT', pk: true, nn: true },
          { name: 'user_id', type: 'INT', fk: { table: 'users', column: 'id' } },
        ],
      },
    ];
    const issues = lint(tables);
    assert.ok(issues.some((i) => i.level === 'info' && i.msg.includes('orders.user_id')));
    assert.ok(issues.some((i) => i.level === 'warn' && i.msg.includes('users')));
  });

  it('suggests DECIMAL(18,2) for floating-point monetary columns', () => {
    const tables: Table[] = [
      {
        name: 'products',
        columns: [
          { name: 'id', type: 'INT', pk: true, nn: true },
          { name: 'price', type: 'FLOAT' },
        ],
      },
    ];
    const issues = lint(tables);
    assert.ok(issues.some((i) => i.level === 'info' && i.msg.includes('DECIMAL(18,2)')));
  });
});
