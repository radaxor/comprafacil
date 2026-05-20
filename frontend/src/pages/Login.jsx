import { useState } from 'react';
import { loginUser } from '../services/auth.service';
import { brand } from '../assets/brand/brand';

function Login({ onGoRegister, onAuthSuccess }) {
  const [form, setForm] = useState({
    email: '',
    password: ''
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
      const data = await loginUser(form);

      localStorage.setItem('comprafacil_token', data.token);
      localStorage.setItem('comprafacil_user', JSON.stringify(data.user));
      localStorage.setItem('comprafacil_household', JSON.stringify(data.household));

      setMessage('Inicio de sesión correcto.');

      if (onAuthSuccess) {
        onAuthSuccess();
      }

    } catch (error) {
      setMessage(
        error.response?.data?.message || 'Error al iniciar sesión.'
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
            Iniciar sesión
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
              Correo
            </label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500"
              placeholder="Ejemplo@comprafacil.com"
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
              placeholder=""
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white shadow hover:bg-emerald-700 disabled:opacity-60"
          >
            {loading ? 'Entrando...' : 'Iniciar sesión'}
          </button>
        </form>

        <button
          type="button"
          onClick={onGoRegister}
          className="mt-5 w-full text-center text-sm font-semibold text-emerald-700 hover:underline"
        >
          Crear cuenta nueva
        </button>
      </div>
    </div>
  );
}

export default Login;