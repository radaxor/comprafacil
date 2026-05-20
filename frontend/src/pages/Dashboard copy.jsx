import { useEffect, useMemo, useState } from 'react';
import { getDashboardStats } from '../services/stats.service';
import {
  getProducts,
  toggleProduct
} from '../services/products.service';
import api from '../services/api';
import { brand } from '../assets/brand/brand';

function Dashboard({
  onLogout,
  onGoProducts,
  onGoWeeklyPurchase,
  onGoHistory,
  onGoStatistics
}) {
  const [backendStatus, setBackendStatus] = useState('Verificando...');
  const [dbStatus, setDbStatus] = useState('Verificando...');

  const [stats, setStats] = useState({
    general: {},
    last_purchases: [],
    weekly_evolution: [],
    top_categories: [],
    top_products: [],
    most_expensive_products: []
  });

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [productsLoading, setProductsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [productMessage, setProductMessage] = useState('');
  const [productSearch, setProductSearch] = useState('');

  const user = JSON.parse(localStorage.getItem('comprafacil_user') || '{}');
  const household = JSON.parse(localStorage.getItem('comprafacil_household') || '{}');

  useEffect(() => {
    loadDashboard();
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

  const probarServicios = async () => {
    try {
      const backendResponse = await fetch('http://localhost:4000');
      const backendData = await backendResponse.json();

      setBackendStatus(`${backendData.app} - ${backendData.status}`);
    } catch (error) {
      setBackendStatus('Backend no disponible');
    }

    try {
      const dbResponse = await api.get('/test-db', {
        timeout: 3000
      });

      setDbStatus(dbResponse.data.message);
    } catch (error) {
      setDbStatus('MySQL no disponible');
    }
  };

  const loadActiveProducts = async () => {
    setProductsLoading(true);
    setProductMessage('');

    try {
      const response = await getProducts();
      setProducts(response.products || []);
    } catch (error) {
      setProductMessage(
        error.response?.data?.message || 'Error cargando lista activa de productos.'
      );
    } finally {
      setProductsLoading(false);
    }
  };

  const loadDashboard = async () => {
    setLoading(true);
    setMessage('');

    await probarServicios();

    try {
      const response = await getDashboardStats();
      setStats(response);
    } catch (error) {
      setMessage(
        error.response?.data?.message || 'Error cargando datos del dashboard.'
      );
    }

    await loadActiveProducts();

    setLoading(false);
  };

  const handleToggleProduct = async (product) => {
    try {
      await toggleProduct(product.id);

      setProducts((currentProducts) =>
        currentProducts.map((item) =>
          item.id === product.id
            ? { ...item, is_selected: !Boolean(item.is_selected) }
            : item
        )
      );

      setProductMessage('');

      setStats((currentStats) => {
        const wasSelected = Boolean(product.is_selected);
        const currentSelected = Number(currentStats.general?.selected_products || 0);

        return {
          ...currentStats,
          general: {
            ...currentStats.general,
            selected_products: wasSelected
              ? Math.max(currentSelected - 1, 0)
              : currentSelected + 1
          }
        };
      });

    } catch (error) {
      setProductMessage(
        error.response?.data?.message || 'Error actualizando el producto.'
      );
    }
  };

  const dashboardInsights = useMemo(() => {
    const general = stats.general || {};
    const topCategory = stats.top_categories?.[0];
    const topProduct = stats.top_products?.[0];
    const lastPurchase = stats.last_purchases?.[0];

    return {
      topCategory,
      topProduct,
      lastPurchase,
      hasPurchases: Number(general.total_purchases || 0) > 0,
      hasProducts: Number(general.total_products || 0) > 0
    };
  }, [stats]);

  const filteredDashboardProducts = useMemo(() => {
    return products.filter((product) => {
      const text = `${product.name || ''} ${product.brand || ''} ${product.category_name || ''}`.toLowerCase();
      return text.includes(productSearch.toLowerCase());
    });
  }, [products, productSearch]);

  const selectedDashboardProducts = useMemo(() => {
    return products.filter((product) => Boolean(product.is_selected));
  }, [products]);

  const unselectedDashboardProducts = useMemo(() => {
    return products.filter((product) => !Boolean(product.is_selected));
  }, [products]);

  const dashboardWeeklyTotal = useMemo(() => {
    return selectedDashboardProducts.reduce((total, product) => {
      const price = Number(product.current_price_usd || 0);
      const quantity = Number(product.default_quantity || 0);

      return total + price * quantity;
    }, 0);
  }, [selectedDashboardProducts]);

  const completionPercentage = useMemo(() => {
    if (products.length === 0) return 0;

    return Math.round((selectedDashboardProducts.length / products.length) * 100);
  }, [products.length, selectedDashboardProducts.length]);

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="mx-auto max-w-7xl px-6 py-8">
        <header className="mb-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-4">
              <img
                src={brand.logo}
                alt={brand.name}
                className="h-16 w-auto object-contain"
              />

              <div>
                <h1 className="text-3xl font-bold text-slate-900">
                  {brand.name}
                </h1>

                <p className="mt-1 text-slate-600">
                  Control inteligente de compras del hogar
                </p>

                <p className="mt-2 text-sm text-slate-500">
                  Usuario:{' '}
                  <span className="font-semibold">
                    {user.full_name || 'Sin usuario'}
                  </span>{' '}
                  · Hogar:{' '}
                  <span className="font-semibold">
                    {household.name || 'Sin hogar'}
                  </span>{' '}
                  · Rol:{' '}
                  <span className="font-semibold">
                    {household.role || 'Sin rol'}
                  </span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={loadDashboard}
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
                onClick={onGoWeeklyPurchase}
                className="rounded-xl bg-purple-600 px-5 py-3 font-semibold text-white shadow hover:bg-purple-700"
              >
                Compra Semana
              </button>

              <button
                onClick={onGoHistory}
                className="rounded-xl bg-amber-600 px-5 py-3 font-semibold text-white shadow hover:bg-amber-700"
              >
                Historial
              </button>

              <button
                onClick={onGoStatistics}
                className="rounded-xl bg-cyan-600 px-5 py-3 font-semibold text-white shadow hover:bg-cyan-700"
              >
                Estadísticas
              </button>

              <button
                onClick={onLogout}
                className="rounded-xl bg-slate-800 px-5 py-3 font-semibold text-white shadow hover:bg-slate-900"
              >
                Cerrar sesión
              </button>
            </div>
          </div>
        </header>

        {message && (
          <div className="mb-6 rounded-xl bg-white p-4 text-sm font-semibold text-slate-700 shadow">
            {message}
          </div>
        )}

        {loading && (
          <div className="mb-6 rounded-xl bg-white p-4 text-sm text-slate-600 shadow">
            Actualizando dashboard...
          </div>
        )}

        <section className="mb-6 grid gap-6 md:grid-cols-4">
          <div className="rounded-2xl bg-white p-5 shadow">
            <p className="text-sm text-slate-500">
              Total histórico USD
            </p>
            <h2 className="mt-2 text-2xl font-bold text-emerald-600">
              ${formatMoney(stats.general?.total_usd)}
            </h2>
            <p className="mt-2 text-xs text-slate-500">
              Suma de compras guardadas
            </p>
          </div>

          <div className="rounded-2xl bg-white p-5 shadow">
            <p className="text-sm text-slate-500">
              Compras guardadas
            </p>
            <h2 className="mt-2 text-2xl font-bold text-slate-900">
              {stats.general?.total_purchases || 0}
            </h2>
            <p className="mt-2 text-xs text-slate-500">
              Historial semanal
            </p>
          </div>

          <div className="rounded-2xl bg-white p-5 shadow">
            <p className="text-sm text-slate-500">
              Promedio por compra
            </p>
            <h2 className="mt-2 text-2xl font-bold text-slate-900">
              ${formatMoney(stats.general?.average_usd)}
            </h2>
            <p className="mt-2 text-xs text-slate-500">
              Gasto promedio semanal
            </p>
          </div>

          <div className="rounded-2xl bg-white p-5 shadow">
            <p className="text-sm text-slate-500">
              Compra más alta
            </p>
            <h2 className="mt-2 text-2xl font-bold text-red-600">
              ${formatMoney(stats.general?.max_purchase_usd)}
            </h2>
            <p className="mt-2 text-xs text-slate-500">
              Mayor compra registrada
            </p>
          </div>
        </section>

        <section className="mb-6 grid gap-6 md:grid-cols-4">
          <div className="rounded-2xl bg-white p-5 shadow">
            <p className="text-sm text-slate-500">
              Productos registrados
            </p>
            <h2 className="mt-2 text-2xl font-bold text-slate-900">
              {products.length || stats.general?.total_products || 0}
            </h2>
            <p className="mt-2 text-xs text-slate-500">
              Lista general
            </p>
          </div>

          <div className="rounded-2xl bg-white p-5 shadow">
            <p className="text-sm text-slate-500">
              Seleccionados esta semana
            </p>
            <h2 className="mt-2 text-2xl font-bold text-purple-600">
              {selectedDashboardProducts.length}
            </h2>
            <p className="mt-2 text-xs text-slate-500">
              Productos marcados para comprar
            </p>
          </div>

          <div className="rounded-2xl bg-white p-5 shadow">
            <p className="text-sm text-slate-500">
              Productos frecuentes
            </p>
            <h2 className="mt-2 text-2xl font-bold text-blue-600">
              {stats.general?.frequent_products || 0}
            </h2>
            <p className="mt-2 text-xs text-slate-500">
              Productos importantes
            </p>
          </div>

          <div className="rounded-2xl bg-white p-5 shadow">
            <p className="text-sm text-slate-500">
              Total estimado semana
            </p>
            <h2 className="mt-2 text-2xl font-bold text-emerald-600">
              ${formatMoney(dashboardWeeklyTotal)}
            </h2>
            <p className="mt-2 text-xs text-slate-500">
              Según productos marcados
            </p>
          </div>
        </section>

        <section className="mb-6 rounded-2xl bg-white p-6 shadow">
          <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Lista activa de la semana
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Marque aquí los productos que necesita comprar. Esta es la lista principal de trabajo.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={loadActiveProducts}
                className="rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white shadow hover:bg-emerald-700"
              >
                Actualizar lista
              </button>

              <button
                onClick={onGoWeeklyPurchase}
                className="rounded-xl bg-purple-600 px-5 py-3 font-semibold text-white shadow hover:bg-purple-700"
              >
                Revisar compra
              </button>

              <button
                onClick={onGoProducts}
                className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow hover:bg-blue-700"
              >
                Administrar productos
              </button>
            </div>
          </div>

          <div className="mb-6 grid gap-4 md:grid-cols-4">
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">
                Productos en lista
              </p>
              <h3 className="mt-2 text-2xl font-bold text-slate-900">
                {products.length}
              </h3>
            </div>

            <div className="rounded-xl bg-emerald-50 p-4">
              <p className="text-sm text-slate-500">
                Marcados para comprar
              </p>
              <h3 className="mt-2 text-2xl font-bold text-emerald-600">
                {selectedDashboardProducts.length}
              </h3>
            </div>

            <div className="rounded-xl bg-amber-50 p-4">
              <p className="text-sm text-slate-500">
                Pendientes / no marcados
              </p>
              <h3 className="mt-2 text-2xl font-bold text-amber-600">
                {unselectedDashboardProducts.length}
              </h3>
            </div>

            <div className="rounded-xl bg-purple-50 p-4">
              <p className="text-sm text-slate-500">
                Total estimado
              </p>
              <h3 className="mt-2 text-2xl font-bold text-purple-600">
                ${formatMoney(dashboardWeeklyTotal)}
              </h3>
            </div>
          </div>

          <div className="mb-6">
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="font-semibold text-slate-700">
                Progreso de selección semanal
              </span>

              <span className="font-bold text-emerald-600">
                {completionPercentage}%
              </span>
            </div>

            <div className="h-3 overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-emerald-600 transition-all"
                style={{ width: `${completionPercentage}%` }}
              />
            </div>
          </div>

          <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <input
              value={productSearch}
              onChange={(event) => setProductSearch(event.target.value)}
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500 md:max-w-md"
              placeholder="Buscar producto, marca o categoría..."
            />

            <p className="text-sm text-slate-500">
              Mostrando {filteredDashboardProducts.length} productos
            </p>
          </div>

          {productMessage && (
            <div className="mb-5 rounded-xl bg-slate-50 p-4 text-sm font-semibold text-slate-700">
              {productMessage}
            </div>
          )}

          {productsLoading ? (
            <p className="text-slate-500">
              Cargando lista activa...
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] border-collapse">
                <thead>
                  <tr className="border-b bg-slate-50 text-left text-sm text-slate-600">
                    <th className="p-3">Comprar</th>
                    <th className="p-3">Producto</th>
                    <th className="p-3">Categoría</th>
                    <th className="p-3">Precio USD</th>
                    <th className="p-3">Cantidad</th>
                    <th className="p-3">Subtotal</th>
                    <th className="p-3">Estado</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredDashboardProducts.map((product) => {
                    const subtotal =
                      Number(product.current_price_usd || 0) *
                      Number(product.default_quantity || 0);

                    const isSelected = Boolean(product.is_selected);

                    return (
                      <tr
                        key={product.id}
                        className={`border-b text-sm ${
                          isSelected ? 'bg-emerald-50/60' : 'bg-white'
                        }`}
                      >
                        <td className="p-3">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => handleToggleProduct(product)}
                            className="h-5 w-5 cursor-pointer"
                          />
                        </td>

                        <td className="p-3">
                          <p className="font-semibold text-slate-900">
                            {product.name}
                          </p>

                          <p className="text-xs text-slate-500">
                            {product.brand || 'Sin marca'}
                          </p>
                        </td>

                        <td className="p-3 text-slate-700">
                          {product.category_name}
                        </td>

                        <td className="p-3 font-semibold text-slate-900">
                          ${formatMoney(product.current_price_usd)}
                        </td>

                        <td className="p-3 text-slate-700">
                          {formatMoney(product.default_quantity)} {product.unit}
                        </td>

                        <td className="p-3 font-bold text-emerald-600">
                          ${formatMoney(subtotal)}
                        </td>

                        <td className="p-3">
                          {isSelected ? (
                            <span className="rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold text-white">
                              Comprar
                            </span>
                          ) : (
                            <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-bold text-slate-600">
                              No marcado
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}

                  {filteredDashboardProducts.length === 0 && (
                    <tr>
                      <td colSpan="7" className="p-6 text-center text-slate-500">
                        No hay productos registrados o no coinciden con la búsqueda.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="mb-6 grid gap-6 lg:grid-cols-3">
          <div className="rounded-2xl bg-white p-6 shadow">
            <h2 className="text-xl font-bold text-slate-900">
              Resumen inteligente
            </h2>

            <div className="mt-5 space-y-4">
              <div className="rounded-xl bg-emerald-50 p-4">
                <p className="text-sm font-semibold text-slate-700">
                  Categoría con mayor gasto
                </p>

                <p className="mt-1 text-lg font-bold text-emerald-700">
                  {dashboardInsights.topCategory?.category_name || 'Sin datos'}
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  ${formatMoney(dashboardInsights.topCategory?.total_usd)}
                </p>
              </div>

              <div className="rounded-xl bg-blue-50 p-4">
                <p className="text-sm font-semibold text-slate-700">
                  Producto con mayor gasto acumulado
                </p>

                <p className="mt-1 text-lg font-bold text-blue-700">
                  {dashboardInsights.topProduct?.product_name || 'Sin datos'}
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  ${formatMoney(dashboardInsights.topProduct?.total_usd)}
                </p>
              </div>

              <div className="rounded-xl bg-amber-50 p-4">
                <p className="text-sm font-semibold text-slate-700">
                  Última compra guardada
                </p>

                <p className="mt-1 text-lg font-bold text-amber-700">
                  {dashboardInsights.lastPurchase
                    ? `$${formatMoney(dashboardInsights.lastPurchase.total_usd)}`
                    : 'Sin compras'}
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  {dashboardInsights.lastPurchase
                    ? `Semana ${dashboardInsights.lastPurchase.week_number} / ${dashboardInsights.lastPurchase.year}`
                    : 'Guarde una compra semanal para ver datos'}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow lg:col-span-2">
            <h2 className="text-xl font-bold text-slate-900">
              Últimas compras
            </h2>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[700px] border-collapse">
                <thead>
                  <tr className="border-b bg-slate-50 text-left text-sm text-slate-600">
                    <th className="p-3">Semana</th>
                    <th className="p-3">Fecha</th>
                    <th className="p-3">Productos</th>
                    <th className="p-3">Total USD</th>
                    <th className="p-3">Total BCV</th>
                  </tr>
                </thead>

                <tbody>
                  {(stats.last_purchases || []).map((purchase) => (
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
                    </tr>
                  ))}

                  {(stats.last_purchases || []).length === 0 && (
                    <tr>
                      <td colSpan="5" className="p-6 text-center text-slate-500">
                        Todavía no hay compras guardadas.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <button
              onClick={onGoHistory}
              className="mt-5 rounded-xl bg-amber-600 px-5 py-3 font-semibold text-white shadow hover:bg-amber-700"
            >
              Ver historial completo
            </button>
          </div>
        </section>

        <section className="mb-6 grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl bg-white p-6 shadow">
            <h2 className="text-xl font-bold text-slate-900">
              Top categorías
            </h2>

            <div className="mt-5 space-y-3">
              {(stats.top_categories || []).slice(0, 5).map((category, index) => (
                <div
                  key={`${category.category_name}-${index}`}
                  className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3"
                >
                  <div>
                    <p className="font-semibold text-slate-800">
                      {category.category_name}
                    </p>

                    <p className="text-sm text-slate-500">
                      Veces comprada: {category.times_bought}
                    </p>
                  </div>

                  <p className="font-bold text-emerald-600">
                    ${formatMoney(category.total_usd)}
                  </p>
                </div>
              ))}

              {(stats.top_categories || []).length === 0 && (
                <p className="rounded-xl bg-slate-50 p-4 text-slate-500">
                  Sin datos de categorías todavía.
                </p>
              )}
            </div>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow">
            <h2 className="text-xl font-bold text-slate-900">
              Productos más costosos
            </h2>

            <div className="mt-5 space-y-3">
              {(stats.most_expensive_products || []).slice(0, 5).map((product, index) => (
                <div
                  key={`${product.name}-${index}`}
                  className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3"
                >
                  <div>
                    <p className="font-semibold text-slate-800">
                      {product.name}
                    </p>

                    <p className="text-sm text-slate-500">
                      {product.brand || 'Sin marca'} · {product.unit}
                    </p>
                  </div>

                  <p className="font-bold text-red-600">
                    ${formatMoney(product.current_price_usd)}
                  </p>
                </div>
              ))}

              {(stats.most_expensive_products || []).length === 0 && (
                <p className="rounded-xl bg-slate-50 p-4 text-slate-500">
                  Sin productos registrados todavía.
                </p>
              )}
            </div>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-3">
          <button
            onClick={onGoProducts}
            className="rounded-2xl bg-white p-6 text-left shadow hover:shadow-lg"
          >
            <p className="text-sm font-semibold text-blue-600">
              Gestionar
            </p>

            <h3 className="mt-2 text-xl font-bold text-slate-900">
              Productos
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Agregue, edite, marque o elimine productos de la lista general.
            </p>
          </button>

          <button
            onClick={onGoWeeklyPurchase}
            className="rounded-2xl bg-white p-6 text-left shadow hover:shadow-lg"
          >
            <p className="text-sm font-semibold text-purple-600">
              Comprar
            </p>

            <h3 className="mt-2 text-xl font-bold text-slate-900">
              Compra de la Semana
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Revise productos marcados y guarde la compra semanal.
            </p>
          </button>

          <button
            onClick={onGoStatistics}
            className="rounded-2xl bg-white p-6 text-left shadow hover:shadow-lg"
          >
            <p className="text-sm font-semibold text-cyan-600">
              Analizar
            </p>

            <h3 className="mt-2 text-xl font-bold text-slate-900">
              Estadísticas
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Consulte tendencias, gasto por categoría y productos principales.
            </p>
          </button>
        </section>

        <section className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl bg-white p-6 shadow">
            <h2 className="text-xl font-bold text-slate-900">
              Estado técnico
            </h2>

            <div className="mt-5 space-y-3">
              <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
                <span className="font-medium text-slate-700">
                  Backend
                </span>

                <span className="text-sm font-semibold text-slate-600">
                  {backendStatus}
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
                <span className="font-medium text-slate-700">
                  MySQL
                </span>

                <span className="text-sm font-semibold text-slate-600">
                  {dbStatus}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow">
            <h2 className="text-xl font-bold text-slate-900">
              Próxima fase sugerida
            </h2>

            <p className="mt-3 text-slate-600">
              El sistema ya permite gestionar productos, marcar la lista activa,
              guardar compras semanales, consultar historial y revisar estadísticas.
              El siguiente paso recomendado es permitir editar cantidades directamente
              desde esta lista activa.
            </p>

            <button
              onClick={onGoProducts}
              className="mt-5 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow hover:bg-blue-700"
            >
              Ir a Productos
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

export default Dashboard;