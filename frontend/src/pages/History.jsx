import { useEffect, useState } from 'react';
import {
  getPurchasesHistory,
  getPurchaseDetail
} from '../services/purchases.service';

function History({ onGoDashboard, onGoWeeklyPurchase }) {
  const [purchases, setPurchases] = useState([]);
  const [selectedPurchase, setSelectedPurchase] = useState(null);
  const [selectedItems, setSelectedItems] = useState([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    loadHistory();
  }, []);

  const formatMoney = (value) => {
    return Number(value || 0).toLocaleString('es-VE', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  const formatDate = (value) => {
    if (!value) return '—';

    return new Date(value).toLocaleDateString('es-VE', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
  };

  const loadHistory = async () => {
    setLoading(true);
    setMessage('');

    try {
      const response = await getPurchasesHistory();
      setPurchases(response.purchases || []);
    } catch (error) {
      setMessage(
        error.response?.data?.message || 'Error cargando historial de compras.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetail = async (purchaseId) => {
    setDetailLoading(true);
    setMessage('');

    try {
      const response = await getPurchaseDetail(purchaseId);

      setSelectedPurchase(response.purchase);
      setSelectedItems(response.items || []);

      window.scrollTo({
        top: document.body.scrollHeight,
        behavior: 'smooth'
      });
    } catch (error) {
      setMessage(
        error.response?.data?.message || 'Error cargando detalle de compra.'
      );
    } finally {
      setDetailLoading(false);
    }
  };

  const closeDetail = () => {
    setSelectedPurchase(null);
    setSelectedItems([]);
  };

  const totalGeneralUsd = purchases.reduce((sum, item) => {
    return sum + Number(item.total_usd || 0);
  }, 0);

  const promedioCompra = purchases.length > 0
    ? totalGeneralUsd / purchases.length
    : 0;

  const ultimaCompra = purchases.length > 0
    ? purchases[0]
    : null;

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="mx-auto max-w-7xl px-6 py-8">
        <header className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              Historial de Compras
            </h1>
            <p className="mt-1 text-slate-600">
              Consulte las compras semanales guardadas y sus detalles.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={loadHistory}
              className="rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white shadow hover:bg-emerald-700"
            >
              Actualizar
            </button>

            <button
              onClick={onGoWeeklyPurchase}
              className="rounded-xl bg-purple-600 px-5 py-3 font-semibold text-white shadow hover:bg-purple-700"
            >
              Compra Semana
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
            <p className="text-sm text-slate-500">Compras guardadas</p>
            <h2 className="mt-2 text-2xl font-bold text-slate-900">
              {purchases.length}
            </h2>
          </div>

          <div className="rounded-2xl bg-white p-5 shadow">
            <p className="text-sm text-slate-500">Total histórico USD</p>
            <h2 className="mt-2 text-2xl font-bold text-emerald-600">
              ${formatMoney(totalGeneralUsd)}
            </h2>
          </div>

          <div className="rounded-2xl bg-white p-5 shadow">
            <p className="text-sm text-slate-500">Promedio por compra</p>
            <h2 className="mt-2 text-2xl font-bold text-slate-900">
              ${formatMoney(promedioCompra)}
            </h2>
          </div>

          <div className="rounded-2xl bg-white p-5 shadow">
            <p className="text-sm text-slate-500">Última compra</p>
            <h2 className="mt-2 text-2xl font-bold text-slate-900">
              {ultimaCompra ? `$${formatMoney(ultimaCompra.total_usd)}` : '$0.00'}
            </h2>
          </div>
        </section>

        {message && (
          <div className="mb-6 rounded-xl bg-white p-4 text-sm font-semibold text-slate-700 shadow">
            {message}
          </div>
        )}

        <section className="rounded-2xl bg-white p-6 shadow">
          <div className="mb-5 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Compras semanales guardadas
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Cada compra conserva los precios y tasas usados en ese momento.
              </p>
            </div>
          </div>

          {loading ? (
            <p className="text-slate-500">Cargando historial...</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px] border-collapse">
                <thead>
                  <tr className="border-b bg-slate-50 text-left text-sm text-slate-600">
                    <th className="p-3">Semana</th>
                    <th className="p-3">Fecha</th>
                    <th className="p-3">Productos</th>
                    <th className="p-3">Total USD</th>
                    <th className="p-3">Total BCV</th>
                    <th className="p-3">Tasa BCV</th>
                    <th className="p-3">Acciones</th>
                  </tr>
                </thead>

                <tbody>
                  {purchases.map((purchase) => (
                    <tr key={purchase.id} className="border-b text-sm">
                      <td className="p-3 font-semibold text-slate-900">
                        Semana {purchase.week_number} / {purchase.year}
                      </td>

                      <td className="p-3 text-slate-700">
                        {formatDate(purchase.start_date)} - {formatDate(purchase.end_date)}
                      </td>

                      <td className="p-3">
                        {purchase.total_items}
                      </td>

                      <td className="p-3 font-bold text-emerald-600">
                        ${formatMoney(purchase.total_usd)}
                      </td>

                      <td className="p-3">
                        Bs {formatMoney(purchase.total_bcv_bs)}
                      </td>

                      <td className="p-3">
                        {formatMoney(purchase.bcv_rate)}
                      </td>
                      <td className="p-3">
                        <button
                          onClick={() => handleViewDetail(purchase.id)}
                          className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                        >
                          Ver detalle
                        </button>
                      </td>
                    </tr>
                  ))}

                  {purchases.length === 0 && (
                    <tr>
                      <td colSpan="7" className="p-6 text-center text-slate-500">
                        Todavía no hay compras guardadas.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {selectedPurchase && (
          <section className="mt-8 rounded-2xl bg-white p-6 shadow">
            <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Detalle de compra — Semana {selectedPurchase.week_number} / {selectedPurchase.year}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Compra guardada el {formatDate(selectedPurchase.created_at)}
                </p>
              </div>

              <button
                onClick={closeDetail}
                className="rounded-xl bg-slate-200 px-5 py-3 font-semibold text-slate-700 hover:bg-slate-300"
              >
                Cerrar detalle
              </button>
            </div>

            <div className="mb-6 grid gap-6 md:grid-cols-4">
              <div className="rounded-2xl bg-slate-50 p-5">
                <p className="text-sm text-slate-500">Total USD</p>
                <h3 className="mt-2 text-2xl font-bold text-emerald-600">
                  ${formatMoney(selectedPurchase.total_usd)}
                </h3>
              </div>

              <div className="rounded-2xl bg-slate-50 p-5">
                <p className="text-sm text-slate-500">Total BCV</p>
                <h3 className="mt-2 text-2xl font-bold text-slate-900">
                  Bs {formatMoney(selectedPurchase.total_bcv_bs)}
                </h3>
              </div>

              <div className="rounded-2xl bg-slate-50 p-5">
                <p className="text-sm text-slate-500">Productos</p>
                <h3 className="mt-2 text-2xl font-bold text-slate-900">
                  {selectedPurchase.total_items}
                </h3>
              </div>
            </div>

            {selectedPurchase.notes && (
              <div className="mb-6 rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
                <span className="font-semibold">Observaciones: </span>
                {selectedPurchase.notes}
              </div>
            )}

            {detailLoading ? (
              <p className="text-slate-500">Cargando detalle...</p>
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
                    {selectedItems.map((item) => (
                      <tr key={item.id} className="border-b text-sm">
                        <td className="p-3">
                          <p className="font-semibold text-slate-900">
                            {item.product_name}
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

                    {selectedItems.length === 0 && (
                      <tr>
                        <td colSpan="6" className="p-6 text-center text-slate-500">
                          Esta compra no tiene productos asociados.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}

export default History;