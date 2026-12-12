import { useState } from 'react'
import { AgSelect, type Row } from 'ag-select-react'
import 'ag-select-react/style.css'

const tableRows: Row[] = [
  { id: '1', label: 'Alpha', group: 'A', qty: 12 },
  { id: '2', label: 'Beta', group: 'B', qty: 5 },
  { id: '3', label: 'Gamma', group: 'A', qty: 23 },
  { id: '4', label: 'Delta', group: 'C', qty: 8 },
  { id: '5', label: 'Epsilon', group: 'B', qty: 17 },
  { id: '6', label: 'Zeta', group: 'C', qty: 2 },
]

const tableColumns = [
  { field: 'id', headerName: 'ID', width: 80 },
  { field: 'label', headerName: 'Name', flex: 1 },
  { field: 'group', headerName: 'Group', width: 100 },
  { field: 'qty', headerName: 'Qty', width: 90 },
]

const allUsers: Row[] = Array.from({ length: 23 }, (_, i) => ({
  id: String(i + 1),
  label: `User ${String(i + 1).padStart(2, '0')}`,
  role: i % 3 === 0 ? 'Admin' : i % 3 === 1 ? 'Editor' : 'Viewer',
}))

// no single id field: dept+code together identify a row
const compositeRows: Row[] = [
  { dept: 'A', code: 'x1', label: 'Alpha (A/x1)' },
  { dept: 'A', code: 'x2', label: 'Alpha (A/x2)' },
  { dept: 'B', code: 'x1', label: 'Beta (B/x1)' },
  { dept: 'B', code: 'x2', label: 'Beta (B/x2)' },
]

/** Mock server: 800ms latency, filters label/role by keyword. */
const loadUsers = (keyword: string): Promise<Row[]> =>
  new Promise((resolve) => {
    setTimeout(() => {
      const kw = keyword.trim().toLowerCase()
      resolve(
        kw
          ? allUsers.filter(
              (u) =>
                String(u.label).toLowerCase().includes(kw) ||
                String(u.role).toLowerCase().includes(kw),
            )
          : allUsers,
      )
    }, 800)
  })

function Section(props: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section style={{ marginBottom: 32 }}>
      <h2 style={{ margin: '0 0 4px', fontSize: 17 }}>{props.title}</h2>
      {props.hint && (
        <p style={{ margin: '0 0 10px', fontSize: 13, color: '#667085' }}>{props.hint}</p>
      )}
      {props.children}
    </section>
  )
}

