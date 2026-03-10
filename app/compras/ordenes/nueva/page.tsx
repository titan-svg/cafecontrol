'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import Sidebar from '@/components/Sidebar';
import {
  ShoppingCartIcon,
  HomeIcon,
  ArrowLeftIcon,
  PlusIcon,
  TrashIcon,
  SearchIcon,
} from '@/components/Icons';
import { branches, suppliers, products, getRequisitionById, formatCurrency } from '@/lib/data';

interface OrderItem {
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  total: number;
}

function NuevaOrdenContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isLoading } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchProduct, setSearchProduct] = useState('');
  const [showProductSearch, setShowProductSearch] = useState(false);

  const requisitionId = searchParams.get('requisicion');
  const requisition = requisitionId ? getRequisitionById(requisitionId) : null;

  const [formData, setFormData] = useState({
    supplierId: '',
    branchId: requisition?.branchId || '',
    expectedDate: '',
    notes: '',
  });

  const [items, setItems] = useState<OrderItem[]>(
    requisition?.items.map(item => {
      const product = products.find(p => p.id === item.productId);
      return {
        productId: item.productId,
        productName: item.productName,
        sku: product?.sku || '',
        quantity: item.quantity,
        unit: item.unit,
        unitPrice: product?.cost || 0,
        total: (product?.cost || 0) * item.quantity,
      };
    }) || []
  );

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

  const subtotal = items.reduce((sum, item) => sum + item.total, 0);
  const tax = subtotal * 0.16;
  const total = subtotal + tax;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) {
      alert('Agrega al menos un producto');
      return;
    }
    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    console.log('Form data:', { ...formData, items, subtotal, tax, total });
    router.push('/compras/ordenes');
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
      sku: product.sku,
      quantity: 1,
      unit: product.unit,
      unitPrice: product.cost,
      total: product.cost,
    }]);
    setSearchProduct('');
    setShowProductSearch(false);
  };

  const updateItem = (productId: string, field: 'quantity' | 'unitPrice', value: number) => {
    setItems(prev => prev.map(item => {
      if (item.productId === productId) {
        const newItem = { ...item, [field]: value };
        newItem.total = newItem.quantity * newItem.unitPrice;
        return newItem;
      }
      return item;
    }));
  };

  const removeItem = (productId: string) => {
    setItems(prev => prev.filter(item => item.productId !== productId));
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
            <Link href="/compras/ordenes" className="hover:text-indigo-600 transition-colors">
              Ordenes
            </Link>
            <span>/</span>
            <span className="text-slate-900 font-medium">Nueva Orden</span>
          </nav>

          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-4 mb-8"
          >
            <Link
              href="/compras/ordenes"
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-white rounded-xl transition-colors"
            >
              <ArrowLeftIcon className="w-6 h-6" />
            </Link>
            <div>
              <h1 className="text-2xl lg:text-3xl font-bold text-slate-900">
                Nueva Orden de Compra
              </h1>
              <p className="text-slate-500 mt-1">
                {requisition ? `Basada en requisicion ${requisition.code}` : 'Crea una nueva orden de compra'}
              </p>
            </div>
          </motion.div>

          {/* Form */}
          <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            onSubmit={handleSubmit}
          >
            <div className="grid lg:grid-cols-3 gap-6">
              {/* Main Content */}
              <div className="lg:col-span-2 space-y-6">
                {/* Basic Info */}
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                  <div className="p-6 border-b border-slate-100">
                    <h2 className="text-lg font-semibold text-slate-900">Informacion General</h2>
                  </div>
                  <div className="p-6">
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          Proveedor *
                        </label>
                        <select
                          name="supplierId"
                          value={formData.supplierId}
                          onChange={handleChange}
                          required
                          className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                        >
                          <option value="">Seleccionar proveedor</option>
                          {suppliers.filter(s => s.status === 'active').map(supplier => (
                            <option key={supplier.id} value={supplier.id}>{supplier.name}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          Sucursal Destino *
                        </label>
                        <select
                          name="branchId"
                          value={formData.branchId}
                          onChange={handleChange}
                          required
                          className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                        >
                          <option value="">Seleccionar sucursal</option>
                          {branches.filter(b => b.status === 'active').map(branch => (
                            <option key={branch.id} value={branch.id}>{branch.name}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          Fecha Esperada de Entrega
                        </label>
                        <input
                          type="date"
                          name="expectedDate"
                          value={formData.expectedDate}
                          onChange={handleChange}
                          className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Products */}
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                  <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-slate-900">Productos</h2>
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setShowProductSearch(!showProductSearch)}
                        className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                      >
                        <PlusIcon className="w-5 h-5" />
                        Agregar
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
                              </button>
                            ))}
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
                            <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">SKU</th>
                            <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Cantidad</th>
                            <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Precio Unit.</th>
                            <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Total</th>
                            <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase"></th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {items.map(item => (
                            <tr key={item.productId}>
                              <td className="px-4 py-3 font-medium text-slate-900">{item.productName}</td>
                              <td className="px-4 py-3 text-sm text-slate-500 font-mono">{item.sku}</td>
                              <td className="px-4 py-3">
                                <input
                                  type="number"
                                  min="1"
                                  value={item.quantity}
                                  onChange={(e) => updateItem(item.productId, 'quantity', parseInt(e.target.value) || 1)}
                                  className="w-20 px-3 py-1 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                              </td>
                              <td className="px-4 py-3">
                                <div className="relative w-28">
                                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">$</span>
                                  <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={item.unitPrice}
                                    onChange={(e) => updateItem(item.productId, 'unitPrice', parseFloat(e.target.value) || 0)}
                                    className="w-full pl-7 pr-2 py-1 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                  />
                                </div>
                              </td>
                              <td className="px-4 py-3 font-medium text-slate-900">{formatCurrency(item.total)}</td>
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
                      </table>
                    </div>
                  ) : (
                    <div className="p-8 text-center">
                      <ShoppingCartIcon className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                      <p className="text-slate-500">No hay productos agregados</p>
                    </div>
                  )}
                </div>

                {/* Notes */}
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                  <div className="p-6 border-b border-slate-100">
                    <h2 className="text-lg font-semibold text-slate-900">Notas</h2>
                  </div>
                  <div className="p-6">
                    <textarea
                      name="notes"
                      value={formData.notes}
                      onChange={handleChange}
                      rows={3}
                      placeholder="Notas adicionales para el proveedor..."
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                    />
                  </div>
                </div>
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                {/* Summary */}
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                  <div className="p-6 border-b border-slate-100">
                    <h2 className="text-lg font-semibold text-slate-900">Resumen</h2>
                  </div>
                  <div className="p-6 space-y-4">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Subtotal</span>
                      <span className="font-medium text-slate-900">{formatCurrency(subtotal)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">IVA (16%)</span>
                      <span className="font-medium text-slate-900">{formatCurrency(tax)}</span>
                    </div>
                    <div className="pt-4 border-t border-slate-100 flex justify-between">
                      <span className="font-semibold text-slate-900">Total</span>
                      <span className="text-xl font-bold text-indigo-600">{formatCurrency(total)}</span>
                    </div>
                    <p className="text-xs text-slate-500 text-center">
                      {items.length} productos
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-3">
                  <button
                    type="submit"
                    disabled={isSubmitting || items.length === 0}
                    className="w-full px-4 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Guardando...
                      </>
                    ) : (
                      'Crear Orden'
                    )}
                  </button>
                  <Link
                    href="/compras/ordenes"
                    className="block w-full px-4 py-3 text-center text-slate-600 hover:text-slate-800 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    Cancelar
                  </Link>
                </div>
              </div>
            </div>
          </motion.form>
        </div>
      </main>
    </div>
  );
}

export default function NuevaOrdenPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <NuevaOrdenContent />
    </Suspense>
  );
}
