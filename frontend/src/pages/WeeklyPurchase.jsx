import { useEffect, useState } from 'react';
import {
  getCurrentWeeklyPurchase,
  saveWeeklyPurchase
} from '../services/purchases.service';

function WeeklyPurchase({ onGoDashboard, onGoProducts }) {
  const [data, setData] = useState({
    items: [],
    rates: {},
    total_items: 0,
    total_usd: 0,
    total_bcv_bs: 0
  });

  const [notes, setNotes] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedPurchase, setSavedPurchase] = useState(null);
  const [savedItems, setSavedItems] = useState([]);

  useEffect(() => {
    loadWeeklyPurchase();
  }, []);

  const loadWeeklyPurchase = async () => {
    setLoading(true);
    setMessage('');

    try {
      const response = await getCurrentWeeklyPurchase();
      setData(response);
    } catch (error) {
      setMessage(
        error.response?.data?.message || 'Error cargando compra semanal.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSavePurchase = async () => {
  const confirmSave = window.confirm(
    '¿Desea guardar esta compra semanal en el historial?'
  );

  if (!confirmSave) return;

  setSaving(true);
  setMessage('');
  setSavedPurchase(null);
  setSavedItems([]);

  try {
    const response = await saveWeeklyPurchase({ notes });

    setMessage(response.message || 'Compra guardada correctamente.');
    setSavedPurchase(response.purchase || null);
    setSavedItems(response.items || []);

  } catch (error) {
    setMessage(
      error.response?.data?.message || 'Error guardando compra semanal.'
    );
  } finally {
    setSaving(false);
  }
};

  const formatMoney = (value) => {
    return Number(value || 0).toLocaleString('es-VE', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="mx-auto max-w-7xl px-6 py-8">
        <header className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              Compra de la Semana
            </h1>
            <p className="mt-1 text-slate-600">
              Revise los productos seleccionados y guarde la compra semanal.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={loadWeeklyPurchase}
              className="rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white shadow hover:bg-emerald-700"
            >
              Actualizar
            </button>

            <button
              onClick={onGoProducts}
              className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow hover:bg-blue-700"
            >
              Ir a Productos
            </button>

            <button
              onClick={onGoDashboard}
              className="rounded-xl bg-slate-800 px-5 py-3 font-semibold text-white shadow hover:bg-slate-900"
            >
              Dashboard
            </button>
          </div>
        </header>

        <section className="mb-6 grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl bg-white p-5 shadow">
            <p className="text-sm text-slate-500">Productos seleccionados</p>
            <h2 className="mt-2 text-2xl font-bold text-slate-900">
              {data.total_items}
            </h2>
          </div>

          <div className="rounded-2xl bg-white p-5 shadow">
            <p className="text-sm text-slate-500">Total USD</p>
            <h2 className="mt-2 text-2xl font-bold text-emerald-600">
              ${formatMoney(data.total_usd)}
            </h2>
          </div>

          <div className="rounded-2xl bg-white p-5 shadow">
            <p className="text-sm text-slate-500">
              Total BCV / Tasa {formatMoney(data.rates?.bcv_rate)}
            </p>
            <h2 className="mt-2 text-2xl font-bold text-slate-900">
              Bs {formatMoney(data.total_bcv_bs)}
            </h2>
          </div>
        </section>

        {message && (
          <div className="mb-6 rounded-xl bg-white p-4 text-sm font-semibold text-slate-700 shadow">
            {message}
          </div>
        )}

        <section className="mb-8 rounded-2xl bg-white p-6 shadow">
          <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Productos para comprar
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Esta lista se genera con los productos marcados en el módulo Productos.
              </p>
            </div>

            <button
              onClick={handleSavePurchase}
              disabled={saving || data.items.length === 0}
              className="rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white shadow hover:bg-emerald-700 disabled:opacity-60"
            >
              {saving ? 'Guardando...' : 'Guardar compra semanal'}
            </button>
          </div>

          <div className="mb-5">
            <label className="mb-1 block text-sm font-semibold text-slate-700">
              Observaciones de la compra
            </label>
            <textarea
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500"
              placeholder="Ejemplo: compra realizada en supermercado, precios referenciales..."
            />
          </div>

          {loading ? (
            <p className="text-slate-500">Cargando compra semanal...</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] border-collapse">
                <thead>
                  <tr className="border-b bg-slate-50 text-left text-sm text-slate-600">
                    <th className="p-3">Producto</th>
                    <th className="p-3">Categoría</th>
                    <th className="p-3">Precio USD</th>
                    <th className="p-3">Cantidad</th>
                    <th className="p-3">Subtotal USD</th>
                    <th className="p-3">Subtotal BCV</th>
                  </tr>
                </thead>

                <tbody>
                  {data.items.map((item) => (
                    <tr key={item.id} className="border-b text-sm">
                      <td className="p-3">
                        <p className="font-semibold text-slate-900">
                          {item.name}
                        </p>
                        <p className="text-xs text-slate-500">
                          {item.brand || 'Sin marca'}
                        </p>
                      </td>

                      <td className="p-3 text-slate-700">
                        {item.category_name}
                      </td>

                      <td className="p-3 font-semibold">
                        ${formatMoney(item.unit_price_usd)}
                      </td>

                      <td className="p-3">
                        {formatMoney(item.quantity)} {item.unit}
                      </td>

                      <td className="p-3 font-bold text-emerald-600">
                        ${formatMoney(item.subtotal_usd)}
                      </td>

                      <td className="p-3">
                        Bs {formatMoney(item.subtotal_bcv_bs)}
                      </td>

                      
                    </tr>
                  ))}

                  {data.items.length === 0 && (
                    <tr>
                      <td colSpan="6" className="p-6 text-center text-slate-500">
                        No hay productos marcados para comprar. Vaya al módulo Productos y marque algunos productos.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );

  
}

export default WeeklyPurchase;