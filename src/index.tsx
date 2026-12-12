import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react'
import {
  autoUpdate,
  flip,
  FloatingPortal,
  offset,
  shift,
  size,
  useDismiss,
  useFloating,
  useInteractions,
} from '@floating-ui/react'
import { AgGridReact } from 'ag-grid-react'
import { AllCommunityModule, ModuleRegistry } from 'ag-grid-community'
import type {
  ColDef,
  GridApi,
  RowClickedEvent,
  RowSelectionOptions,
  SelectionChangedEvent,
} from 'ag-grid-community'

// AG Grid v33+ is modular: register the community modules so the features this
// component relies on (row selection, row styling, client-side row model, …)
// are always available.
ModuleRegistry.registerModules([AllCommunityModule])
import { agSelectGridTheme } from './theme'
import { applySearch } from './keyword'
import {
  allowedSelectionKeys,
  getRowKey,
  getRowLabel,
  keysToValue,
  sameKeySet,
  toggleKey,
  toggleVisibleKeys,
  valueToKeys,
  type Row,
  type RowKeySelector,
  type SelectValue,
} from './selection'

export { containsKeyword, filterRows, applySearch } from './keyword'
export { agSelectGridTheme }
export {
  allowedSelectionKeys,
  getRowKey,
  getRowLabel,
  keysToValue,
  normalizeKeys,
  sameKeySet,
  toggleKey,
  toggleVisibleKeys,
  valueToKeys,
} from './selection'
export type { Row, RowKeySelector, SelectValue }

/** Value prop type: row keys ('key' contract) or full rows ('row' contract). */
export type AgSelectValue = SelectValue

export interface AgSelectProps {
  // ---- data ----
  /** Rows rendered in the popover grid. */
  rowData?: Row[]
  /** AG Grid column definitions. */
  columnDefs?: ColDef[]
  /** Simple value-list mode: plain values (or { label, value }) without column setup. */
  options?: Array<string | number | { label: string; value: string | number }>
  /** Lazy data source: rows load on open and re-load on search (server-side filtering). */
  loadOptions?: (keyword: string) => Promise<Row[]>
  /** Lazy search strategy: 'server' (default) re-queries `loadOptions` on search;
   *  'local' loads once per open and filters the loaded rows locally. */
  searchMode?: 'server' | 'local'
  /** Custom row matcher for local search (any data mode, and lazy 'local' mode).
   *  Receives the raw keyword; empty keywords skip matching entirely. */
  searchFilter?: (row: Row, keyword: string) => boolean
  /** Disable specific rows: not selectable, skipped by select-all. A row that is
   *  already selected stays selected (and can be deselected) even if disabled. */
  isRowDisabled?: (row: Row) => boolean
  /** Row identity: a field name (default `'id'`) or a key function for composite keys. */
  rowKey?: RowKeySelector
  /** Field rendered in the trigger / chips. Default: label → name → id. */
  labelField?: string
  /** Custom display for a selected row in the trigger / chips (overrides `labelField`). */
  renderLabel?: (row: Row) => ReactNode

  // ---- selection ----
  /** Multi-select mode: checkboxes, select-all, counts, chips. Default: false. */
  multiple?: boolean
  /** Value contract: 'key' (default) binds row keys, 'row' binds full row objects. */
  valueType?: 'key' | 'row'
  /** Controlled selected value(s): keys or rows depending on `valueType`. */
  value?: AgSelectValue
  /** Uncontrolled initial selected value(s): keys or rows depending on `valueType`. */
  defaultValue?: AgSelectValue
  /** Fires with the new value(s) and full selected rows. */
  onChange?: (value: AgSelectValue, selectedRows: Row[]) => void
  /** Show a clear button when something is selected. Default: true. */
  clearable?: boolean

  // ---- trigger / layout ----
  /** Component width: number (px) or any CSS width ('50%', '100%', 'auto', …). */
  width?: number | string
  /** Full-width block layout. */
  block?: boolean
  placeholder?: string
  disabled?: boolean
  /** Max rows the chip area may grow to before scrolling. Default: 3. */
  maxRows?: number

