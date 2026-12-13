export interface Column { name: string; type: string; pk?: boolean; nn?: boolean; unique?: boolean; fk?: { table: string; column: string } }
export interface Table { name: string; columns: Column[] }
export type Dialect = 'generic' | 'tsql' | 'oracle' | 'postgres' | 'mysql'
