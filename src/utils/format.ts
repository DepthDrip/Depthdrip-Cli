import Table from 'cli-table3';

export function toTable(rows: Array<Record<string, any>>) {
  const t = new Table({ head: Object.keys(rows[0] || {}) });
  for (const r of rows) t.push(Object.values(r));
  return t.toString();
}

export default { toTable };
