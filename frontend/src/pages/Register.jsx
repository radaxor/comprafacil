import { useState } from 'react';
import { registerUser } from '../services/auth.service';
import { brand } from '../assets/brand/brand';

function Register({ onGoLogin, onAuthSuccess }) {
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    household_name: ''
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleChange = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const data = await registerUser(form);

      localStorage.setItem('comprafacil_token', data.token);
      localStorage.setItem('comprafacil_user', JSON.stringify(data.user));
      localStorage.setItem('comprafacil_household', JSON.stringify(data.household));

      setMessage('Registro exitoso.');

      if (onAuthSuccess) {
        onAuthSuccess();
      }

    } catch (error) {
      setMessage(
        error.response?.data?.message || 'Error al registrar usuario.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl">
        <div className="mb-6 text-center">
          <img
            src={brand.logo}
            alt={brand.name}
            className="mx-auto mb-4 h-28 w-auto object-contain"
          />
          <p className="mt-2 text-slate-500">
            Crear cuenta familiar
          </p>
        </div>

        {message && (
          <div className="mb-4 rounded-xl bg-slate-100 p-3 text-sm text-slate-700">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-700">
              Nombre completo
            </label>
            <input
              type="text"
              name="full_name"
              value={form.full_name}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500"
              placeholder="Rafael Rosas"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-700">
              Correo
            </label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500"
              placeholder="admin@comprafacil.com"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-700">
              Contraseña
            </label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500"
              placeholder="Mínimo 8 caracteres"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-700">
              Nombre del hogar
            </label>
            <input
              type="text"
              name="household_name"
              value={form.household_name}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500"
              placeholder="Familia Rosas"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white shadow hover:bg-emerald-700 disabled:opacity-60"
          >
            {loading ? 'Registrando...' : 'Crear cuenta'}
          </button>
        </form>

        <button
          type="button"
          onClick={onGoLogin}
          className="mt-5 w-full text-center text-sm font-semibold text-emerald-700 hover:underline"
        >
          Ya tengo cuenta, iniciar sesión
        </button>
      </div>
    </div>
  );
}

export default Register;