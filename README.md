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