  // ---- popover ----
  /** Popover width: 'match' (default, equal to the trigger) or a number (px). */
  panelWidth?: number | 'match'
  /** Popover grid area height in px, or 'auto'. Default: 280. */
  panelHeight?: number | 'auto'
  /** Show the grid header. Default: true (false in options mode). */
  showHeader?: boolean
  /** Show the search box inside the popover. Default: true. */
  showSearch?: boolean
  /** Show the footer select-all checkbox (multiple mode). Default: true. */
  showSelectAll?: boolean
  /** Show selected/total counts in the popover footer. Default: true. */
  showCount?: boolean
  emptyText?: string
  loadingText?: string
  /** Search input placeholder inside the popover. */
  searchPlaceholder?: string
  /** Footer select-all checkbox label (multiple mode). */
  selectAllText?: string
  /** Footer counts template with {selected} and {total} placeholders (multiple mode). */
  countText?: string

  className?: string
  style?: CSSProperties
}

const defaultColumnDefs: ColDef[] = [
  { field: 'id', headerName: 'ID', width: 90 },
  { field: 'label', headerName: 'Label', flex: 1 },
]

const defaultRowData: Row[] = [
  { id: '1', label: 'Alpha' },
  { id: '2', label: 'Beta' },
  { id: '3', label: 'Gamma' },
]

const CHIP_LINE = 26 // chip height (22) + gap (4)

// Selection event sources that represent real user interaction with the grid's
// checkboxes. Model churn (filtering, data reload) must never overwrite state.
const USER_SELECTION_SOURCES = new Set([
  'checkboxSelected',
  'uiSelectAll',
  'uiSelectAllFiltered',
  'uiSelectAllCurrentPage',
  'keyboardSelectAll',
  'spaceKey',
])

/**
 * Popover grid selector: trigger + Floating UI popover hosting AG Grid.
 * Supports single/multi selection, search, lazy loading, chips and a
 * select-all footer with selected/total counts.
 */
