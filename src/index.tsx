import { useState, type CSSProperties } from 'react'
import {
  autoUpdate,
  flip,
  FloatingPortal,
  offset,
  shift,
  useClick,
  useDismiss,
  useFloating,
  useInteractions,
  useRole,
} from '@floating-ui/react'
import { AgGridReact } from 'ag-grid-react'
import type { ColDef } from 'ag-grid-community'
import { agSelectGridTheme } from './theme'

export { containsKeyword } from './keyword'
export { agSelectGridTheme }

export interface AgSelectProps {
  /** Placeholder shown in the trigger while nothing is selected. */
  placeholder?: string
  /** Rows rendered in the popover grid. */
  rowData?: Record<string, unknown>[]
  /** AG Grid column definitions. */
  columnDefs?: ColDef[]
  /** Width/height of the grid area inside the popover (px). */
  panelWidth?: number
  panelHeight?: number
  className?: string
  style?: CSSProperties
}

const defaultColumnDefs: ColDef[] = [
  { field: 'id', headerName: 'ID', width: 90 },
  { field: 'label', headerName: 'Label', flex: 1 },
]

const defaultRowData = [
  { id: '1', label: 'Alpha' },
  { id: '2', label: 'Beta' },
  { id: '3', label: 'Gamma' },
]

/**
 * Popover grid selector (skeleton): trigger + Floating UI popover hosting AG Grid.
 * The rich selection/search/data-source API lands in the next planning phase.
 */
export function AgSelect({
  placeholder = 'Select…',
  rowData = defaultRowData,
  columnDefs = defaultColumnDefs,
  panelWidth = 480,
  panelHeight = 280,
  className,
  style,
}: AgSelectProps) {
  const [open, setOpen] = useState(false)

  const { refs, floatingStyles, context } = useFloating({
    open,
    onOpenChange: setOpen,
    placement: 'bottom-start',
    middleware: [offset(6), flip(), shift({ padding: 8 })],
    whileElementsMounted: autoUpdate,
  })

  const click = useClick(context)
  const dismiss = useDismiss(context)
  const role = useRole(context)
  const { getReferenceProps, getFloatingProps } = useInteractions([click, dismiss, role])

  return (
    <div className={['ag-select-root', className].filter(Boolean).join(' ')} style={style}>
      <button
        type="button"
        ref={refs.setReference}
        className="ag-select-trigger"
        {...getReferenceProps()}
      >
        <span className="ag-select-placeholder">{placeholder}</span>
        <span className="ag-select-arrow">▾</span>
      </button>
      {open && (
        <FloatingPortal>
          <div
            ref={refs.setFloating}
            style={floatingStyles}
            className="ag-select-popover"
            {...getFloatingProps()}
          >
            <div className="ag-select-grid" style={{ width: panelWidth, height: panelHeight }}>
              <AgGridReact
                rowData={rowData}
                columnDefs={columnDefs}
                theme={agSelectGridTheme}
                domLayout="normal"
              />
            </div>
          </div>
        </FloatingPortal>
      )}
    </div>
  )
}

export default AgSelect
