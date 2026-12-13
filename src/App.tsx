import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ReactFlow, Background, Controls, MiniMap, applyNodeChanges, type Node, type Edge, type NodeChange, type Connection } from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import dagre from 'dagre'
import { toPng, toSvg } from 'html-to-image'
import { Download, LayoutGrid, Moon, Sun, Plus, Upload, FileJson } from 'lucide-react'
import TableNode from './canvas/TableNode'
import { parseSQL } from './parser/SQLParser'
import type { Dialect, Table } from './parser/types'
import { generateSQL, generateMermaid } from './analyzer/generate'
import { lint } from './analyzer/linter'
import { SAMPLES } from './samples'

const nodeTypes = { table: TableNode }
const KEY = 'schemaflow.workspace'
const first = Object.values(SAMPLES)[0]

function layout(tables: Table[], edges: Edge[]): Record<string, { x: number; y: number }> {
  const g = new dagre.graphlib.Graph(); g.setGraph({ rankdir: 'LR', nodesep: 40, ranksep: 90 }); g.setDefaultEdgeLabel(() => ({}))
  tables.forEach(t => g.setNode(t.name, { width: 220, height: 40 + t.columns.length * 26 }))
  edges.forEach(e => g.setEdge(e.source, e.target))
  dagre.layout(g)
  const out: Record<string, { x: number; y: number }> = {}
  tables.forEach(t => { const n = g.node(t.name); out[t.name] = { x: n.x - 110, y: n.y - (40 + t.columns.length * 26) / 2 } })
  return out
}
function download(name: string, content: string, mime = 'text/plain') {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([content], { type: mime })); a.download = name; a.click()
}

