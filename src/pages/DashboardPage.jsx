import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchPortfolios, createPortfolio, deletePortfolio } from '../features/portfolio/portfolioSlice';
import { useNavigate } from 'react-router-dom';

export default function DashboardPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, loading, error } = useSelector((state) => state.portfolio);
  const [form, setForm] = useState({ name: '', description: '' });
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    dispatch(fetchPortfolios());
  }, [dispatch]);

  const handleCreate = async (e) => {
    e.preventDefault();
    const result = await dispatch(createPortfolio(form));
    if (!result.error) {
      setForm({ name: '', description: '' });
      setShowForm(false);
    }
  };

  const handleDelete = (e, id) => {
    e.stopPropagation();
    dispatch(deletePortfolio(id));
  };

  return (
    <div style={{ maxWidth: 800, margin: '40px auto', padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>My Portfolios</h2>
        <button onClick={() => setShowForm(!showForm)} style={{ padding: '8px 16px' }}>
          {showForm ? 'Cancel' : '+ New Portfolio'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} style={{ background: '#f5f5f5', padding: 16, marginBottom: 24, borderRadius: 8 }}>
          <input placeholder="Portfolio name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required style={{ display: 'block', width: '100%', marginBottom: 8, padding: 8 }} />
          <input placeholder="Description (optional)" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} style={{ display: 'block', width: '100%', marginBottom: 8, padding: 8 }} />
          <button type="submit" style={{ padding: '8px 16px' }}>Create</button>
        </form>
      )}

      {error && <p style={{ color: 'red' }}>{error}</p>}
      {loading && <p>Loading...</p>}

      {items.map((portfolio) => (
        <div key={portfolio.id} onClick={() => navigate(`/portfolio/${portfolio.id}`)}
          style={{ border: '1px solid #ddd', borderRadius: 8, padding: 16, marginBottom: 12, cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 style={{ margin: 0 }}>{portfolio.name}</h3>
            {portfolio.description && <p style={{ margin: '4px 0 0', color: '#666' }}>{portfolio.description}</p>}
          </div>
          <button onClick={(e) => handleDelete(e, portfolio.id)} style={{ color: 'red', background: 'none', border: '1px solid red', borderRadius: 4, padding: '4px 10px', cursor: 'pointer' }}>
            Delete
          </button>
        </div>
      ))}

      {!loading && items.length === 0 && <p style={{ color: '#999' }}>No portfolios yet. Create one!</p>}
    </div>
  );
}
