const DEFAULT_DATE_FIELDS = [
  'created_at',
  'order_date',
  'expense_date',
  'reservation_date',
  'attendance_date',
  'paid_at',
  'date',
  'joined_at',
  'updated_at',
];

/**
 * Extract a normalized YYYY-MM-DD date string from a table row.
 */
export function extractRowDate(row, dateField) {
  if (!row) return null;
  let raw = null;
  if (typeof dateField === 'function') {
    raw = dateField(row);
  } else if (typeof dateField === 'string' && dateField) {
    raw = row[dateField];
  } else {
    for (const key of DEFAULT_DATE_FIELDS) {
      if (row[key]) {
        raw = row[key];
        break;
      }
    }
  }
  if (!raw) return null;
  const str = String(raw).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
    return str.slice(0, 10);
  }
  const parsed = new Date(str);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString().slice(0, 10);
}

/**
 * Filter rows by inclusive YYYY-MM-DD dateFrom and dateTo bounds.
 */
export function filterRowsByDate(rows, dateFrom, dateTo, dateField) {
  if (!dateFrom && !dateTo) return rows;
  return rows.filter((row) => {
    const d = extractRowDate(row, dateField);
    if (!d) return false;
    if (dateFrom && d < dateFrom) return false;
    if (dateTo && d > dateTo) return false;
    return true;
  });
}

