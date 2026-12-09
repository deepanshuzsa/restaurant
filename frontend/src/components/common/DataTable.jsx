import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, Calendar, ChevronLeft, ChevronRight, Inbox, Search, X } from 'lucide-react';
import { filterRowsByDate } from '../../utils/tableDateFilter';

export default function DataTable({
  columns = [],
  data = [],
  loading = false,
  searchable = true,
  searchPlaceholder = 'Search records...',
  pageSize = 10,
  emptyTitle = 'No records found',
  emptySubtitle = 'Try adjusting your search or filter criteria.',
  filters = null,
  dateFilter = true,
  dateField = null,
  showSno = true,
}) {
  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sortKey, setSortKey] = useState(null);
  const [sortDir, setSortDir] = useState('asc');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    let rows = Array.isArray(data) ? [...data] : [];
    if (dateFilter && (dateFrom || dateTo)) {
      rows = filterRowsByDate(rows, dateFrom, dateTo, dateField);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      rows = rows.filter((row) =>
        columns.some((col) => {
          const val = col.accessor
            ? typeof col.accessor === 'function'
              ? col.accessor(row)
              : row[col.accessor]
            : '';
          return String(val ?? '').toLowerCase().includes(q);
        })
      );
    }
    if (sortKey) {
      rows.sort((a, b) => {
        const av = a[sortKey] ?? '';
        const bv = b[sortKey] ?? '';
        if (av < bv) return sortDir === 'asc' ? -1 : 1;
        if (av > bv) return sortDir === 'asc' ? 1 : -1;
        return 0;
      });
    }
    return rows;
  }, [data, search, dateFilter, dateFrom, dateTo, dateField, sortKey, sortDir, columns]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const toggleSort = (key) => {
    if (!key) return;
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  return (
    <div className="erp-card overflow-hidden">
      {(searchable || filters || dateFilter) && (
        <div
          className="p-3 border-bottom d-flex flex-wrap align-items-center justify-content-between gap-2"
          style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-surface)' }}
        >
          {searchable && (
            <div className="position-relative" style={{ minWidth: 220, maxWidth: 320, flex: '1 1 220px' }}>
              <Search
                size={15}
                className="position-absolute top-50 translate-middle-y"
                style={{ left: 13, color: 'var(--text-muted)' }}
              />
              <input
                type="text"
                className="form-control form-control-sm ps-5"
                placeholder={searchPlaceholder}
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
            </div>
          )}
          <div className="d-flex align-items-center gap-2 flex-wrap">
            {dateFilter && (
              <div className="d-flex align-items-center gap-1 flex-wrap">
                <Calendar size={14} style={{ color: 'var(--text-muted)' }} />
                <input
                  type="date"
                  className="form-control form-control-sm"
                  style={{ width: 136 }}
                  title="From Date"
                  value={dateFrom}
                  onChange={(e) => {
                    setDateFrom(e.target.value);
                    setPage(1);
                  }}
                />
                <span className="small" style={{ color: 'var(--text-muted)' }}>–</span>
                <input
                  type="date"
                  className="form-control form-control-sm"
                  style={{ width: 136 }}
                  title="To Date"
                  value={dateTo}
                  onChange={(e) => {
                    setDateTo(e.target.value);
                    setPage(1);
                  }}
                />
                {(dateFrom || dateTo) && (
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary py-1 px-2"
                    title="Clear dates"
                    onClick={() => {
                      setDateFrom('');
                      setDateTo('');
                      setPage(1);
                    }}
                  >
                    <X size={13} />
                  </button>
                )}
              </div>
            )}
            {filters}
          </div>
        </div>
      )}

      <div className="table-responsive">
        <table className="table table-hover align-middle mb-0">
          <thead>
            <tr>
              {showSno && (
                <th className="py-3 px-3" style={{ width: 64 }}>
                  S.No.
                </th>
              )}
              {columns.map((col, idx) => {
                const colKey = col.sortKey || col.accessor;
                const isSorted = col.sortable && sortKey === colKey;
                return (
                  <th
                    key={idx}
                    className={`py-3 px-3 ${col.sortable ? 'user-select-none' : ''}`}
                    style={{ cursor: col.sortable ? 'pointer' : 'default' }}
                    onClick={() => col.sortable && toggleSort(colKey)}
                  >
                    <span className="d-inline-flex align-items-center gap-1">
                      {col.header}
                      {col.sortable &&
                        (isSorted ? (
                          sortDir === 'asc' ? (
                            <ArrowUp size={12} style={{ color: 'var(--panel-accent)' }} />
                          ) : (
                            <ArrowDown size={12} style={{ color: 'var(--panel-accent)' }} />
                          )
                        ) : (
                          <ArrowUpDown size={12} style={{ opacity: 0.45 }} />
                        ))}
                    </span>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 5 }).map((_, r) => (
                <tr key={r}>
                  {showSno && (
                    <td className="px-3 py-3">
                      <div className="erp-skeleton" style={{ height: 14, width: 24 }} />
                    </td>
                  )}
                  {columns.map((__, c) => (
                    <td key={c} className="px-3 py-3">
                      <div className="erp-skeleton" style={{ height: 14, width: '78%' }} />
                    </td>
                  ))}
                </tr>
              ))
            ) : paged.length === 0 ? (
              <tr>
                <td colSpan={columns.length + (showSno ? 1 : 0)} className="text-center py-5">
                  <div
                    className="d-inline-flex align-items-center justify-content-center rounded-circle mb-2"
                    style={{ width: 52, height: 52, background: 'var(--bg-surface-alt)', color: 'var(--text-muted)' }}
                  >
                    <Inbox size={24} />
                  </div>
                  <div className="fw-semibold">{emptyTitle}</div>
                  <div className="small mt-1" style={{ color: 'var(--text-muted)' }}>
                    {emptySubtitle}
                  </div>
                </td>
              </tr>
            ) : (
              paged.map((row, rIdx) => (
                <tr key={row.id || rIdx}>
                  {showSno && (
                    <td className="px-3 small font-mono" style={{ color: 'var(--text-muted)' }}>
                      {(safePage - 1) * pageSize + rIdx + 1}
                    </td>
                  )}
                  {columns.map((col, cIdx) => (
                    <td key={cIdx} className="px-3 small">
                      {col.render
                        ? col.render(row)
                        : typeof col.accessor === 'function'
                          ? col.accessor(row)
                          : row[col.accessor]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {!loading && filtered.length > pageSize && (
        <div
          className="px-3 py-2.5 border-top d-flex flex-wrap align-items-center justify-content-between gap-2 small"
          style={{ borderColor: 'var(--border-color)', color: 'var(--text-secondary)', backgroundColor: 'var(--bg-surface-alt)' }}
        >
          <span>
            Showing <strong>{(safePage - 1) * pageSize + 1}</strong>–
            <strong>{Math.min(safePage * pageSize, filtered.length)}</strong> of{' '}
            <strong>{filtered.length}</strong> records
          </span>
          <div className="d-flex align-items-center gap-1">
            <button
              type="button"
              className="btn btn-sm btn-erp-ghost px-2"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              <ChevronLeft size={14} />
            </button>
            <span className="px-2 fw-semibold font-mono" style={{ fontSize: '0.78rem' }}>
              {safePage} / {totalPages}
            </span>
            <button
              type="button"
              className="btn btn-sm btn-erp-ghost px-2"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
