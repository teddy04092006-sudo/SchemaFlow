import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { parseSQL } from '../src/parser/SQLParser.ts';

describe('parseSQL', () => {
  it('parses basic CREATE TABLE with primary key and NOT NULL columns', () => {
    const sql = `
      CREATE TABLE users (
        id INT PRIMARY KEY,
        email VARCHAR(255) NOT NULL UNIQUE,
        bio TEXT
      );
    `;
    const tables = parseSQL(sql);
    assert.equal(tables.length, 1);
    assert.equal(tables[0].name, 'users');
    assert.equal(tables[0].columns.length, 3);
    assert.deepEqual(tables[0].columns[0], { name: 'id', type: 'INT', pk: true, nn: true });
    assert.deepEqual(tables[0].columns[1], { name: 'email', type: 'VARCHAR(255)', nn: true, unique: true });
    assert.deepEqual(tables[0].columns[2], { name: 'bio', type: 'TEXT' });
  });

  it('parses table-level PRIMARY KEY and FOREIGN KEY constraints', () => {
    const sql = `
      CREATE TABLE IF NOT EXISTS orders (
        order_id BIGINT,
        user_id INT NOT NULL,
        PRIMARY KEY (order_id),
        CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users (id)
      );
    `;
    const tables = parseSQL(sql);
    assert.equal(tables.length, 1);
    assert.equal(tables[0].name, 'orders');
    assert.equal(tables[0].columns[0].pk, true);
    assert.equal(tables[0].columns[0].nn, true);
    assert.deepEqual(tables[0].columns[1].fk, { table: 'users', column: 'id' });
  });

  it('strips single-line and block SQL comments', () => {
    const sql = `
      -- user accounts table
      CREATE TABLE /* inline comment */ accounts (
        id INT PRIMARY KEY -- pk
      );
    `;
    const tables = parseSQL(sql);
    assert.equal(tables.length, 1);
    assert.equal(tables[0].name, 'accounts');
    assert.equal(tables[0].columns[0].name, 'id');
  });
});