export function AgSelect({
  rowData,
  columnDefs,
  options,
  loadOptions,
  searchMode = 'server',
  searchFilter,
  isRowDisabled,
  rowKey = 'id',
  labelField,
  renderLabel,
  multiple = false,
  valueType = 'key',
  value: valueProp,
  defaultValue,
  onChange,
  clearable = true,
  width,
  block = false,
  placeholder = 'Select…',
  disabled = false,
  maxRows = 3,
  panelWidth = 'match',
  panelHeight = 280,
  showHeader,
  showSearch = true,
  showSelectAll = true,
  showCount = true,
  emptyText = 'No results',
  loadingText = 'Loading…',
  searchPlaceholder = 'Search…',
  selectAllText = 'Select all',
  countText = '{selected} selected / {total} total',
  className,
  style,
}: AgSelectProps) {
  const isOptionsMode = options != null
  const showHeaderResolved = showHeader ?? !isOptionsMode

  // ---- rows ----
  const optionRows = useMemo<Row[]>(
    () =>
      (options ?? []).map((o) =>
        typeof o === 'object' && o !== null
          ? { id: String(o.value), label: String(o.label) }
          : { id: String(o), label: String(o) },
      ),
    [options],
  )
  const columns = useMemo<ColDef[]>(
    () =>
      columnDefs ??
      (isOptionsMode ? [{ field: 'label', headerName: 'Label', flex: 1 }] : defaultColumnDefs),
    [columnDefs, isOptionsMode],
  )

  const [loadedRows, setLoadedRows] = useState<Row[] | null>(null)
  const [loading, setLoading] = useState(false)
  const requestIdRef = useRef(0)
  const rows = useMemo(
    () =>
      loadOptions ? (loadedRows ?? []) : isOptionsMode ? optionRows : (rowData ?? defaultRowData),
    [loadOptions, loadedRows, isOptionsMode, optionRows, rowData],
  )

  const load = useCallback(
    async (kw: string) => {
      if (!loadOptions) return
      const id = ++requestIdRef.current
      setLoading(true)
      try {
        const result = await loadOptions(kw)
        if (id === requestIdRef.current) setLoadedRows(result)
      } finally {
        if (id === requestIdRef.current) setLoading(false)
      }
    },
    [loadOptions],
  )

  // ---- search ----
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')

  // ---- open state ----
  const [open, setOpen] = useState(false)
  const searchInputRef = useRef<HTMLInputElement | null>(null)

  const handleOpenChange = useCallback(
    (next: boolean) => {
      if (disabled && next) return
      setOpen(next)
      if (next) {
        // preventScroll: the popover may not be positioned yet on first open;
        // focusing must never yank the page scroll.
        requestAnimationFrame(() => searchInputRef.current?.focus({ preventScroll: true }))
      } else {
        setSearch('')
        setDebouncedSearch('')
      }
    },
    [disabled],
  )

  // lazy + local: load the full set once per open; search filters locally afterwards
  useEffect(() => {
    if (open && loadOptions && searchMode === 'local') void load('')
  }, [open, loadOptions, searchMode, load])

  // lazy + server (default): re-query on every open and on (debounced) search changes
  useEffect(() => {
    if (open && loadOptions && searchMode === 'server') void load(debouncedSearch)
  }, [open, debouncedSearch, loadOptions, searchMode, load])

  // debounce client/server search input
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 250)
    return () => clearTimeout(t)
  }, [search])

  const visibleRows = useMemo(
    () =>
      loadOptions && searchMode === 'server'
        ? rows
        : applySearch(rows, debouncedSearch, searchFilter),
    [rows, debouncedSearch, loadOptions, searchMode, searchFilter],
  )

  // ---- selection ----
  const isControlled = valueProp !== undefined
  const [uncontrolledKeys, setUncontrolledKeys] = useState<string[]>(() =>
    valueToKeys(defaultValue, valueType, rowKey),
  )
  const selectedKeys = isControlled ? valueToKeys(valueProp, valueType, rowKey) : uncontrolledKeys

  // Remember every row object we have seen so 'row' contract values survive
  // client filtering and lazy reloads where rows leave the current data set.
  const rowCacheRef = useRef(new Map<string, Row>())
  useEffect(() => {
    const cache = rowCacheRef.current
    for (const r of rows) cache.set(getRowKey(r, rowKey), r)
    if (valueType === 'row') {
      for (const src of [valueProp, defaultValue]) {
        for (const r of src == null ? [] : Array.isArray(src) ? src : [src]) {
          cache.set(getRowKey(r as Row, rowKey), r as Row)
        }
      }
    }
  }, [rows, rowKey, valueType, valueProp, defaultValue])

  const resolveRow = useCallback(
    (k: string) => rowCacheRef.current.get(k) ?? rows.find((r) => getRowKey(r, rowKey) === k),
    [rows, rowKey],
  )

  const isDisabledRow = useCallback(
    (row: Row | undefined) => row != null && (isRowDisabled?.(row) ?? false),
    [isRowDisabled],
  )

  const emit = useCallback(
    (keys: string[]) => {
      if (!isControlled) setUncontrolledKeys(keys)
      const selectedRows = keys.map(resolveRow).filter((r): r is Row => r != null)
      onChange?.(keysToValue(keys, resolveRow, valueType, multiple), selectedRows)
    },
    [isControlled, resolveRow, valueType, multiple, onChange],
  )

  // ---- floating ----
  const { refs, floatingStyles, context } = useFloating({
    open,
    onOpenChange: handleOpenChange,
    placement: 'bottom-start',
    middleware: [
      offset(6),
      flip(),
      shift({ padding: 8 }),
      size({
        apply({ rects, elements }) {
          if (panelWidth === 'match') {
            Object.assign(elements.floating.style, {
              width: `${Math.max(rects.reference.width, 220)}px`,
            })
          }
        },
      }),
    ],
    whileElementsMounted: autoUpdate,
  })
  const dismiss = useDismiss(context, { escapeKey: true, outsidePress: true })
  const { getFloatingProps } = useInteractions([dismiss])

  // ---- grid sync (state is the source of truth) ----
  const apiRef = useRef<GridApi | null>(null)

  // Push the state selection into the grid. Called after mount (rows may not be
  // in the model yet), on model updates, and whenever the selection changes.
  const syncSelection = useCallback(() => {
    if (!open) return // the grid unmounts with the popover; state is the source of truth
    const api = apiRef.current
    if (!api || api.isDestroyed()) return
    const gridKeys = api.getSelectedNodes().map((n) => getRowKey(n.data as Row, rowKey))
    if (sameKeySet(gridKeys, selectedKeys)) return
    const want = new Set(selectedKeys)
    api.forEachNode((n) => n.setSelected(want.has(getRowKey(n.data as Row, rowKey)), false, 'api'))
  }, [open, selectedKeys, rowKey])

  useEffect(() => {
    syncSelection()
  }, [syncSelection, rows])

  const handleSelectionChanged = useCallback(
    (e: SelectionChangedEvent) => {
      if (!USER_SELECTION_SOURCES.has(e.source)) return
      const api = apiRef.current
      if (!api || api.isDestroyed()) return
      const keys = api.getSelectedNodes().map((n) => getRowKey(n.data as Row, rowKey))
      const allowed = allowedSelectionKeys(keys, selectedKeys, (k) => isDisabledRow(resolveRow(k)))
      if (sameKeySet(allowed, selectedKeys)) {
        if (!sameKeySet(allowed, keys)) syncSelection() // grid drift (e.g. a disabled row was checked) — snap back
        return
      }
      emit(allowed)
    },
    [emit, rowKey, selectedKeys, isDisabledRow, resolveRow, syncSelection],
  )

  const handleRowClicked = useCallback(
    (e: RowClickedEvent) => {
      const row = e.data as Row
      const key = getRowKey(row, rowKey)
      // disabled rows can only be deselected, never re-selected
      if (isDisabledRow(row) && !selectedKeys.includes(key)) return
      if (multiple) {
        emit(toggleKey(selectedKeys, key, true))
      } else {
        emit([key])
        handleOpenChange(false)
      }
    },
    [emit, handleOpenChange, multiple, rowKey, selectedKeys, isDisabledRow],
  )

  // ---- derived selection UI ----
  const selectableVisibleKeys = useMemo(
    () => visibleRows.filter((r) => !isDisabledRow(r)).map((r) => getRowKey(r, rowKey)),
    [visibleRows, rowKey, isDisabledRow],
  )
  const allVisibleSelected =
    selectableVisibleKeys.length > 0 &&
    selectableVisibleKeys.every((k) => selectedKeys.includes(k))

  // trigger / chips display: custom render first, then labelField text
  const displayLabel = (row: Row): ReactNode =>
    renderLabel ? renderLabel(row) : getRowLabel(row, labelField)

  const selectedRow = selectedKeys[0] != null ? resolveRow(selectedKeys[0]) : undefined
  const singleLabel = selectedRow ? displayLabel(selectedRow) : (selectedKeys[0] ?? '')

  const rowSelection: RowSelectionOptions = {
    isRowSelectable: (params) => {
      const row = params.data as Row
      return !isDisabledRow(row) || selectedKeys.includes(getRowKey(row, rowKey))
    },
    ...(multiple
      ? {
          mode: 'multiRow',
          checkboxes: true,
          headerCheckbox: showHeaderResolved,
          enableClickSelection: false,
          selectAll: 'filtered',
        }
      : { mode: 'singleRow', checkboxes: false, enableClickSelection: false }),
  }

  const onTriggerKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      handleOpenChange(!open)
    } else if (e.key === 'Escape' && open) {
      e.stopPropagation()
      handleOpenChange(false)
    }
  }

  const onClear = (e: MouseEvent) => {
    e.stopPropagation()
    emit([])
  }

  const onChipRemove = (e: MouseEvent, key: string) => {
    e.stopPropagation()
    emit(toggleKey(selectedKeys, key, true))
  }

  const rootStyle: CSSProperties = {
    width: typeof width === 'number' ? `${width}px` : width,
    ...style,
  }
  const floatingStyle: CSSProperties = {
    ...floatingStyles,
    ...(typeof panelWidth === 'number' ? { width: panelWidth } : null),
  }

  return (
    <div
      className={[
        'ag-select-root',
        block ? 'ag-select-root--block' : null,
        disabled ? 'ag-select-root--disabled' : null,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={rootStyle}
    >
      <div
        ref={refs.setReference}
        className="ag-select-trigger"
        role="combobox"
        tabIndex={disabled ? -1 : 0}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-disabled={disabled || undefined}
        onClick={() => handleOpenChange(!open)}
        onKeyDown={onTriggerKeyDown}
      >
        <div className="ag-select-trigger-text">
          {multiple ? (
            selectedKeys.length > 0 ? (
              <div className="ag-select-chips" style={{ maxHeight: maxRows * CHIP_LINE + 4 }}>
                {selectedKeys.map((k) => {
                  const row = resolveRow(k)
                  const plain = row ? getRowLabel(row, labelField) : k
                  return (
                    <span
                      className={
                        row && isDisabledRow(row)
                          ? 'ag-select-chip ag-select-chip--disabled'
                          : 'ag-select-chip'
                      }
                      key={k}
                    >
                      <span className="ag-select-chip-label">{row ? displayLabel(row) : k}</span>
                      <button
                        type="button"
                        className="ag-select-chip-remove"
                        aria-label={`Remove ${plain}`}
                        onClick={(e) => onChipRemove(e, k)}
                      >
                        ×
                      </button>
                    </span>
                  )
                })}
              </div>
            ) : (
              <span className="ag-select-placeholder">{placeholder}</span>
            )
          ) : selectedKeys.length > 0 ? (
            <span className="ag-select-value">{singleLabel}</span>
          ) : (
            <span className="ag-select-placeholder">{placeholder}</span>
          )}
        </div>
        {clearable && selectedKeys.length > 0 && (
          <span
            className="ag-select-clear"
            role="button"
            aria-label="Clear selection"
            onClick={onClear}
          >
            ×
          </span>
        )}
        <span className="ag-select-arrow">▾</span>
      </div>

      {open && (
        <FloatingPortal>
          <div
            ref={refs.setFloating}
            style={floatingStyle}
            className="ag-select-popover"
            {...getFloatingProps()}
          >
            {showSearch && (
              <div className="ag-select-panel-search">
                <input
                  ref={searchInputRef}
                  type="text"
                  value={search}
                  placeholder={searchPlaceholder}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            )}
            <div
              className={
                showHeaderResolved ? 'ag-select-panel-body' : 'ag-select-panel-body ag-select-panel-body--no-header'
              }
              style={panelHeight === 'auto' ? undefined : { height: panelHeight }}
            >
              {loading && (
                <div className="ag-select-loading">
                  <span className="ag-select-spinner" />
                  {loadingText}
                </div>
              )}
              {!loading && visibleRows.length === 0 && (
                <div className="ag-select-empty">{emptyText}</div>
              )}
              <div className="ag-select-grid">
                <AgGridReact
                  rowData={visibleRows}
                  columnDefs={columns}
                  theme={agSelectGridTheme}
                  domLayout="normal"
                  headerHeight={showHeaderResolved ? undefined : 0}
                  getRowId={(params) => getRowKey(params.data as Row, rowKey)}
                  rowSelection={rowSelection}
                  onSelectionChanged={handleSelectionChanged}
                  onModelUpdated={syncSelection}
                  onRowClicked={handleRowClicked}
                getRowClass={(params) => {
                  const row = params.data as Row
                  const classes: string[] = []
                  if (selectedKeys.includes(getRowKey(row, rowKey)))
                    classes.push('ag-select-row-selected')
                  if (isDisabledRow(row)) classes.push('ag-select-row-disabled')
                  return classes.length ? classes : undefined
                }}
                  onGridReady={(params) => {
                    apiRef.current = params.api
                  }}
                />
              </div>
            </div>
            {multiple && (showSelectAll || showCount) && (
              <div className="ag-select-panel-footer">
                {showSelectAll && (
                  <label className="ag-select-select-all">
                    <input
                      type="checkbox"
                      checked={allVisibleSelected}
                      onChange={() => emit(toggleVisibleKeys(selectedKeys, selectableVisibleKeys))}
                    />
                    {selectAllText}
                  </label>
                )}
                {showCount && (
                  <span className="ag-select-counts">
                    {countText
                      .replace('{selected}', String(selectedKeys.length))
                      .replace('{total}', String(rows.length))}
                  </span>
                )}
              </div>
            )}
          </div>
        </FloatingPortal>
      )}
    </div>
  )
}

export default AgSelect
