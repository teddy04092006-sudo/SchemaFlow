import { Handle, Position } from '@xyflow/react'
import { Key, Link2 } from 'lucide-react'
import type { Table } from '../parser/types'

export default function TableNode({ data }: { data: { table: Table; dim: boolean } }) {
  const { table, dim } = data
  return (
    <div className={`min-w-[210px] rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 shadow-lg text-xs transition-opacity ${dim ? 'opacity-30' : ''}`}>
      <Handle type="target" position={Position.Left} />
      <Handle type="source" position={Position.Right} />
      <div className="px-3 py-2 rounded-t-lg bg-indigo-600 text-white font-semibold text-sm">{table.name}</div>
      {table.columns.map(c => (
        <div key={c.name} className="flex items-center gap-2 px-3 py-1 border-t border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200">
          <span className="w-3.5">{c.pk ? <Key size={12} className="text-yellow-500" /> : c.fk ? <Link2 size={12} className="text-sky-500" /> : null}</span>
          <span className="flex-1 font-medium">{c.name}</span>
          <span className="text-slate-500 dark:text-slate-400">{c.type}</span>
          {c.nn && <span className="text-[9px] px-1 rounded bg-slate-200 dark:bg-slate-700">NN</span>}
        </div>
      ))}
    </div>
  )
}
