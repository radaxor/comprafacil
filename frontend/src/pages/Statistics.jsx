import { useEffect, useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { getDashboardStats } from '../services/stats.service';

function Statistics({ onGoDashboard, onGoHistory, onGoProducts }) {
  const [stats, setStats] = useState({
    general: {},
    last_purchases: [],
    weekly_evolution: [],
    top_categories: [],
    top_products: [],
    most_expensive_products: []
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    setLoading(true);
    setMessage('');

    try {
      const response = await getDashboardStats();
      setStats(response);
    } catch (error) {
      setMessage(
        error.response?.data?.message || 'Error cargando estadísticas.'
      );
    } finally {
      setLoading(false);
    }
  };

  const formatMoney = (value) => {
    return Number(value || 0).toLocaleString('es-VE', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  const weeklyChartData = useMemo(() => {
    return (stats.weekly_evolution || []).map((item) => ({
      semana: `S${item.week_number}`,
      total: Number(item.total_usd || 0),
      productos: Number(item.total_items || 0)
    }));
  }, [stats.weekly_evolution]);

  const categoryChartData = useMemo(() => {
    return (stats.top_categories || []).map((item) => ({
      categoria: item.category_name,
      total: Number(item.total_usd || 0)
    }));
  }, [stats.top_categories]);

  const productsChartData = useMemo(() => {
    return (stats.top_products || []).map((item) => ({
      producto: item.product_name,
      total: Number(item.total_usd || 0)
    }));
  }, [stats.top_products]);

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="mx-auto max-w-7xl px-6 py-8">
        <header className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              Estadísticas
            </h1>
            <p className="mt-1 text-slate-600">
              Análisis básico de compras, productos y categorías.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={loadStats}
              className="rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white shadow hover:bg-emerald-700"
            >
              Actualizar
            </button>

            <button
              onClick={onGoProducts}
              className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow hover:bg-blue-700"
            >
              Productos
            </button>

            <button
              onClick={onGoHistory}
              className="rounded-xl bg-amber-600 px-5 py-3 font-semibold text-white shadow hover:bg-amber-700"
            >
              Historial
            </button>

            <button
              onClick={onGoDashboard}
              className="rounded-xl bg-slate-800 px-5 py-3 font-semibold text-white shadow hover:bg-slate-900"
            >
              Dashboard
            </button>
          </div>
        </header>

        {message && (
          <div className="mb-6 rounded-xl bg-white p-4 text-sm font-semibold text-slate-700 shadow">
            {message}
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl bg-white p-6 shadow">
            <p className="text-slate-500">Cargando estadísticas...</p>
          </div>
        ) : (
          <>
            <section className="mb-6 grid gap-6 md:grid-cols-4">
              <div className="rounded-2xl bg-white p-5 shadow">
                <p className="text-sm text-slate-500">Compras guardadas</p>
                <h2 className="mt-2 text-2xl font-bold text-slate-900">
                  {stats.general?.total_purchases || 0}
                </h2>
              </div>

              <div className="rounded-2xl bg-white p-5 shadow">
                <p className="text-sm text-slate-500">Total histórico USD</p>
                <h2 className="mt-2 text-2xl font-bold text-emerald-600">
                  ${formatMoney(stats.general?.total_usd)}
                </h2>
              </div>

              <div className="rounded-2xl bg-white p-5 shadow">
                <p className="text-sm text-slate-500">Promedio por compra</p>
                <h2 className="mt-2 text-2xl font-bold text-slate-900">
                  ${formatMoney(stats.general?.average_usd)}
                </h2>
              </div>

              <div className="rounded-2xl bg-white p-5 shadow">
                <p className="text-sm text-slate-500">Productos registrados</p>
                <h2 className="mt-2 text-2xl font-bold text-slate-900">
                  {stats.general?.total_products || 0}
                </h2>
              </div>
            </section>

            <section className="mb-6 grid gap-6 md:grid-cols-4">
              <div className="rounded-2xl bg-white p-5 shadow">
                <p className="text-sm text-slate-500">Productos seleccionados</p>
                <h2 className="mt-2 text-2xl font-bold text-purple-600">
                  {stats.general?.selected_products || 0}
                </h2>
              </div>

              <div className="rounded-2xl bg-white p-5 shadow">
                <p className="text-sm text-slate-500">Productos frecuentes</p>
                <h2 className="mt-2 text-2xl font-bold text-blue-600">
                  {stats.general?.frequent_products || 0}
                </h2>
              </div>

              <div className="rounded-2xl bg-white p-5 shadow">
                <p className="text-sm text-slate-500">Compra más alta</p>
                <h2 className="mt-2 text-2xl font-bold text-red-600">
                  ${formatMoney(stats.general?.max_purchase_usd)}
                </h2>
              </div>

              <div className="rounded-2xl bg-white p-5 shadow">
                <p className="text-sm text-slate-500">Ítems comprados históricamente</p>
                <h2 className="mt-2 text-2xl font-bold text-slate-900">
                  {stats.general?.total_items || 0}
                </h2>
              </div>
            </section>

            <section className="mb-6 grid gap-6 lg:grid-cols-2">
              <div className="rounded-2xl bg-white p-6 shadow">
                <h2 className="mb-4 text-xl font-bold text-slate-900">
                  Evolución semanal de compras
                </h2>

                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={weeklyChartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="semana" />
                      <YAxis />
                      <Tooltip formatter={(value) => `$${formatMoney(value)}`} />
                      <Line
                        type="monotone"
                        dataKey="total"
                        strokeWidth={3}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-2xl bg-white p-6 shadow">
                <h2 className="mb-4 text-xl font-bold text-slate-900">
                  Gasto por categoría
                </h2>

                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={categoryChartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="categoria" />
                      <YAxis />
                      <Tooltip formatter={(value) => `$${formatMoney(value)}`} />
                      <Bar dataKey="total" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </section>

            <section className="mb-6 rounded-2xl bg-white p-6 shadow">
              <h2 className="mb-4 text-xl font-bold text-slate-900">
                Productos con mayor gasto acumulado
              </h2>

              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={productsChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="producto" />
                    <YAxis />
                    <Tooltip formatter={(value) => `$${formatMoney(value)}`} />
                    <Bar dataKey="total" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>

            <section className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-2xl bg-white p-6 shadow">
                <h2 className="mb-4 text-xl font-bold text-slate-900">
                  Top productos comprados
                </h2>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[600px] border-collapse">
                    <thead>
                      <tr className="border-b bg-slate-50 text-left text-sm text-slate-600">
                        <th className="p-3">Producto</th>
                        <th className="p-3">Categoría</th>
                        <th className="p-3">Veces</th>
                        <th className="p-3">Total USD</th>
                      </tr>
                    </thead>

                    <tbody>
                      {(stats.top_products || []).map((product, index) => (
                        <tr key={`${product.product_name}-${index}`} className="border-b text-sm">
                          <td className="p-3">
                            <p className="font-semibold text-slate-900">
                              {product.product_name}
                            </p>
                            <p className="text-xs text-slate-500">
                              {product.brand || 'Sin marca'}
                            </p>
                          </td>
                          <td className="p-3">{product.category_name}</td>
                          <td className="p-3">{product.times_bought}</td>
                          <td className="p-3 font-bold text-emerald-600">
                            ${formatMoney(product.total_usd)}
                          </td>
                        </tr>
                      ))}

                      {(stats.top_products || []).length === 0 && (
                        <tr>
                          <td colSpan="4" className="p-6 text-center text-slate-500">
                            No hay datos suficientes todavía.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="rounded-2xl bg-white p-6 shadow">
                <h2 className="mb-4 text-xl font-bold text-slate-900">
                  Productos más costosos registrados
                </h2>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[600px] border-collapse">
                    <thead>
                      <tr className="border-b bg-slate-50 text-left text-sm text-slate-600">
                        <th className="p-3">Producto</th>
                        <th className="p-3">Precio USD</th>
                        <th className="p-3">Cantidad</th>
                        <th className="p-3">Subtotal estimado</th>
                      </tr>
                    </thead>

                    <tbody>
                      {(stats.most_expensive_products || []).map((product, index) => (
                        <tr key={`${product.name}-${index}`} className="border-b text-sm">
                          <td className="p-3">
                            <p className="font-semibold text-slate-900">
                              {product.name}
                            </p>
                            <p className="text-xs text-slate-500">
                              {product.brand || 'Sin marca'}
                            </p>
                          </td>
                          <td className="p-3 font-semibold">
                            ${formatMoney(product.current_price_usd)}
                          </td>
                          <td className="p-3">
                            {formatMoney(product.default_quantity)} {product.unit}
                          </td>
                          <td className="p-3 font-bold text-emerald-600">
                            ${formatMoney(product.estimated_subtotal)}
                          </td>
                        </tr>
                      ))}

                      {(stats.most_expensive_products || []).length === 0 && (
                        <tr>
                          <td colSpan="4" className="p-6 text-center text-slate-500">
                            No hay productos registrados.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}

export default Statistics;