export default function App() {
  const [multiValue, setMultiValue] = useState<string[]>(['1', '3'])
  const [rowValue, setRowValue] = useState<Row[]>([tableRows[1]])
  const [compositeValue, setCompositeValue] = useState<string[]>(['A/x1'])

  return (
    <main
      style={{
        padding: 40,
        fontFamily: 'system-ui, sans-serif',
        color: '#101828',
        background: '#fff',
        minHeight: '100vh',
      }}
    >
      <h1>ag-select-react · feature playground</h1>

      <Section
        title="1 · Simple value dropdown"
        hint="options mode: no column setup, no grid header, single select, clearable."
      >
        <AgSelect
          options={['React', 'Vue', 'Svelte', 'Solid', 'Angular']}
          placeholder="Pick a framework…"
          width={260}
        />
      </Section>

      <Section
        title="2 · Table dropdown (single)"
        hint="Header shown, popover width matches the trigger by default."
      >
        <AgSelect rowData={tableRows} columnDefs={tableColumns} width={360} placeholder="Pick a row…" />
      </Section>

      <Section
        title="3 · Table dropdown (multiple)"
        hint="Checkboxes, select-all, selected/total counts, removable chips (max 2 rows), clear button."
      >
        <AgSelect
          rowData={tableRows}
          columnDefs={tableColumns}
          multiple
          value={multiValue}
          onChange={(v) => setMultiValue(v as string[])}
          width={420}
          maxRows={2}
          placeholder="Pick rows…"
        />
        <pre style={{ margin: '10px 0 0', fontSize: 12.5, color: '#475467' }}>
          value = {JSON.stringify(multiValue)}
        </pre>
      </Section>

      <Section
        title="4 · Lazy loading + server-side search"
        hint="Rows load on open (800ms mock latency) with a loading spinner; search re-queries the server."
      >
        <AgSelect
          loadOptions={loadUsers}
          columnDefs={[
            { field: 'label', headerName: 'User', flex: 1 },
            { field: 'role', headerName: 'Role', width: 110 },
          ]}
          multiple
          width={400}
          placeholder="Pick users…"
        />
      </Section>

      <Section
        title="5 · Panel & layout control"
        hint="Width: percentage CSS value + block layout. Popover: fixed 640px wide, 180px high."
      >
        <AgSelect
          rowData={tableRows}
          columnDefs={tableColumns}
          width="100%"
          panelWidth={640}
          panelHeight={180}
          placeholder="Full-width trigger, fixed-size panel…"
        />
      </Section>

      <Section
        title="6 · Value contract (valueType)"
        hint="valueType='row' binds full row objects instead of keys. Default is 'key'."
      >
        <AgSelect
          rowData={tableRows}
          columnDefs={tableColumns}
          multiple
          valueType="row"
          value={rowValue}
          onChange={(v) => setRowValue(v as Row[])}
          width={420}
          placeholder="Pick rows…"
        />
        <pre style={{ margin: '10px 0 0', fontSize: 12.5, color: '#475467' }}>
          value = {JSON.stringify(rowValue)}
        </pre>
      </Section>

      <Section
        title="7 · Custom selected display (renderLabel)"
        hint="Compose rich trigger/chips text from complex rows. Grid rows keep columnDefs rendering."
      >
        <AgSelect
          rowData={tableRows}
          columnDefs={tableColumns}
          multiple
          defaultValue={['2', '4']}
          width={420}
          placeholder="Pick rows…"
          renderLabel={(row) => (
            <>
              <span style={{ fontWeight: 600 }}>{String(row.label)}</span>
              <span style={{ color: '#98a2b3' }}>
                {' '}
                #{String(row.id)} · {String(row.group)}
              </span>
            </>
          )}
        />
      </Section>

      <Section
        title="8 · i18n labels"
        hint="All visible texts are props: searchPlaceholder, selectAllText, countText, emptyText, loadingText."
      >
        <AgSelect
          rowData={tableRows}
          columnDefs={tableColumns}
          multiple
          defaultValue={['1', '2', '3']}
          width={420}
          placeholder="请选择…"
          searchPlaceholder="搜索关键字…"
          selectAllText="全选"
          countText="已选 {selected} / 共 {total}"
          loadingText="加载中…"
          emptyText="无匹配结果"
        />
      </Section>

      <Section
        title="9 · Lazy loading + local search (searchMode)"
        hint="searchMode='local': loads once per open, then typing filters locally — no loading flash."
      >
        <AgSelect
          loadOptions={loadUsers}
          columnDefs={[
            { field: 'label', headerName: 'User', flex: 1 },
            { field: 'role', headerName: 'Role', width: 110 },
          ]}
          searchMode="local"
          multiple
          width={400}
          placeholder="Pick users…"
        />
      </Section>

      <Section
        title="10 · Custom search filter (searchFilter)"
        hint="Only the Name column is searched here: try 'admin' (no match) vs 'user 03'."
      >
        <AgSelect
          loadOptions={loadUsers}
          searchMode="local"
          searchFilter={(row, kw) =>
            String(row.label).toLowerCase().includes(kw.trim().toLowerCase())
          }
          multiple
          width={400}
          placeholder="Pick users…"
        />
      </Section>

      <Section
        title="11 · Disabled rows (isRowDisabled)"
        hint="Rows with qty < 10 are disabled: greyed out, not selectable, skipped by select-all. Beta is pre-selected while disabled — it stays selected and can still be removed."
      >
        <AgSelect
          rowData={tableRows}
          columnDefs={tableColumns}
          multiple
          isRowDisabled={(row) => Number(row.qty) < 10}
          defaultValue={['2', '5']}
          width={420}
          placeholder="Pick rows…"
        />
      </Section>

      <Section
        title="12 · Composite keys (rowKey as function)"
        hint="Rows are identified by dept+code combined — note 'x1' appears under two depts. Keys in the value are 'A/x1' style, not JSON snapshots."
      >
        <AgSelect
          rowData={compositeRows}
          columnDefs={[
            { field: 'dept', headerName: 'Dept', width: 90 },
            { field: 'code', headerName: 'Code', width: 100 },
            { field: 'label', headerName: 'Label', flex: 1 },
          ]}
          rowKey={(row) => `${String(row.dept)}/${String(row.code)}`}
          multiple
          value={compositeValue}
          onChange={(v) => setCompositeValue(v as string[])}
          width={420}
          placeholder="Pick rows…"
        />
        <pre style={{ margin: '10px 0 0', fontSize: 12.5, color: '#475467' }}>
          value = {JSON.stringify(compositeValue)}
        </pre>
      </Section>
    </main>
  )
}
