import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logout } from '../features/auth/authSlice';

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <nav style={{ background: '#1a1a2e', color: 'white', padding: '12px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <span style={{ fontWeight: 'bold', fontSize: 18, cursor: 'pointer' }} onClick={() => navigate('/dashboard')}>
        Portfolio Manager
      </span>
      {user && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ color: '#aaa' }}>Hi, {user.name || user.email}</span>
          <button onClick={handleLogout} style={{ background: 'none', border: '1px solid #aaa', color: 'white', padding: '4px 12px', borderRadius: 4, cursor: 'pointer' }}>
            Logout
          </button>
        </div>
      )}
    </nav>
  );
}
