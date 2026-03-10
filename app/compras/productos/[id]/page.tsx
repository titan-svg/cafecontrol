'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import Sidebar from '@/components/Sidebar';
import {
  PackageIcon,
  HomeIcon,
  ArrowLeftIcon,
  EditIcon,
  TrashIcon,
  TruckIcon,
  BoxIcon,
  TagIcon,
} from '@/components/Icons';
import { getProductById, categories, suppliers, formatCurrency, formatDate } from '@/lib/data';

export default function ProductoDetallePage() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const { user, isLoading: authLoading } = useAuth();
  const [isEditing, setIsEditing] = useState(searchParams.get('edit') === 'true');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const product = getProductById(params.id as string);

  const [formData, setFormData] = useState({
    sku: product?.sku || '',
    name: product?.name || '',
    description: product?.description || '',
    category: product?.category || '',
    unit: product?.unit || 'Pieza',
    price: product?.price.toString() || '',
    cost: product?.cost.toString() || '',
    minStock: product?.minStock.toString() || '',
    supplier: product?.supplier || '',
    status: product?.status || 'active',
  });

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace('/login');
    }
  }, [user, authLoading, router]);

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Sidebar />
        <main className="lg:pl-64 pt-16 lg:pt-0">
          <div className="p-6 lg:p-8">
            <div className="text-center py-12">
              <PackageIcon className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-slate-900 mb-2">Producto no encontrado</h2>
              <p className="text-slate-500 mb-4">El producto que buscas no existe o fue eliminado</p>
              <Link
                href="/compras/productos"
                className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                <ArrowLeftIcon className="w-5 h-5" />
                Volver a productos
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    console.log('Updated data:', formData);
    setIsEditing(false);
    setIsSubmitting(false);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleDelete = () => {
    if (confirm('¿Estas seguro de eliminar este producto?')) {
      router.push('/compras/productos');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />

      <main className="lg:pl-64 pt-16 lg:pt-0">
        <div className="p-6 lg:p-8">
          {/* Breadcrumbs */}
          <nav className="flex items-center gap-2 text-sm text-slate-500 mb-6">
            <Link href="/dashboard" className="hover:text-indigo-600 transition-colors">
              <HomeIcon className="w-4 h-4" />
            </Link>
            <span>/</span>
            <span>Compras</span>
            <span>/</span>
            <Link href="/compras/productos" className="hover:text-indigo-600 transition-colors">
              Productos
            </Link>
            <span>/</span>
            <span className="text-slate-900 font-medium">{product.name}</span>
          </nav>

          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8"
          >
            <div className="flex items-center gap-4">
              <Link
                href="/compras/productos"
                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-white rounded-xl transition-colors"
              >
                <ArrowLeftIcon className="w-6 h-6" />
              </Link>
              <div>
                <h1 className="text-2xl lg:text-3xl font-bold text-slate-900">
                  {isEditing ? 'Editar Producto' : product.name}
                </h1>
                <p className="text-slate-500 mt-1">SKU: {product.sku}</p>
              </div>
            </div>
            {!isEditing && (
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setIsEditing(true)}
                  className="flex items-center gap-2 px-4 py-2 text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
                >
                  <EditIcon className="w-5 h-5" />
                  <span>Editar</span>
                </button>
                <button
                  onClick={handleDelete}
                  className="flex items-center gap-2 px-4 py-2 text-red-600 bg-white border border-red-200 rounded-xl hover:bg-red-50 transition-colors"
                >
                  <TrashIcon className="w-5 h-5" />
                  <span>Eliminar</span>
                </button>
              </div>
            )}
          </motion.div>

          {isEditing ? (
            /* Edit Form */
            <motion.form
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              onSubmit={handleSubmit}
              className="max-w-4xl"
            >
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="p-6 border-b border-slate-100">
                  <h2 className="text-lg font-semibold text-slate-900 mb-4">Informacion Basica</h2>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">SKU *</label>
                      <input
                        type="text"
                        name="sku"
                        value={formData.sku}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Nombre *</label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-slate-700 mb-2">Descripcion</label>
                      <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        rows={3}
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Categoria *</label>
                      <select
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                      >
                        {categories.map(cat => (
                          <option key={cat.id} value={cat.name}>{cat.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Unidad *</label>
                      <select
                        name="unit"
                        value={formData.unit}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                      >
                        <option value="Pieza">Pieza</option>
                        <option value="Kg">Kilogramo</option>
                        <option value="Lt">Litro</option>
                        <option value="Caja">Caja</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="p-6 border-b border-slate-100">
                  <h2 className="text-lg font-semibold text-slate-900 mb-4">Precios</h2>
                  <div className="grid md:grid-cols-3 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Precio *</label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">$</span>
                        <input
                          type="number"
                          name="price"
                          value={formData.price}
                          onChange={handleChange}
                          required
                          step="0.01"
                          className="w-full pl-8 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Costo *</label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">$</span>
                        <input
                          type="number"
                          name="cost"
                          value={formData.cost}
                          onChange={handleChange}
                          required
                          step="0.01"
                          className="w-full pl-8 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Stock Minimo *</label>
                      <input
                        type="number"
                        name="minStock"
                        value={formData.minStock}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  </div>
                </div>

                <div className="p-6 bg-slate-50 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="px-6 py-2 text-slate-600 hover:text-slate-800"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-2"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Guardando...
                      </>
                    ) : (
                      'Guardar Cambios'
                    )}
                  </button>
                </div>
              </div>
            </motion.form>
          ) : (
            /* Product Detail View */
            <div className="grid lg:grid-cols-3 gap-6">
              {/* Main Info */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="lg:col-span-2 space-y-6"
              >
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                  <div className="p-6 border-b border-slate-100">
                    <h2 className="text-lg font-semibold text-slate-900">Informacion del Producto</h2>
                  </div>
                  <div className="p-6">
                    <div className="flex gap-6">
                      <div className="w-32 h-32 rounded-xl bg-slate-100 overflow-hidden flex-shrink-0">
                        <Image
                          src={product.image}
                          alt={product.name}
                          width={128}
                          height={128}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-xl font-semibold text-slate-900 mb-2">{product.name}</h3>
                        <p className="text-slate-500 mb-4">{product.description}</p>
                        <div className="flex flex-wrap gap-2">
                          <span className="inline-flex items-center gap-1 px-3 py-1 bg-slate-100 rounded-full text-sm text-slate-600">
                            <TagIcon className="w-4 h-4" />
                            {product.category}
                          </span>
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                            product.status === 'active'
                              ? 'bg-emerald-100 text-emerald-700'
                              : product.status === 'inactive'
                              ? 'bg-slate-100 text-slate-600'
                              : 'bg-amber-100 text-amber-700'
                          }`}>
                            {product.status === 'active' ? 'Activo' : product.status === 'inactive' ? 'Inactivo' : 'Stock Bajo'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                  <div className="p-6 border-b border-slate-100">
                    <h2 className="text-lg font-semibold text-slate-900">Detalles</h2>
                  </div>
                  <div className="p-6">
                    <dl className="grid md:grid-cols-2 gap-6">
                      <div>
                        <dt className="text-sm text-slate-500">SKU</dt>
                        <dd className="mt-1 text-lg font-mono text-slate-900">{product.sku}</dd>
                      </div>
                      <div>
                        <dt className="text-sm text-slate-500">Unidad de Medida</dt>
                        <dd className="mt-1 text-lg text-slate-900">{product.unit}</dd>
                      </div>
                      <div>
                        <dt className="text-sm text-slate-500">Precio de Venta</dt>
                        <dd className="mt-1 text-lg font-semibold text-slate-900">{formatCurrency(product.price)}</dd>
                      </div>
                      <div>
                        <dt className="text-sm text-slate-500">Costo</dt>
                        <dd className="mt-1 text-lg text-slate-900">{formatCurrency(product.cost)}</dd>
                      </div>
                      <div>
                        <dt className="text-sm text-slate-500">Margen</dt>
                        <dd className="mt-1 text-lg text-emerald-600 font-medium">
                          {(((product.price - product.cost) / product.cost) * 100).toFixed(1)}%
                        </dd>
                      </div>
                      <div>
                        <dt className="text-sm text-slate-500">Fecha de Creacion</dt>
                        <dd className="mt-1 text-lg text-slate-900">{formatDate(product.createdAt)}</dd>
                      </div>
                    </dl>
                  </div>
                </div>
              </motion.div>

              {/* Sidebar */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="space-y-6"
              >
                {/* Stock Info */}
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                  <div className="p-6 border-b border-slate-100">
                    <h2 className="text-lg font-semibold text-slate-900">Inventario</h2>
                  </div>
                  <div className="p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Stock Actual</span>
                      <span className="text-2xl font-bold text-slate-900">{product.stock}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Stock Minimo</span>
                      <span className="text-lg text-slate-600">{product.minStock}</span>
                    </div>
                    <div className="pt-4 border-t border-slate-100">
                      <div className="w-full bg-slate-100 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${
                            product.stock >= product.minStock * 2
                              ? 'bg-emerald-500'
                              : product.stock >= product.minStock
                              ? 'bg-amber-500'
                              : 'bg-red-500'
                          }`}
                          style={{ width: `${Math.min((product.stock / (product.minStock * 3)) * 100, 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Supplier Info */}
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                  <div className="p-6 border-b border-slate-100">
                    <h2 className="text-lg font-semibold text-slate-900">Proveedor</h2>
                  </div>
                  <div className="p-6">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center">
                        <TruckIcon className="w-6 h-6 text-indigo-600" />
                      </div>
                      <div>
                        <p className="font-medium text-slate-900">{product.supplier}</p>
                        <p className="text-sm text-slate-500">Proveedor principal</p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
