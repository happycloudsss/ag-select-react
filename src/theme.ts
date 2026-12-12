import { themeQuartz } from 'ag-grid-community'

/**
 * Compact AG Grid theme tuned for popover/dropdown usage.
 * Built with the AG Grid Theming API (ag-grid-community >= 33).
 */
export const agSelectGridTheme = themeQuartz.withParams({
  cellFontSize: 13,
  rowHeight: 32,
  cellHorizontalPadding: 10,
  wrapperBorder: false,
  wrapperBorderRadius: 0,
})
