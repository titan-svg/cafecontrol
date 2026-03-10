'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import Sidebar from '@/components/Sidebar';
import {
  ClipboardListIcon,
  HomeIcon,
  ArrowLeftIcon,
  PlusIcon,
  TrashIcon,
  SearchIcon,
} from '@/components/Icons';
import { branches, products, formatCurrency } from '@/lib/data';

interface RequisitionItem {
  productId: string;
  productName: string;
  quantity: number;
  unit: string;
  estimatedCost: number;
}

export default function NuevaRequisicionPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchProduct, setSearchProduct] = useState('');
  const [showProductSearch, setShowProductSearch] = useState(false);
  const [formData, setFormData] = useState({
    branchId: '',
    priority: 'medium',
    notes: '',
  });
  const [items, setItems] = useState<RequisitionItem[]>([]);

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace('/login');
    }
  }, [user, isLoading, router]);

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchProduct.toLowerCase()) ||
    p.sku.toLowerCase().includes(searchProduct.toLowerCase())
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) {
      alert('Agrega al menos un producto');
      return;
    }
    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    console.log('Form data:', { ...formData, items });
    router.push('/compras/requisiciones');
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const addProduct = (product: typeof products[0]) => {
    if (items.find(i => i.productId === product.id)) {
      return;
    }
    setItems(prev => [...prev, {
      productId: product.id,
      productName: product.name,
      quantity: 1,
      unit: product.unit,
      estimatedCost: product.cost,
    }]);
    setSearchProduct('');
    setShowProductSearch(false);
  };

  const updateItemQuantity = (productId: string, quantity: number) => {
    setItems(prev => prev.map(item => {
      if (item.productId === productId) {
        const product = products.find(p => p.id === productId);
        return {
          ...item,
          quantity,
          estimatedCost: (product?.cost || 0) * quantity,
        };
      }
      return item;
    }));
  };

  const removeItem = (productId: string) => {
    setItems(prev => prev.filter(item => item.productId !== productId));
  };

  const totalEstimated = items.reduce((sum, item) => sum + item.estimatedCost, 0);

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
            <Link href="/compras/requisiciones" className="hover:text-indigo-600 transition-colors">
              Requisiciones
            </Link>
            <span>/</span>
            <span className="text-slate-900 font-medium">Nueva Requisicion</span>
          </nav>

          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-4 mb-8"
          >
            <Link
              href="/compras/requisiciones"
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-white rounded-xl transition-colors"
            >
              <ArrowLeftIcon className="w-6 h-6" />
            </Link>
            <div>
              <h1 className="text-2xl lg:text-3xl font-bold text-slate-900">
                Nueva Requisicion
              </h1>
              <p className="text-slate-500 mt-1">
                Crea una solicitud de compra para una sucursal
              </p>
            </div>
          </motion.div>

          {/* Form */}
          <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            onSubmit={handleSubmit}
            className="max-w-4xl"
          >
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden mb-6">
              {/* Basic Info */}
              <div className="p-6 border-b border-slate-100">
                <h2 className="text-lg font-semibold text-slate-900 mb-4">Informacion General</h2>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Sucursal *
                    </label>
                    <select
                      name="branchId"
                      value={formData.branchId}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white"
                    >
                      <option value="">Seleccionar sucursal</option>
                      {branches.filter(b => b.status === 'active').map(branch => (
                        <option key={branch.id} value={branch.id}>{branch.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Prioridad *
                    </label>
                    <select
                      name="priority"
                      value={formData.priority}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white"
                    >
                      <option value="low">Baja</option>
                      <option value="medium">Media</option>
                      <option value="high">Alta</option>
                      <option value="urgent">Urgente</option>
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Notas
                    </label>
                    <textarea
                      name="notes"
                      value={formData.notes}
                      onChange={handleChange}
                      rows={3}
                      placeholder="Notas adicionales..."
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
                    />
                  </div>
                </div>
              </div>

              {/* Products */}
              <div className="p-6 border-b border-slate-100">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-slate-900">Productos</h2>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setShowProductSearch(!showProductSearch)}
                      className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                    >
                      <PlusIcon className="w-5 h-5" />
                      Agregar Producto
                    </button>

                    {showProductSearch && (
                      <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-xl border border-slate-200 shadow-xl z-10">
                        <div className="p-3 border-b border-slate-100">
                          <div className="relative">
                            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                            <input
                              type="text"
                              placeholder="Buscar producto..."
                              value={searchProduct}
                              onChange={(e) => setSearchProduct(e.target.value)}
                              className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                              autoFocus
                            />
                          </div>
                        </div>
                        <div className="max-h-60 overflow-y-auto">
                          {filteredProducts.slice(0, 10).map(product => (
                            <button
                              key={product.id}
                              type="button"
                              onClick={() => addProduct(product)}
                              disabled={items.some(i => i.productId === product.id)}
                              className="w-full px-4 py-3 text-left hover:bg-slate-50 transition-colors flex items-center justify-between disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              <div>
                                <p className="font-medium text-slate-900">{product.name}</p>
                                <p className="text-sm text-slate-500">{product.sku} - {formatCurrency(product.cost)}</p>
                              </div>
                              {items.some(i => i.productId === product.id) && (
                                <span className="text-xs text-emerald-600 font-medium">Agregado</span>
                              )}
                            </button>
                          ))}
                          {filteredProducts.length === 0 && (
                            <p className="px-4 py-8 text-center text-slate-500">No se encontraron productos</p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {items.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="bg-slate-50">
                          <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Producto</th>
                          <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Cantidad</th>
                          <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Unidad</th>
                          <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Costo Est.</th>
                          <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Acciones</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {items.map(item => (
                          <tr key={item.productId}>
                            <td className="px-4 py-3 font-medium text-slate-900">{item.productName}</td>
                            <td className="px-4 py-3">
                              <input
                                type="number"
                                min="1"
                                value={item.quantity}
                                onChange={(e) => updateItemQuantity(item.productId, parseInt(e.target.value) || 1)}
                                className="w-20 px-3 py-1 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                              />
                            </td>
                            <td className="px-4 py-3 text-slate-600">{item.unit}</td>
                            <td className="px-4 py-3 font-medium text-slate-900">{formatCurrency(item.estimatedCost)}</td>
                            <td className="px-4 py-3 text-right">
                              <button
                                type="button"
                                onClick={() => removeItem(item.productId)}
                                className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              >
                                <TrashIcon className="w-5 h-5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="bg-slate-50">
                          <td colSpan={3} className="px-4 py-3 text-right font-semibold text-slate-900">Total Estimado:</td>
                          <td className="px-4 py-3 font-bold text-indigo-600">{formatCurrency(totalEstimated)}</td>
                          <td></td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-8 bg-slate-50 rounded-xl border-2 border-dashed border-slate-200">
                    <ClipboardListIcon className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <p className="text-slate-500">No hay productos agregados</p>
                    <p className="text-sm text-slate-400 mt-1">Haz clic en "Agregar Producto" para comenzar</p>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="p-6 bg-slate-50 flex items-center justify-end gap-3">
                <Link
                  href="/compras/requisiciones"
                  className="px-6 py-2 text-slate-600 hover:text-slate-800 transition-colors"
                >
                  Cancelar
                </Link>
                <button
                  type="submit"
                  disabled={isSubmitting || items.length === 0}
                  className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Guardando...
                    </>
                  ) : (
                    'Crear Requisicion'
                  )}
                </button>
              </div>
            </div>
          </motion.form>
        </div>
      </main>
    </div>
  );
}
