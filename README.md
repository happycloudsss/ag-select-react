# ag-select-react

Powerful popover grid selector built on [AG Grid](https://www.ag-grid.com/) + [Floating UI](https://floating-ui.com/), for React.

> Sibling package for Vue: [`ag-select-vue`](../ag-select-vue).

## Install

```bash
npm install ag-select-react ag-grid-community ag-grid-react react react-dom
```

## Usage

```tsx
import { AgSelect } from 'ag-select-react'
import 'ag-select-react/style.css'

export function App() {
  const rowData = [
    { id: '1', label: 'Alpha' },
    { id: '2', label: 'Beta' },
  ]
  const columnDefs = [
    { field: 'id', headerName: 'ID', width: 90 },
    { field: 'label', headerName: 'Label', flex: 1 },
  ]

  return <AgSelect placeholder="Pick a row…" rowData={rowData} columnDefs={columnDefs} />
}
```

## Props

| Prop          | Type                       | Default      | Description                                  |
| ------------- | -------------------------- | ------------ | -------------------------------------------- |
| `placeholder` | `string`                   | `'Select…'`  | Trigger text while nothing is selected       |
| `rowData`     | `Record<string, unknown>[]`| sample rows  | Rows rendered in the popover grid            |
| `columnDefs`  | `ColDef[]`                 | id + label   | AG Grid column definitions                   |
| `panelWidth`  | `number`                   | `480`        | Width of the grid area inside the popover (px) |
| `panelHeight` | `number`                   | `280`        | Height of the grid area inside the popover (px) |
| `className`   | `string`                   | —            | Extra class on the root element              |
| `style`       | `CSSProperties`            | —            | Extra style on the root element              |

The helpers `containsKeyword` (case-insensitive row filtering) and `agSelectGridTheme` (compact AG Grid theme) are re-exported from the package root.

## Development

```bash
pnpm install   # also builds dist/ via prepare
pnpm build     # tsup -> dist/
pnpm test      # vitest
pnpm typecheck
pnpm lint

cd example && pnpm dev   # demo app
```

## License

MIT
