import { AgSelect } from 'ag-select-react'
import 'ag-select-react/style.css'

const rowData = [
  { id: '1', label: 'Alpha', group: 'A' },
  { id: '2', label: 'Beta', group: 'B' },
  { id: '3', label: 'Gamma', group: 'A' },
  { id: '4', label: 'Delta', group: 'C' },
]

const columnDefs = [
  { field: 'id', headerName: 'ID', width: 90 },
  { field: 'label', headerName: 'Label', flex: 1 },
  { field: 'group', headerName: 'Group', width: 110 },
]

export default function App() {
  return (
    <main style={{ padding: 40, fontFamily: 'system-ui, sans-serif' }}>
      <h1>ag-select · React playground</h1>
      <AgSelect placeholder="Pick a row…" rowData={rowData} columnDefs={columnDefs} />
    </main>
  )
}
