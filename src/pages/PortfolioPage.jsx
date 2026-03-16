import { useEffect, useState, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchStocks, createStock, deleteStock } from '../features/stock/stockSlice';
import { fetchPortfolio } from '../features/portfolio/portfolioSlice';
import { useParams, useNavigate } from 'react-router-dom';

const PAGE_SIZE_OPTIONS = [5, 10, 20];

const COLUMNS = [
  { key: 'name', label: 'Name' },
  { key: 'ticker', label: 'Ticker' },
  { key: 'quantity', label: 'Qty' },
  { key: 'purchasePrice', label: 'Purchase Price' },
  { key: 'currentPrice', label: 'Current Price' },
  { key: 'pnl', label: 'P&L' },
];

export default function PortfolioPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { selected } = useSelector((state) => state.portfolio);
  const { items: stocks, loading, error } = useSelector((state) => state.stock);

  const [form, setForm] = useState({ name: '', purchasePrice: '', currentPrice: '', quantity: '' });
  const [showForm, setShowForm] = useState(false);

  // Search / sort / pagination state
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState(null);
  const [sortDir, setSortDir] = useState('asc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  useEffect(() => {
    dispatch(fetchPortfolio(id));
    dispatch(fetchStocks(id));
  }, [dispatch, id]);

  // Reset to page 1 when search changes
  useEffect(() => { setPage(1); }, [search]);

  const handleCreate = async (e) => {
    e.preventDefault();
    const result = await dispatch(createStock({
      portfolioId: id,
      data: {
        ...form,
        purchasePrice: parseFloat(form.purchasePrice),
        currentPrice: form.currentPrice ? parseFloat(form.currentPrice) : undefined,
        quantity: parseFloat(form.quantity),
      }
    }));
    if (!result.error) {
      setForm({ name: '', purchasePrice: '', currentPrice: '', quantity: '' });
      setShowForm(false);
    }
  };

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
    setPage(1);
  };

  const getPnl = (stock) =>
    stock.currentPrice != null
      ? (stock.currentPrice - stock.purchasePrice) * stock.quantity
      : null;

  const processed = useMemo(() => {
    let result = stocks.map((s) => ({ ...s, pnl: getPnl(s) }));

    // Search across name and ticker
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      result = result.filter(
        (s) =>
          s.name?.toLowerCase().includes(q) ||
          s.ticker?.toLowerCase().includes(q)
      );
    }

    // Sort
    if (sortKey) {
      result = [...result].sort((a, b) => {
        const av = a[sortKey] ?? -Infinity;
        const bv = b[sortKey] ?? -Infinity;
        if (av < bv) return sortDir === 'asc' ? -1 : 1;
        if (av > bv) return sortDir === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [stocks, search, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(processed.length / pageSize));
  const paginated = processed.slice((page - 1) * pageSize, page * pageSize);

  const SortIcon = ({ colKey }) => {
    if (sortKey !== colKey) return <span style={{ color: '#bbb', marginLeft: 4 }}>↕</span>;
    return <span style={{ marginLeft: 4 }}>{sortDir === 'asc' ? '↑' : '↓'}</span>;
  };

  return (
    <div style={{ maxWidth: 900, margin: '40px auto', padding: 24 }}>
      <button onClick={() => navigate('/dashboard')} style={{ marginBottom: 16, padding: '6px 12px' }}>← Back</button>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ margin: 0 }}>{selected?.name}</h2>
          {selected?.description && <p style={{ color: '#666', margin: '4px 0 0' }}>{selected.description}</p>}
        </div>
        <button onClick={() => setShowForm(!showForm)} style={{ padding: '8px 16px' }}>
          {showForm ? 'Cancel' : '+ Add Stock'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} style={{ background: '#f5f5f5', padding: 16, margin: '16px 0', borderRadius: 8, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <input placeholder="Stock name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required style={{ padding: 8 }} />
          <input placeholder="Purchase price" type="number" step="0.01" value={form.purchasePrice} onChange={(e) => setForm({ ...form, purchasePrice: e.target.value })} required style={{ padding: 8 }} />
          <input placeholder="Current price (optional)" type="number" step="0.01" value={form.currentPrice} onChange={(e) => setForm({ ...form, currentPrice: e.target.value })} style={{ padding: 8 }} />
          <input placeholder="Quantity" type="number" step="0.01" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} required style={{ padding: 8 }} />
          <button type="submit" style={{ padding: 8 }}>Add Stock</button>
        </form>
      )}

      {error && <p style={{ color: 'red' }}>{error}</p>}
      {loading && <p>Loading stocks...</p>}

      {/* Search + page size controls */}
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', margin: '20px 0 8px' }}>
        <input
          type="text"
          placeholder="Search by name or ticker..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ flex: 1, padding: '7px 10px', borderRadius: 4, border: '1px solid #ccc' }}
        />
        <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, color: '#555' }}>
          Rows:
          <select value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }} style={{ padding: '6px 8px', borderRadius: 4, border: '1px solid #ccc' }}>
            {PAGE_SIZE_OPTIONS.map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
      </div>

      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ background: '#f0f0f0', textAlign: 'left' }}>
            {COLUMNS.map((col) => (
              <th
                key={col.key}
                onClick={() => handleSort(col.key)}
                style={{ padding: '10px 12px', cursor: 'pointer', userSelect: 'none', whiteSpace: 'nowrap' }}
              >
                {col.label}<SortIcon colKey={col.key} />
              </th>
            ))}
            <th style={{ padding: '10px 12px' }}></th>
          </tr>
        </thead>
        <tbody>
          {paginated.map((stock) => {
            const pnl = stock.pnl;
            const pnlColor = pnl > 0 ? 'green' : pnl < 0 ? 'red' : '#666';
            return (
              <tr key={stock.id} style={{ borderBottom: '1px solid #eee' }}>
                <td style={{ padding: '10px 12px' }}>{stock.name}</td>
                <td style={{ padding: '10px 12px' }}>{stock.ticker || '-'}</td>
                <td style={{ padding: '10px 12px' }}>{stock.quantity}</td>
                <td style={{ padding: '10px 12px' }}>${stock.purchasePrice}</td>
                <td style={{ padding: '10px 12px' }}>{stock.currentPrice != null ? `$${stock.currentPrice}` : '-'}</td>
                <td style={{ padding: '10px 12px', color: pnlColor }}>{pnl != null ? `$${pnl.toFixed(2)}` : 'N/A'}</td>
                <td style={{ padding: '10px 12px' }}>
                  <button onClick={() => dispatch(deleteStock({ portfolioId: id, stockId: stock.id }))}
                    style={{ color: 'red', background: 'none', border: '1px solid red', borderRadius: 4, padding: '2px 8px', cursor: 'pointer' }}>
                    Remove
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {!loading && processed.length === 0 && (
        <p style={{ color: '#999', marginTop: 16 }}>
          {search ? 'No stocks match your search.' : 'No stocks yet. Add one!'}
        </p>
      )}

      {/* Pagination controls */}
      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8, marginTop: 20 }}>
          <button onClick={() => setPage(1)} disabled={page === 1} style={{ padding: '4px 10px' }}>«</button>
          <button onClick={() => setPage((p) => p - 1)} disabled={page === 1} style={{ padding: '4px 10px' }}>‹</button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => setPage(p)}
              style={{ padding: '4px 10px', fontWeight: p === page ? 'bold' : 'normal', background: p === page ? '#1a1a2e' : '', color: p === page ? 'white' : '', borderRadius: 4, border: '1px solid #ccc' }}
            >
              {p}
            </button>
          ))}
          <button onClick={() => setPage((p) => p + 1)} disabled={page === totalPages} style={{ padding: '4px 10px' }}>›</button>
          <button onClick={() => setPage(totalPages)} disabled={page === totalPages} style={{ padding: '4px 10px' }}>»</button>
          <span style={{ fontSize: 13, color: '#666' }}>
            {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, processed.length)} of {processed.length}
          </span>
        </div>
      )}
    </div>
  );
}
