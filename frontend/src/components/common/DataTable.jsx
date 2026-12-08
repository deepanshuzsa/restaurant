import { useMemo, useState } from 'react';
import { ArrowUpDown, ChevronLeft, ChevronRight, Inbox, Search } from 'lucide-react';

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
}) {
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState(null);
  const [sortDir, setSortDir] = useState('asc');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    let rows = Array.isArray(data) ? [...data] : [];
    if (search.trim()) {
      const q = search.toLowerCase();
      rows = rows.filter((row) =>
        columns.some((col) => {
          const val = col.accessor ? (typeof col.accessor === 'function' ? col.accessor(row) : row[col.accessor]) : '';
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
  }, [data, search, sortKey, sortDir, columns]);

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
      {(searchable || filters) && (
        <div
          className="p-3 border-bottom d-flex flex-wrap align-items-center justify-content-between gap-2"
          style={{ borderColor: 'var(--border-color)' }}
        >
          {searchable && (
            <div className="position-relative" style={{ minWidth: 240, maxWidth: 340, flex: '1 1 240px' }}>
              <Search
                size={15}
                className="position-absolute top-50 translate-middle-y"
                style={{ left: 12, color: 'var(--text-muted)' }}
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
          {filters && <div className="d-flex align-items-center gap-2 flex-wrap">{filters}</div>}
        </div>
      )}

      <div className="table-responsive">
        <table className="table table-hover align-middle mb-0">
          <thead>
            <tr style={{ backgroundColor: 'var(--border-subtle)' }}>
              {columns.map((col, idx) => (
                <th
                  key={idx}
                  className={`small fw-semibold text-uppercase py-3 px-3 ${col.sortable ? 'cursor-pointer user-select-none' : ''}`}
                  style={{
                    color: 'var(--text-secondary)',
                    fontSize: '0.73rem',
                    letterSpacing: '0.04em',
                    cursor: col.sortable ? 'pointer' : 'default',
                  }}
                  onClick={() => col.sortable && toggleSort(col.sortKey || col.accessor)}
                >
                  <span className="d-inline-flex align-items-center gap-1">
                    {col.header}
                    {col.sortable && <ArrowUpDown size={12} />}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 5 }).map((_, r) => (
                <tr key={r}>
                  {columns.map((__, c) => (
                    <td key={c} className="px-3 py-3">
                      <div className="erp-skeleton" style={{ height: 14, width: '80%' }} />
                    </td>
                  ))}
                </tr>
              ))
            ) : paged.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="text-center py-5">
                  <Inbox size={34} style={{ color: 'var(--text-muted)' }} className="mb-2" />
                  <div className="fw-semibold">{emptyTitle}</div>
                  <div className="small" style={{ color: 'var(--text-muted)' }}>
                    {emptySubtitle}
                  </div>
                </td>
              </tr>
            ) : (
              paged.map((row, rIdx) => (
                <tr key={row.id || rIdx}>
                  {columns.map((col, cIdx) => (
                    <td key={cIdx} className="px-3 py-2.5 small">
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
          className="px-3 py-2 border-top d-flex align-items-center justify-content-between small"
          style={{ borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }}
        >
          <span>
            Showing {(safePage - 1) * pageSize + 1}–{Math.min(safePage * pageSize, filtered.length)} of {filtered.length}
          </span>
          <div className="d-flex align-items-center gap-1">
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              <ChevronLeft size={14} />
            </button>
            <span className="px-2 fw-medium">
              {safePage} / {totalPages}
            </span>
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary"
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
