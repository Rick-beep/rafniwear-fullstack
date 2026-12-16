import { Link, Routes, Route, useNavigate } from 'react-router-dom';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import User from './pages/User.jsx';
import ProtectedRoute from './components/protectedRoute.jsx';
import { useAuth } from './context/authContext.jsx';

export default function App() {
  const { pengguna, loading, logout } = useAuth();
  const navigate = useNavigate();

async function handleLogout() {
  try { await logout(); }
  catch { /* state sudah dibersihkan oleh context */ }
  navigate('/login', { replace: true });
}

  return (
    <>
      <nav>
        <Link to="/">Home</Link>{' | '}
        <Link to="/user">User</Link>{' | '}
        <Link to="/about">About</Link>{' | '}
        {loading ? null : pengguna ? (
          <>
            <span>{pengguna.nama_pengguna}</span>{' '}
            <button onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>{' | '}
            <Link to="/register">Register</Link>
          </>
        )}
      </nav>

      <Routes>
        <Route path="/" element={<h1>Katalog RAFNWEAR</h1>} />
        <Route
          path="/user"
          element={<ProtectedRoute><User /></ProtectedRoute>}
        />
        <Route path="/about" element={<h1>Halaman tentang kami</h1>} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="*" element={<h1>404 — halaman tidak ditemukan</h1>} />
      </Routes>
    </>
  );
}