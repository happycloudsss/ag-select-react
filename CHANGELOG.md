# Changelog

## [0.5.0] - 2026-12-12

### Added

- `rowKey` now accepts a key function `((row: Row) => string)` for composite keys,
  alongside the existing field-name form. Exported `RowKeySelector` type.

## [0.4.0] - 2026-12-12

### Added

- `isRowDisabled` prop: disable specific rows — greyed out, not selectable, skipped by
  select-all. Already-selected rows stay selected and can still be deselected.
  Exported `allowedSelectionKeys` helper.

## [0.3.0] - 2026-12-12

### Added

- `searchFilter` prop: custom row matcher for local search (search specific fields,
  pinyin, formatted values, …); empty keywords skip matching. Exported `applySearch` helper.

## [0.2.0] - 2026-12-12

### Added

- `searchMode: 'server' | 'local'` for lazy loading: `'local'` loads rows once per open and
  filters search locally instead of re-querying `loadOptions` on every keystroke

## [0.1.0] - 2026-12-12

### Added

- Single/multi selection over an AG Grid table, or a plain value list via `options`
- Popover width matches the trigger (`panelWidth: 'match'`) or a fixed size; controllable panel height
- Search box inside the popover (client-side filtering, or server-side via `loadOptions`)
- Lazy loading: rows load on open with a loading overlay and request race protection
- Select-all + selected/total counts in the popover footer
- Chips display with `maxRows`, per-chip remove buttons, and a clear button on the trigger
- `valueType: 'key' | 'row'` value contracts (row objects survive filtering / lazy reloads)
- Custom selected display: `renderLabel` (`label` scoped slot on Vue)
- i18n text props: `searchPlaceholder`, `selectAllText`, `countText`, `emptyText`, `loadingText`
- Controlled (`value`) / uncontrolled (`defaultValue`) state, `disabled`, theming CSS variables
