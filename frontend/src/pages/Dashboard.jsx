import { useEffect, useMemo, useState } from 'react';
import { getDashboardStats } from '../services/stats.service';
import {
  getProducts,
  toggleProduct,
  updateProduct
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
  const [quantityUpdatingId, setQuantityUpdatingId] = useState(null);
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

  const formatQuantity = (value) => {
    if (value === '' || value === null || value === undefined) {
      return '';
    }

    const number = Number(value);

    if (Number.isNaN(number)) {
      return value;
    }

    if (Number.isInteger(number)) {
      return String(number);
    }

    return number.toFixed(2).replace(/\.?0+$/, '');
  };

  const getQuantityStep = (unit) => {
    const normalizedUnit = String(unit || '').toLowerCase();

    if (
      normalizedUnit.includes('kg') ||
      normalizedUnit.includes('kilo') ||
      normalizedUnit.includes('litro') ||
      normalizedUnit === 'l'
    ) {
      return 0.5;
    }

    return 1;
  };

  const buildProductUpdatePayload = (product, changes = {}) => {
    return {
      category_id: product.category_id,
      name: product.name,
      brand: product.brand || '',
      description: product.description || '',
      unit: product.unit || 'unidad',
      current_price_usd: Number(product.current_price_usd || 0),
      previous_price_usd: Number(product.previous_price_usd || 0),
      default_quantity: Number(product.default_quantity || 1),
      is_selected: Boolean(product.is_selected),
      is_frequent: Boolean(product.is_frequent),
      priority: product.priority || 'media',
      notes: product.notes || '',
      image_url: product.image_url || '',
      ...changes
    };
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
      const wasSelected = Boolean(product.is_selected);
      const nextSelected = !wasSelected;
      const currentQuantity = Number(product.default_quantity || 0);
      const nextQuantity = nextSelected && currentQuantity <= 0 ? 1 : currentQuantity;

      await toggleProduct(product.id);

      if (nextQuantity !== currentQuantity) {
        await updateProduct(
          product.id,
          buildProductUpdatePayload(product, {
            default_quantity: nextQuantity
          })
        );
      }

      setProducts((currentProducts) =>
        currentProducts.map((item) =>
          item.id === product.id
            ? {
                ...item,
                is_selected: nextSelected,
                default_quantity: nextQuantity
              }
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

  const handleQuantityChange = async (product, direction) => {
    try {
      setQuantityUpdatingId(product.id);

      const currentQuantity = Number(product.default_quantity || 0);
      const step = getQuantityStep(product.unit);

      let nextQuantity = currentQuantity;

      if (direction === 'increase') {
        nextQuantity = currentQuantity + step;
      }

      if (direction === 'decrease') {
        nextQuantity = Math.max(step, currentQuantity - step);
      }

      nextQuantity = Number(nextQuantity.toFixed(2));

      await updateProduct(
        product.id,
        buildProductUpdatePayload(product, {
          default_quantity: nextQuantity
        })
      );

      setProducts((currentProducts) =>
        currentProducts.map((item) =>
          item.id === product.id
            ? {
                ...item,
                default_quantity: nextQuantity
              }
            : item
        )
      );

      setMessage('');
    } catch (error) {
      setMessage(
        error.response?.data?.message || 'Error actualizando cantidad.'
      );
    } finally {
      setQuantityUpdatingId(null);
    }
  };

  const handleQuantityInputTyping = (product, value) => {
    setProducts((currentProducts) =>
      currentProducts.map((item) =>
        item.id === product.id
          ? {
              ...item,
              default_quantity: value
            }
          : item
      )
    );
  };

  const handleQuantityInputSave = async (product, value) => {
    try {
      setQuantityUpdatingId(product.id);

      const cleanValue = String(value || '').replace(',', '.');
      let nextQuantity = Number(cleanValue);

      if (Number.isNaN(nextQuantity) || nextQuantity <= 0) {
        nextQuantity = getQuantityStep(product.unit);
      }

      nextQuantity = Number(nextQuantity.toFixed(2));

      await updateProduct(
        product.id,
        buildProductUpdatePayload(product, {
          default_quantity: nextQuantity
        })
      );

      setProducts((currentProducts) =>
        currentProducts.map((item) =>
          item.id === product.id
            ? {
                ...item,
                default_quantity: nextQuantity
              }
            : item
        )
      );

      setMessage('');
    } catch (error) {
      setMessage(
        error.response?.data?.message || 'Error actualizando cantidad.'
      );
    } finally {
      setQuantityUpdatingId(null);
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

  return (
    <div className="min-h-screen bg-slate-100 pb-28">
      <div className="mx-auto max-w-6xl px-4 py-6 md:px-6">
        <header className="mb-5 rounded-3xl bg-white p-5 shadow">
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

        <section className="mb-5 rounded-3xl bg-white p-5 shadow">
          <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <input
              value={productSearch}
              onChange={(event) => setProductSearch(event.target.value)}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500 lg:max-w-xl"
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
                            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
                              {summary.total} productos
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
                        <p className="text-xs font-semibold text-slate-400">
                          {isExpanded ? 'Cerrar' : 'Abrir'}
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
                          const isQuantityUpdating = quantityUpdatingId === product.id;

                          return (
                            <div
                              key={product.id}
                              className={`px-5 py-3 transition ${
                                isSelected ? 'bg-emerald-50/70' : 'bg-white'
                              }`}
                            >
                              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                                <div className="flex min-w-0 flex-1 items-center gap-3">
                                  <input
                                    type="checkbox"
                                    checked={isSelected}
                                    onChange={() => handleToggleProduct(product)}
                                    className="h-5 w-5 cursor-pointer"
                                  />

                                  <div className="min-w-0 flex-1">
                                    <p
                                      className={`truncate font-semibold ${
                                        isSelected
                                          ? 'text-emerald-800'
                                          : 'text-slate-900'
                                      }`}
                                    >
                                      {product.name}
                                    </p>

                                    <p className="text-xs text-slate-500">
                                      {product.brand || 'Sin marca'} · ${formatMoney(price)} c/u
                                    </p>
                                  </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-3 md:justify-end">
                                  {isSelected && (
                                    <div className="flex items-center gap-1 rounded-full bg-white px-2 py-1 shadow-sm ring-1 ring-slate-200">
                                      <button
                                        type="button"
                                        disabled={isQuantityUpdating}
                                        onClick={() => handleQuantityChange(product, 'decrease')}
                                        className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-base font-bold text-slate-700 hover:bg-slate-200 disabled:opacity-50"
                                      >
                                        −
                                      </button>

                                      <input
                                        type="number"
                                        min="0.01"
                                        step={getQuantityStep(product.unit)}
                                        value={formatQuantity(product.default_quantity)}
                                        disabled={isQuantityUpdating}
                                        onChange={(event) =>
                                          handleQuantityInputTyping(product, event.target.value)
                                        }
                                        onBlur={(event) =>
                                          handleQuantityInputSave(product, event.target.value)
                                        }
                                        onKeyDown={(event) => {
                                          if (event.key === 'Enter') {
                                            event.currentTarget.blur();
                                          }
                                        }}
                                        className="h-8 w-16 rounded-xl border border-emerald-100 bg-emerald-50 text-center text-sm font-bold text-emerald-700 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 disabled:opacity-50"
                                      />

                                      <button
                                        type="button"
                                        disabled={isQuantityUpdating}
                                        onClick={() => handleQuantityChange(product, 'increase')}
                                        className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-600 text-base font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                                      >
                                        +
                                      </button>

                                      <span className="pr-1 text-[10px] font-semibold text-slate-500">
                                        {product.unit}
                                      </span>
                                    </div>
                                  )}

                                  <div className="min-w-[90px] text-left md:text-right">
                                    <p className="font-bold text-slate-900">
                                      ${formatMoney(subtotal)}
                                    </p>

                                    <p className="text-xs text-slate-500">
                                      {formatQuantity(quantity)} {product.unit}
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