export default function App() {
  const saved = useMemo(() => { try { return JSON.parse(localStorage.getItem(KEY) || 'null') } catch { return null } }, [])
  const [sql, setSql] = useState<string>(saved?.sql ?? first)
  const [dark, setDark] = useState<boolean>(saved?.dark ?? true)
  const [dialect, setDialect] = useState<Dialect>('generic')
  const [nodes, setNodes] = useState<Node[]>([])
  const [hover, setHover] = useState<string | null>(null)
  const [tab, setTab] = useState<'lint' | 'mermaid'>('lint')
  const flowRef = useRef<HTMLDivElement>(null)
  const tables = useMemo(() => parseSQL(sql), [sql])
  const edges: Edge[] = useMemo(() => tables.flatMap(t => t.columns.filter(c => c.fk).map(c => ({
    id: `${t.name}.${c.name}`, source: t.name, target: c.fk!.table, label: c.unique || c.pk ? '1-1' : '1-N',
    animated: hover === t.name || hover === c.fk!.table, style: { stroke: '#6366f1' }, labelStyle: { fontSize: 10 },
  }))).filter(e => tables.some(t => t.name === e.target)), [tables, hover])
  const related = useMemo(() => {
    if (!hover) return null
    const s = new Set([hover]); edges.forEach(e => { if (e.source === hover) s.add(e.target); if (e.target === hover) s.add(e.source) }); return s
  }, [hover, edges])

  useEffect(() => {
    setNodes(prev => {
      const pos = new Map(prev.map(n => [n.id, n.position])); const need = tables.some(t => !pos.has(t.name))
      const auto = need ? layout(tables, edges) : {}
      return tables.map(t => ({ id: t.name, type: 'table', position: pos.get(t.name) ?? auto[t.name], data: { table: t, dim: false } }))
    })
  }, [tables]) // eslint-disable-line
  const shown = nodes.map(n => ({ ...n, data: { ...n.data, dim: !!related && !related.has(n.id) } }))

  useEffect(() => { localStorage.setItem(KEY, JSON.stringify({ sql, dark })) }, [sql, dark])
  useEffect(() => { document.documentElement.classList.toggle('dark', dark) }, [dark])

  const onNodesChange = useCallback((c: NodeChange[]) => setNodes(n => applyNodeChanges(c, n)), [])
  const mutate = (fn: (t: Table[]) => void) => { const t = structuredClone(tables); fn(t); setSql(generateSQL(t)) }
  const onConnect = (c: Connection) => mutate(ts => {
    const a = ts.find(t => t.name === c.source), b = ts.find(t => t.name === c.target); if (!a || !b || a === b) return
    const pk = b.columns.find(x => x.pk) ?? b.columns[0]; const name = `${b.name.toLowerCase()}_id`
    if (!a.columns.some(x => x.name === name)) a.columns.push({ name, type: pk?.type ?? 'INT', nn: true, fk: { table: b.name, column: pk?.name ?? 'id' } })
  })
  const addTable = () => mutate(ts => { let i = ts.length + 1; while (ts.some(t => t.name === `table_${i}`)) i++; ts.push({ name: `table_${i}`, columns: [{ name: 'id', type: 'INT', pk: true, nn: true }] }) })
  const autoLayout = () => { const p = layout(tables, edges); setNodes(n => n.map(x => ({ ...x, position: p[x.id] ?? x.position }))) }
  const exportImg = async (kind: 'png' | 'svg') => {
    if (!flowRef.current) return
    const f = (n: HTMLElement) => !n.classList?.contains('react-flow__controls') && !n.classList?.contains('react-flow__minimap')
    const url = kind === 'png' ? await toPng(flowRef.current, { pixelRatio: 3, filter: f }) : await toSvg(flowRef.current, { filter: f })
    const a = document.createElement('a'); a.href = url; a.download = `schema.${kind}`; a.click()
  }
  const importJson = (f?: File) => f?.text().then(t => { try { setSql(JSON.parse(t).sql) } catch { alert('File JSON không hợp lệ') } })

  const out = generateSQL(tables, dialect), mermaid = generateMermaid(tables), issues = lint(tables)
  const btn = 'flex items-center gap-1 px-2.5 py-1.5 rounded bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-xs'
  return (
    <div className="h-full flex flex-col bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100">
      <header className="flex flex-wrap items-center gap-2 px-3 py-2 border-b border-slate-200 dark:border-slate-700">
        <b className="text-indigo-500 mr-2">SchemaFlow</b>
        <select className={btn} defaultValue="" onChange={e => e.target.value && setSql(SAMPLES[e.target.value])}>
          <option value="" disabled>Mẫu có sẵn…</option>{Object.keys(SAMPLES).map(k => <option key={k}>{k}</option>)}
        </select>
        <button className={btn} onClick={addTable}><Plus size={14} />Bảng</button>
        <button className={btn} onClick={autoLayout}><LayoutGrid size={14} />Auto-Layout</button>
        <select className={btn} value={dialect} onChange={e => setDialect(e.target.value as Dialect)}>
          <option value="generic">SQL gốc</option><option value="tsql">SQL Server</option><option value="oracle">Oracle</option><option value="postgres">PostgreSQL</option><option value="mysql">MySQL</option>
        </select>
        <button className={btn} onClick={() => exportImg('png')}><Download size={14} />PNG</button>
        <button className={btn} onClick={() => exportImg('svg')}><Download size={14} />SVG</button>
        <button className={btn} onClick={() => download('schema.sql', out)}><Download size={14} />.sql</button>
        <button className={btn} onClick={() => download('schema.mmd', mermaid)}><Download size={14} />Mermaid</button>
        <button className={btn} onClick={() => download('workspace.json', JSON.stringify({ sql }), 'application/json')}><FileJson size={14} />Export</button>
        <label className={btn + ' cursor-pointer'}><Upload size={14} />Import<input type="file" accept=".json" hidden onChange={e => importJson(e.target.files?.[0])} /></label>
        <button className={btn + ' ml-auto'} onClick={() => setDark(!dark)}>{dark ? <Sun size={14} /> : <Moon size={14} />}</button>
      </header>
      <div className="flex flex-1 min-h-0">
        <div className="w-[34%] flex flex-col border-r border-slate-200 dark:border-slate-700">
          <textarea value={sql} onChange={e => setSql(e.target.value)} spellCheck={false}
            className="flex-1 p-3 font-mono text-xs resize-none outline-none bg-white dark:bg-slate-950" />
          <div className="h-[34%] border-t border-slate-200 dark:border-slate-700 flex flex-col min-h-0">
            <div className="flex gap-3 px-3 py-1 text-xs">
              <button className={tab === 'lint' ? 'font-bold text-indigo-500' : ''} onClick={() => setTab('lint')}>Linter ({issues.length})</button>
              <button className={tab === 'mermaid' ? 'font-bold text-indigo-500' : ''} onClick={() => setTab('mermaid')}>Mermaid</button>
            </div>
            <div className="flex-1 overflow-auto px-3 pb-2 text-xs">
              {tab === 'lint' ? (issues.length ? issues.map((i, k) => <p key={k} className={i.level === 'warn' ? 'text-amber-500' : 'text-slate-500 dark:text-slate-400'}>{i.level === 'warn' ? '⚠ ' : '💡 '}{i.msg}</p>) : <p className="text-emerald-500">Không có cảnh báo.</p>)
                : <pre className="font-mono">{mermaid}</pre>}
            </div>
          </div>
        </div>
        <div className="flex-1" ref={flowRef}>
          <ReactFlow nodes={shown} edges={edges} nodeTypes={nodeTypes} onNodesChange={onNodesChange} onConnect={onConnect}
            onNodeMouseEnter={(_, n) => setHover(n.id)} onNodeMouseLeave={() => setHover(null)}
            onEdgeMouseEnter={(_, e) => setHover(e.source)} onEdgeMouseLeave={() => setHover(null)}
            colorMode={dark ? 'dark' : 'light'} fitView minZoom={0.1}>
            <Background /><Controls /><MiniMap pannable zoomable />
          </ReactFlow>
        </div>
      </div>
    </div>
  )
}
