import { useAuth } from '../context/authContext.jsx';

export default function User() {
  const { pengguna } = useAuth();

  return (
    <section>
      <h2>Halaman User</h2>
      <p>Nama: {pengguna.nama_pengguna}</p>
      <p>Email: {pengguna.email}</p>
      <p>Role: {pengguna.role}</p>
    </section>
  );
}