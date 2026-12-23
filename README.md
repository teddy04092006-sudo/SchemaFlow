# SchemaFlow — SQL-to-ERD Studio (EN/VI)

**EN:** Browser-only SQL ⇄ ERD designer. A custom `SQLParser` (balanced-paren scanner → `Table[]` model) feeds React Flow; `dagre` auto-lays out the graph. Canvas edits (add table, connect FK) mutate the model and regenerate SQL. Exports: PNG/SVG, `.sql` (T-SQL/Oracle/PostgreSQL/MySQL), Mermaid `erDiagram`, JSON workspace.

**VI:** Trình thiết kế CSDL chạy hoàn toàn trên trình duyệt. `SQLParser` quét `CREATE TABLE` thành mô hình `Table[]`, React Flow vẽ canvas, `dagre` tự sắp bố cục. Sửa trên canvas sẽ sinh lại SQL.

```mermaid
flowchart LR
  A[SQL editor] --> B[SQLParser] --> C[Table model]
  C --> D[React Flow + dagre]
  C --> E[Linter]
  C --> F[Generator: SQL dialects / Mermaid]
  D -- add table / connect FK --> C
  C -- generateSQL --> A
```

## Run / Chạy
```bash
npm install && npm run dev
npm run build
```
## Deploy
Import the repo into Vercel (`vercel.json` included) / Import repo vào Vercel.

## Architecture Overview

SchemaFlow is a client-side React + TypeScript application powered by Vite, React Flow, and `dagre`:
- **Parser (`src/parser/`)**: Balanced-parenthesis SQL DDL scanner converting `CREATE TABLE` statements into an in-memory `Table[]` graph model.
- **Canvas & Layout**: React Flow renders interactive entity nodes and foreign-key edges with automatic hierarchical layout via `dagre`.
- **Generators & Linters**: Bidirectional code generation to T-SQL, PostgreSQL, MySQL, Oracle SQL, Mermaid `erDiagram`, and JSON workspaces.

### Bidirectional Sync Flow

```mermaid
sequenceDiagram
  participant User
  participant Editor as SQL Editor
  participant Parser as SQLParser
  participant Model as Table[] Model
  participant Canvas as React Flow + dagre
  participant Gen as SQL/Mermaid Generator

  User->>Editor: Edit CREATE TABLE DDL
  Editor->>Parser: parseSQL(sql)
  Parser-->>Model: Table[] + FK edges
  Model->>Canvas: Auto-layout & render nodes
  User->>Canvas: Add table / connect FK
  Canvas->>Model: Mutate Table[]
  Model->>Gen: generateSQL(tables, dialect)
  Gen-->>Editor: Sync updated SQL
```

## Local Setup & Verification

```bash
# 1. Install dependencies
npm install

# 2. Start the Vite development server
npm run dev

# 3. Type-check and build for production
npm run build
```

## Built-in Schema Linter Rules

`src/analyzer/linter.ts` runs real-time checks on the parsed `Table[]` model:
- **Missing Primary Key (`warn`)**: Flags tables without any `PRIMARY KEY` column.
- **Foreign Key Index (`info`)**: Suggests adding an index on foreign-key columns and warns (`warn`) if the referenced target table does not exist in the current schema.
- **Monetary Precision (`info`)**: Recommends `DECIMAL(18,2)` instead of floating-point types (`FLOAT`, `REAL`, `DOUBLE`) for currency-named columns (`price`, `amount`, `total`, `balance`, `cost`, `fee`).
