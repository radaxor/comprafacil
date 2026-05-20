import { useEffect, useMemo, useState } from 'react';
import { getDashboardStats } from '../services/stats.service';
import {
  getProducts,
  toggleProduct
} from '../services/products.service';
import { saveWeeklyPurchase } from '../services/purchases.service';
import { brand } from '../assets/brand/brand';

function Dashboard({
  onLogout,
  onGoProducts,
  onGoWeeklyPurchase,
  onGoHistory,
  onGoStatistics
}) {
  const [stats, setStats] = useState({
    general: {},
    last_purchases: [],
    top_categories: [],
    top_products: []
  });

  const [products, setProducts] = useState([]);
  const [activeCategory, setActiveCategory] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [productSearch, setProductSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');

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

  const loadDashboard = async () => {
    setLoading(true);
    setMessage('');

    try {
      const [statsResponse, productsResponse] = await Promise.all([
        getDashboardStats(),
        getProducts()
      ]);

      const loadedProducts = productsResponse.products || [];

      setStats(statsResponse);
      setProducts(loadedProducts);

      const firstSelected = loadedProducts.find((product) =>
        Boolean(product.is_selected)
      );

      if (firstSelected) {
        setActiveCategory(firstSelected.category_name || 'Sin categoría');
      } else if (loadedProducts.length > 0) {
        setActiveCategory(loadedProducts[0].category_name || 'Sin categoría');
      } else {
        setActiveCategory(null);
      }

    } catch (error) {
      setMessage(
        error.response?.data?.message || 'Error cargando el dashboard.'
      );
    } finally {
      setLoading(false);
    }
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

      setMessage('');
    } catch (error) {
      setMessage(
        error.response?.data?.message || 'Error actualizando producto.'
      );
    }
  };

  const selectedProducts = useMemo(() => {
    return products.filter((product) => Boolean(product.is_selected));
  }, [products]);

  const pendingProducts = useMemo(() => {
    return products.filter((product) => !Boolean(product.is_selected));
  }, [products]);

  const frequentProducts = useMemo(() => {
    return products.filter((product) => Boolean(product.is_frequent));
  }, [products]);

  const weeklyTotal = useMemo(() => {
    return selectedProducts.reduce((total, product) => {
      const price = Number(product.current_price_usd || 0);
      const quantity = Number(product.default_quantity || 0);

      return total + price * quantity;
    }, 0);
  }, [selectedProducts]);

  const completionPercentage = useMemo(() => {
    if (products.length === 0) return 0;

    return Math.round((selectedProducts.length / products.length) * 100);
  }, [products.length, selectedProducts.length]);

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (activeFilter === 'selected') {
      list = selectedProducts;
    }

    if (activeFilter === 'pending') {
      list = pendingProducts;
    }

    if (activeFilter === 'frequent') {
      list = frequentProducts;
    }

    if (productSearch.trim()) {
      const search = productSearch.toLowerCase();

      list = list.filter((product) => {
        const text = `
          ${product.name || ''}
          ${product.brand || ''}
          ${product.category_name || ''}
        `.toLowerCase();

        return text.includes(search);
      });
    }

    return list;
  }, [
    products,
    selectedProducts,
    pendingProducts,
    frequentProducts,
    activeFilter,
    productSearch
  ]);

  const productsByCategory = useMemo(() => {
    const grouped = {};

    filteredProducts.forEach((product) => {
      const category = product.category_name || 'Sin categoría';

      if (!grouped[category]) {
        grouped[category] = [];
      }

      grouped[category].push(product);
    });

    return grouped;
  }, [filteredProducts]);

  const categorySummary = useMemo(() => {
    const summary = {};

    products.forEach((product) => {
      const category = product.category_name || 'Sin categoría';

      if (!summary[category]) {
        summary[category] = {
          total: 0,
          selected: 0,
          pending: 0,
          totalAmount: 0
        };
      }

      const price = Number(product.current_price_usd || 0);
      const quantity = Number(product.default_quantity || 0);
      const subtotal = price * quantity;

      summary[category].total += 1;

      if (Boolean(product.is_selected)) {
        summary[category].selected += 1;
        summary[category].totalAmount += subtotal;
      } else {
        summary[category].pending += 1;
      }
    });

    return summary;
  }, [products]);

  const handleCategoryClick = (category) => {
    setActiveCategory((currentCategory) =>
      currentCategory === category ? null : category
    );
  };

  const handleSaveWeeklyPurchase = async () => {
    if (selectedProducts.length === 0) {
      setMessage('Debe marcar al menos un producto para guardar la compra semanal.');
      return;
    }

    const confirmSave = window.confirm(
      '¿Desea guardar esta lista como compra semanal?'
    );

    if (!confirmSave) return;

    setSaving(true);
    setMessage('');

    try {
      const response = await saveWeeklyPurchase({
        notes: 'Compra guardada desde el Dashboard principal.'
      });

      setMessage(response.message || 'Compra semanal guardada correctamente.');
      await loadDashboard();
    } catch (error) {
      const status = error.response?.status;
      const duplicateMessage = error.response?.data?.message;

      if (status === 409) {
        setMessage(
          duplicateMessage || 'Ya existe una lista igual guardada para esta semana.'
        );
      } else {
        setMessage(
          error.response?.data?.message || 'Error guardando compra semanal.'
        );
      }
    } finally {
      setSaving(false);
    }
  };

  const lastPurchase = stats.last_purchases?.[0] || null;

  return (
    <div className="min-h-screen bg-slate-100 pb-28">
      <div className="mx-auto max-w-6xl px-4 py-6 md:px-6">
        <header className="mb-6 rounded-3xl bg-white p-5 shadow">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-4">
              <img
                src={brand.logo}
                alt={brand.name}
                className="h-16 w-auto object-contain"
              />

              <div>
                <h1 className="text-2xl font-bold text-slate-900 md:text-3xl">
                  Lista de esta semana
                </h1>

                <p className="mt-1 text-sm text-slate-500">
                  {household.name || 'Hogar'} · {user.full_name || 'Usuario'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={onGoProducts}
                className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-blue-700"
              >
                Productos
              </button>

              <button
                onClick={onGoHistory}
                className="rounded-xl bg-amber-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-amber-700"
              >
                Historial
              </button>

              <button
                onClick={onGoStatistics}
                className="rounded-xl bg-cyan-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-cyan-700"
              >
                Estadísticas
              </button>

              <button
                onClick={onLogout}
                className="rounded-xl bg-slate-800 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-slate-900"
              >
                Salir
              </button>
            </div>
          </div>
        </header>
        {message && (
          <div className="mb-5 rounded-2xl bg-white p-4 text-sm font-semibold text-slate-700 shadow">
            {message}
          </div>
        )}

        <section className="mb-5 grid gap-4 md:grid-cols-4">
          <div className="rounded-3xl bg-emerald-600 p-5 text-white shadow">
            <p className="text-sm text-emerald-100">
              Total estimado
            </p>
            <h2 className="mt-2 text-3xl font-bold">
              ${formatMoney(weeklyTotal)}
            </h2>
          </div>

          <div className="rounded-3xl bg-white p-5 shadow">
            <p className="text-sm text-slate-500">
              Marcados
            </p>
            <h2 className="mt-2 text-3xl font-bold text-slate-900">
              {selectedProducts.length}
            </h2>
          </div>

          <div className="rounded-3xl bg-white p-5 shadow">
            <p className="text-sm text-slate-500">
              Pendientes
            </p>
            <h2 className="mt-2 text-3xl font-bold text-amber-600">
              {pendingProducts.length}
            </h2>
          </div>

          <div className="rounded-3xl bg-white p-5 shadow">
            <p className="text-sm text-slate-500">
              Productos
            </p>
            <h2 className="mt-2 text-3xl font-bold text-slate-900">
              {products.length}
            </h2>
          </div>
        </section>

        <section className="mb-5 rounded-3xl bg-white p-5 shadow">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm font-semibold text-slate-700">
              Avance de la lista
            </p>

            <p className="text-sm font-bold text-emerald-600">
              {completionPercentage}%
            </p>
          </div>

          <div className="h-3 overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-emerald-600 transition-all duration-500"
              style={{ width: `${completionPercentage}%` }}
            />
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-sm font-semibold text-slate-700">
                Última compra guardada
              </p>

              <p className="mt-1 text-sm text-slate-500">
                {lastPurchase
                  ? `Semana ${lastPurchase.week_number} / ${lastPurchase.year} · $${formatMoney(lastPurchase.total_usd)}`
                  : 'Todavía no hay compras guardadas.'}
              </p>
            </div>

            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-sm font-semibold text-slate-700">
                Promedio histórico
              </p>

              <p className="mt-1 text-sm text-slate-500">
                ${formatMoney(stats.general?.average_usd)} por compra guardada
              </p>
            </div>
          </div>
        </section>

        <section className="mb-5 rounded-3xl bg-white p-5 shadow">
          <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <input
              value={productSearch}
              onChange={(event) => setProductSearch(event.target.value)}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500 lg:max-w-md"
              placeholder="Buscar producto, marca o categoría..."
            />

            <button
              onClick={loadDashboard}
              className="rounded-2xl bg-slate-800 px-5 py-3 text-sm font-semibold text-white shadow hover:bg-slate-900"
            >
              Actualizar lista
            </button>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1">
            <button
              onClick={() => setActiveFilter('all')}
              className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold ${
                activeFilter === 'all'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              Todos ({products.length})
            </button>

            <button
              onClick={() => setActiveFilter('selected')}
              className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold ${
                activeFilter === 'selected'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              Por comprar ({selectedProducts.length})
            </button>

            <button
              onClick={() => setActiveFilter('pending')}
              className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold ${
                activeFilter === 'pending'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              Pendientes ({pendingProducts.length})
            </button>

            <button
              onClick={() => setActiveFilter('frequent')}
              className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold ${
                activeFilter === 'frequent'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              Frecuentes ({frequentProducts.length})
            </button>
          </div>
        </section>

        {loading ? (
          <section className="rounded-3xl bg-white p-6 shadow">
            <p className="text-slate-500">
              Cargando lista de compras...
            </p>
          </section>
        ) : (
          <section className="space-y-3">
            {Object.entries(productsByCategory).map(([category, categoryProducts]) => {
              const isExpanded =
                activeCategory === category || Boolean(productSearch.trim());

              const summary = categorySummary[category] || {
                total: 0,
                selected: 0,
                pending: 0,
                totalAmount: 0
              };

              const categoryProgress = summary.total > 0
                ? Math.round((summary.selected / summary.total) * 100)
                : 0;

              return (
                <div
                  key={category}
                  className={`overflow-hidden rounded-3xl border bg-white shadow transition-all duration-300 ${
                    isExpanded
                      ? 'border-emerald-200 shadow-md'
                      : 'border-transparent hover:border-slate-200 hover:shadow-md'
                  }`}
                >
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => handleCategoryClick(category)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        handleCategoryClick(category);
                      }
                    }}
                    className="cursor-pointer px-5 py-4 transition hover:bg-slate-50"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-col gap-2 md:flex-row md:items-center md:gap-3">
                          <h2 className="truncate text-base font-bold text-slate-900 md:text-lg">
                            {category}
                          </h2>

                          <div className="flex flex-wrap gap-2">
                            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                              {summary.selected}/{summary.total}
                            </span>

                            <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">
                              {summary.pending} pendientes
                            </span>
                          </div>
                        </div>

                        <div className="mt-3 flex items-center gap-3">
                          <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
                            <div
                              className="h-full rounded-full bg-emerald-600 transition-all duration-500"
                              style={{ width: `${categoryProgress}%` }}
                            />
                          </div>

                          <span className="text-xs font-bold text-slate-500">
                            {categoryProgress}%
                          </span>
                        </div>
                      </div>

                      <div className="text-right">
                        <p className="text-sm font-bold text-emerald-600">
                          ${formatMoney(summary.totalAmount)}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          {isExpanded ? 'Tocar para cerrar' : 'Tocar para abrir'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div
                    className={`grid transition-all duration-300 ease-in-out ${
                      isExpanded
                        ? 'grid-rows-[1fr] opacity-100'
                        : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="divide-y border-t bg-white">
                        {categoryProducts.map((product) => {
                          const isSelected = Boolean(product.is_selected);
                          const price = Number(product.current_price_usd || 0);
                          const quantity = Number(product.default_quantity || 0);
                          const subtotal = price * quantity;

                          return (
                            <div
                              key={product.id}
                              className={`flex items-center gap-4 px-5 py-4 transition ${
                                isSelected ? 'bg-emerald-50/70' : 'bg-white'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => handleToggleProduct(product)}
                                onClick={(event) => event.stopPropagation()}
                                className="h-6 w-6 cursor-pointer"
                              />

                              <div className="min-w-0 flex-1">
                                <div className="flex flex-col gap-1 md:flex-row md:items-center md:justify-between">
                                  <div>
                                    <p
                                      className={`font-semibold ${
                                        isSelected
                                          ? 'text-emerald-800'
                                          : 'text-slate-900'
                                      }`}
                                    >
                                      {product.name}
                                    </p>

                                    <p className="text-xs text-slate-500">
                                      {product.brand || 'Sin marca'} · {quantity} {product.unit}
                                    </p>
                                  </div>

                                  <div className="text-left md:text-right">
                                    <p className="font-bold text-slate-900">
                                      ${formatMoney(subtotal)}
                                    </p>

                                    <p className="text-xs text-slate-500">
                                      ${formatMoney(price)} c/u
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            {filteredProducts.length === 0 && (
              <div className="rounded-3xl bg-white p-8 text-center shadow">
                <p className="font-semibold text-slate-700">
                  No hay productos para mostrar.
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  Cambie el filtro o agregue productos a la lista general.
                </p>

                <button
                  onClick={onGoProducts}
                  className="mt-5 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow hover:bg-blue-700"
                >
                  Ir a productos
                </button>
              </div>
            )}
          </section>
        )}
      </div>

      <div className="fixed bottom-0 left-0 right-0 z-40 border-t bg-white/95 px-4 py-3 shadow-2xl backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Total estimado de la semana
            </p>

            <p className="text-2xl font-bold text-emerald-600">
              ${formatMoney(weeklyTotal)}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={onGoWeeklyPurchase}
              className="rounded-xl bg-purple-600 px-5 py-3 text-sm font-semibold text-white shadow hover:bg-purple-700"
            >
              Revisar compra
            </button>

            <button
              onClick={handleSaveWeeklyPurchase}
              disabled={saving || selectedProducts.length === 0}
              className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? 'Guardando...' : 'Guardar compra'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;