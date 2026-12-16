import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/authContext.jsx';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    nama_pengguna: '', email: '', password: '', konfirmasi: ''
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (form.password !== form.konfirmasi) {
      setError('Konfirmasi password tidak sama');
      return;
    }

    setSubmitting(true);
    try {
      await register(form.nama_pengguna, form.email, form.password);
      navigate('/login', {
        replace: true,
        state: { pesan: 'Pendaftaran berhasil, silakan login.' }
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal mendaftar, coba lagi');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="auth-form">
      <h2>Daftar</h2>

      {error && <p className="error" role="alert">{error}</p>}

      <label>
        Nama
        <input name="nama_pengguna" value={form.nama_pengguna}
               onChange={handleChange} autoComplete="name" required />
      </label>

      <label>
        Email
        <input name="email" type="email" value={form.email}
               onChange={handleChange} autoComplete="email" required />
      </label>

      <label>
        Password
        <input name="password" type="password" value={form.password}
               onChange={handleChange} autoComplete="new-password" required />
      </label>

      <label>
        Konfirmasi Password
        <input name="konfirmasi" type="password" value={form.konfirmasi}
               onChange={handleChange} autoComplete="new-password" required />
      </label>

      <small>Minimal 6 karakter, mengandung huruf besar, huruf kecil, angka, dan simbol.</small>

      <button type="submit" disabled={submitting}>
        {submitting ? 'Memproses…' : 'Daftar'}
      </button>

      <p>Sudah punya akun? <Link to="/login">Masuk</Link></p>
    </form>
  );
}