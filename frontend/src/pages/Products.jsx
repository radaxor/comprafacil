import { useEffect, useMemo, useState } from 'react';
import {
  getProducts,
  getCategories,
  createProduct,
  updateProduct,
  deleteProduct,
  toggleProduct
} from '../services/products.service';
import { brand } from '../assets/brand/brand';

const emptyForm = {
  category_id: '',
  name: '',
  brand: '',
  description: '',
  unit: 'unidad',
  current_price_usd: '',
  default_quantity: 1,
  is_frequent: false,
  priority: 'media',
  notes: ''
};

function Products({ onGoDashboard }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingProduct, setEditingProduct] = useState(null);
  const [message, setMessage] = useState('');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    setLoading(true);
    setMessage('');

    try {
      const [productsData, categoriesData] = await Promise.all([
        getProducts(),
        getCategories()
      ]);

      setProducts(productsData.products || []);
      setCategories(categoriesData.categories || []);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Error cargando productos.');
    } finally {
      setLoading(false);
    }
  };

  const selectedProducts = useMemo(() => {
    return products.filter((product) => Boolean(product.is_selected));
  }, [products]);

  const selectedTotal = useMemo(() => {
    return selectedProducts.reduce((total, product) => {
      const price = Number(product.current_price_usd || 0);
      const quantity = Number(product.default_quantity || 0);
      return total + price * quantity;
    }, 0);
  }, [selectedProducts]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch =
        product.name.toLowerCase().includes(search.toLowerCase()) ||
        String(product.brand || '').toLowerCase().includes(search.toLowerCase());

      const matchesCategory = categoryFilter
        ? Number(product.category_id) === Number(categoryFilter)
        : true;

      return matchesSearch && matchesCategory;
    });
  }, [products, search, categoryFilter]);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setForm({
      ...form,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingProduct(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage('');

    try {
      const payload = {
        ...form,
        category_id: Number(form.category_id),
        current_price_usd: Number(form.current_price_usd || 0),
        default_quantity: Number(form.default_quantity || 1)
      };

      if (editingProduct) {
        await updateProduct(editingProduct.id, payload);
        setMessage('Producto actualizado correctamente.');
      } else {
        await createProduct(payload);
        setMessage('Producto creado correctamente.');
      }

      resetForm();
      await loadInitialData();

    } catch (error) {
      setMessage(error.response?.data?.message || 'Error guardando producto.');
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);

    setForm({
      category_id: product.category_id,
      name: product.name || '',
      brand: product.brand || '',
      description: product.description || '',
      unit: product.unit || 'unidad',
      current_price_usd: product.current_price_usd || '',
      default_quantity: product.default_quantity || 1,
      is_frequent: Boolean(product.is_frequent),
      priority: product.priority || 'media',
      notes: product.notes || ''
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (product) => {
    const confirmDelete = window.confirm(
      `¿Seguro que desea eliminar el producto "${product.name}"?`
    );

    if (!confirmDelete) return;

    try {
      await deleteProduct(product.id);
      setMessage('Producto eliminado correctamente.');
      await loadInitialData();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Error eliminando producto.');
    }
  };

  const handleToggle = async (product) => {
    try {
      await toggleProduct(product.id);
      await loadInitialData();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Error marcando producto.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="mx-auto max-w-7xl px-6 py-8">
        <header className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>

            <div className="flex items-center gap-4">
                <img
                    src={brand.logo}
                    alt={brand.name}
                    className="h-14 w-auto object-contain"
                />
            <h1 className="text-3xl font-bold text-slate-900">
              Productos
            </h1>
            <p className="mt-1 text-slate-600">
              Administre la lista general de compras del hogar.
            </p>
            </div>
        </div>
          <button
            onClick={onGoDashboard}
            className="rounded-xl bg-slate-800 px-5 py-3 font-semibold text-white shadow hover:bg-slate-900"
          >
            Volver al Dashboard
          </button>
        </header>

        <section className="mb-6 grid gap-6 md:grid-cols-4">
          <div className="rounded-2xl bg-white p-5 shadow">
            <p className="text-sm text-slate-500">Total productos</p>
            <h2 className="mt-2 text-2xl font-bold text-slate-900">
              {products.length}
            </h2>
          </div>

          <div className="rounded-2xl bg-white p-5 shadow">
            <p className="text-sm text-slate-500">Seleccionados</p>
            <h2 className="mt-2 text-2xl font-bold text-emerald-600">
              {selectedProducts.length}
            </h2>
          </div>

          <div className="rounded-2xl bg-white p-5 shadow">
            <p className="text-sm text-slate-500">Total seleccionado</p>
            <h2 className="mt-2 text-2xl font-bold text-slate-900">
              ${selectedTotal.toFixed(2)}
            </h2>
          </div>

          <div className="rounded-2xl bg-white p-5 shadow">
            <p className="text-sm text-slate-500">Categorías</p>
            <h2 className="mt-2 text-2xl font-bold text-slate-900">
              {categories.length}
            </h2>
          </div>
        </section>

        {message && (
          <div className="mb-6 rounded-xl bg-white p-4 text-sm font-medium text-slate-700 shadow">
            {message}
          </div>
        )}

        <section className="mb-8 rounded-2xl bg-white p-6 shadow">
          <h2 className="mb-5 text-xl font-bold text-slate-900">
            {editingProduct ? 'Editar producto' : 'Agregar producto'}
          </h2>

          <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-4">
            <div>
              <label className="mb-1 block text-sm font-semibold text-slate-700">
                Producto
              </label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500"
                placeholder="Harina PAN"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-semibold text-slate-700">
                Marca
              </label>
              <input
                name="brand"
                value={form.brand}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500"
                placeholder="PAN, Mary, Primor..."
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-semibold text-slate-700">
                Categoría
              </label>
              <select
                name="category_id"
                value={form.category_id}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500"
                required
              >
                <option value="">Seleccione...</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-semibold text-slate-700">
                Unidad
              </label>
              <select
                name="unit"
                value={form.unit}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500"
              >
                <option value="unidad">Unidad</option>
                <option value="kg">Kg</option>
                <option value="g">Gramos</option>
                <option value="litro">Litro</option>
                <option value="ml">Mililitro</option>
                <option value="paquete">Paquete</option>
                <option value="caja">Caja</option>
                <option value="bolsa">Bolsa</option>
                <option value="docena">Docena</option>
                <option value="cartón">Cartón</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-semibold text-slate-700">
                Precio USD
              </label>
              <input
                type="number"
                step="0.01"
                name="current_price_usd"
                value={form.current_price_usd}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500"
                placeholder="1.50"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-semibold text-slate-700">
                Cantidad
              </label>
              <input
                type="number"
                step="0.01"
                name="default_quantity"
                value={form.default_quantity}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500"
                placeholder="1"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-semibold text-slate-700">
                Prioridad
              </label>
              <select
                name="priority"
                value={form.priority}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500"
              >
                <option value="alta">Alta</option>
                <option value="media">Media</option>
                <option value="baja">Baja</option>
              </select>
            </div>

            <div className="flex items-center gap-3 pt-7">
              <input
                type="checkbox"
                name="is_frequent"
                checked={form.is_frequent}
                onChange={handleChange}
                className="h-5 w-5"
              />
              <label className="text-sm font-semibold text-slate-700">
                Producto frecuente
              </label>
            </div>

            <div className="md:col-span-4">
              <label className="mb-1 block text-sm font-semibold text-slate-700">
                Notas
              </label>
              <textarea
                name="notes"
                value={form.notes}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500"
                placeholder="Observaciones del producto"
              />
            </div>

            <div className="flex gap-3 md:col-span-4">
              <button
                type="submit"
                className="rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white shadow hover:bg-emerald-700"
              >
                {editingProduct ? 'Actualizar producto' : 'Guardar producto'}
              </button>

              {editingProduct && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-xl bg-slate-200 px-5 py-3 font-semibold text-slate-700 hover:bg-slate-300"
                >
                  Cancelar edición
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="rounded-2xl bg-white p-6 shadow">
          <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <h2 className="text-xl font-bold text-slate-900">
              Lista general de productos
            </h2>

            <div className="flex flex-col gap-3 md:flex-row">
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500"
                placeholder="Buscar producto..."
              />

              <select
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
                className="rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500"
              >
                <option value="">Todas las categorías</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {loading ? (
            <p className="text-slate-500">Cargando productos...</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] border-collapse">
                <thead>
                  <tr className="border-b bg-slate-50 text-left text-sm text-slate-600">
                    <th className="p-3">Comprar</th>
                    <th className="p-3">Producto</th>
                    <th className="p-3">Categoría</th>
                    <th className="p-3">Precio</th>
                    <th className="p-3">Cantidad</th>
                    <th className="p-3">Subtotal</th>
                    <th className="p-3">Frecuente</th>
                    <th className="p-3">Prioridad</th>
                    <th className="p-3">Acciones</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredProducts.map((product) => {
                    const subtotal =
                      Number(product.current_price_usd || 0) *
                      Number(product.default_quantity || 0);

                    return (
                      <tr key={product.id} className="border-b text-sm">
                        <td className="p-3">
                          <input
                            type="checkbox"
                            checked={Boolean(product.is_selected)}
                            onChange={() => handleToggle(product)}
                            className="h-5 w-5"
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
                          ${Number(product.current_price_usd || 0).toFixed(2)}
                        </td>

                        <td className="p-3">
                          {Number(product.default_quantity || 0)} {product.unit}
                        </td>

                        <td className="p-3 font-bold text-emerald-600">
                          ${subtotal.toFixed(2)}
                        </td>

                        <td className="p-3">
                          {product.is_frequent ? 'Sí' : 'No'}
                        </td>

                        <td className="p-3 capitalize">
                          {product.priority}
                        </td>

                        <td className="p-3">
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleEdit(product)}
                              className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                            >
                              Editar
                            </button>

                            <button
                              onClick={() => handleDelete(product)}
                              className="rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700"
                            >
                              Eliminar
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}

                  {filteredProducts.length === 0 && (
                    <tr>
                      <td colSpan="9" className="p-6 text-center text-slate-500">
                        No hay productos registrados.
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

export default Products;