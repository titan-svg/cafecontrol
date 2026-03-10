'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import Sidebar from '@/components/Sidebar';
import {
  BoxIcon,
  HomeIcon,
  ArrowLeftIcon,
  SearchIcon,
  CheckIcon,
  XIcon,
} from '@/components/Icons';
import { purchaseOrders, getPurchaseOrderById, formatCurrency } from '@/lib/data';

interface ReceiptItem {
  productId: string;
  productName: string;
  orderedQty: number;
  receivedQty: number;
  acceptedQty: number;
  rejectedQty: number;
  unit: string;
  unitPrice: number;
  reason: string;
}

function NuevaRecepcionContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isLoading } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchOrder, setSearchOrder] = useState('');
  const [showOrderSearch, setShowOrderSearch] = useState(false);

  const orderId = searchParams.get('orden');
  const initialOrder = orderId ? getPurchaseOrderById(orderId) : null;

  const [selectedOrder, setSelectedOrder] = useState(initialOrder);
  const [items, setItems] = useState<ReceiptItem[]>(
    initialOrder?.items.map(item => ({
      productId: item.productId,
      productName: item.productName,
      orderedQty: item.quantity,
      receivedQty: item.quantity - item.receivedQty,
      acceptedQty: item.quantity - item.receivedQty,
      rejectedQty: 0,
      unit: item.unit,
      unitPrice: item.unitPrice,
      reason: '',
    })) || []
  );
  const [notes, setNotes] = useState('');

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

  const pendingOrders = purchaseOrders.filter(o =>
    ['sent', 'confirmed', 'partial'].includes(o.status)
  );

  const filteredOrders = pendingOrders.filter(o =>
    o.code.toLowerCase().includes(searchOrder.toLowerCase()) ||
    o.supplierName.toLowerCase().includes(searchOrder.toLowerCase())
  );

  const selectOrder = (order: typeof purchaseOrders[0]) => {
    setSelectedOrder(order);
    setItems(order.items.map(item => ({
      productId: item.productId,
      productName: item.productName,
      orderedQty: item.quantity,
      receivedQty: item.quantity - item.receivedQty,
      acceptedQty: item.quantity - item.receivedQty,
      rejectedQty: 0,
      unit: item.unit,
      unitPrice: item.unitPrice,
      reason: '',
    })));
    setShowOrderSearch(false);
    setSearchOrder('');
  };

  const updateItem = (productId: string, field: 'receivedQty' | 'acceptedQty' | 'rejectedQty' | 'reason', value: number | string) => {
    setItems(prev => prev.map(item => {
      if (item.productId === productId) {
        const newItem = { ...item, [field]: value };
        if (field === 'receivedQty') {
          newItem.acceptedQty = value as number;
          newItem.rejectedQty = 0;
        }
        if (field === 'acceptedQty') {
          newItem.rejectedQty = (item.receivedQty as number) - (value as number);
        }
        if (field === 'rejectedQty') {
          newItem.acceptedQty = (item.receivedQty as number) - (value as number);
        }
        return newItem;
      }
      return item;
    }));
  };

  const total = items.reduce((sum, item) => sum + (item.acceptedQty * item.unitPrice), 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) {
      alert('Selecciona una orden de compra');
      return;
    }
    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    console.log('Receipt data:', { orderId: selectedOrder.id, items, notes, total });
    router.push('/compras/recepciones');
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
            <Link href="/compras/recepciones" className="hover:text-indigo-600 transition-colors">
              Recepciones
            </Link>
            <span>/</span>
            <span className="text-slate-900 font-medium">Nueva Recepcion</span>
          </nav>

          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-4 mb-8"
          >
            <Link
              href="/compras/recepciones"
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-white rounded-xl transition-colors"
            >
              <ArrowLeftIcon className="w-6 h-6" />
            </Link>
            <div>
              <h1 className="text-2xl lg:text-3xl font-bold text-slate-900">
                Nueva Recepcion
              </h1>
              <p className="text-slate-500 mt-1">
                Registra la recepcion de mercancia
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
                {/* Order Selection */}
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                  <div className="p-6 border-b border-slate-100">
                    <h2 className="text-lg font-semibold text-slate-900">Orden de Compra</h2>
                  </div>
                  <div className="p-6">
                    {selectedOrder ? (
                      <div className="flex items-center justify-between p-4 bg-indigo-50 rounded-xl">
                        <div>
                          <p className="font-semibold text-indigo-900">{selectedOrder.code}</p>
                          <p className="text-sm text-indigo-600">{selectedOrder.supplierName}</p>
                          <p className="text-xs text-indigo-500 mt-1">{selectedOrder.items.length} productos - {formatCurrency(selectedOrder.total)}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedOrder(null);
                            setItems([]);
                          }}
                          className="p-2 text-indigo-400 hover:text-indigo-600 hover:bg-indigo-100 rounded-lg transition-colors"
                        >
                          <XIcon className="w-5 h-5" />
                        </button>
                      </div>
                    ) : (
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() => setShowOrderSearch(!showOrderSearch)}
                          className="w-full px-4 py-3 border border-slate-200 rounded-lg text-left text-slate-400 hover:border-indigo-400 transition-colors"
                        >
                          Seleccionar orden de compra...
                        </button>

                        {showOrderSearch && (
                          <div className="absolute left-0 right-0 top-full mt-2 bg-white rounded-xl border border-slate-200 shadow-xl z-10">
                            <div className="p-3 border-b border-slate-100">
                              <div className="relative">
                                <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                <input
                                  type="text"
                                  placeholder="Buscar orden..."
                                  value={searchOrder}
                                  onChange={(e) => setSearchOrder(e.target.value)}
                                  className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                  autoFocus
                                />
                              </div>
                            </div>
                            <div className="max-h-60 overflow-y-auto">
                              {filteredOrders.map(order => (
                                <button
                                  key={order.id}
                                  type="button"
                                  onClick={() => selectOrder(order)}
                                  className="w-full px-4 py-3 text-left hover:bg-slate-50 transition-colors border-b border-slate-100 last:border-0"
                                >
                                  <div className="flex items-center justify-between">
                                    <div>
                                      <p className="font-medium text-slate-900">{order.code}</p>
                                      <p className="text-sm text-slate-500">{order.supplierName}</p>
                                    </div>
                                    <span className="text-sm font-medium text-indigo-600">{formatCurrency(order.total)}</span>
                                  </div>
                                </button>
                              ))}
                              {filteredOrders.length === 0 && (
                                <p className="px-4 py-8 text-center text-slate-500">No hay ordenes pendientes</p>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Items */}
                {selectedOrder && items.length > 0 && (
                  <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                    <div className="p-6 border-b border-slate-100">
                      <h2 className="text-lg font-semibold text-slate-900">Productos Recibidos</h2>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="bg-slate-50">
                            <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Producto</th>
                            <th className="text-center px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Ordenado</th>
                            <th className="text-center px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Recibido</th>
                            <th className="text-center px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Aceptado</th>
                            <th className="text-center px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Rechazado</th>
                            <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Motivo</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {items.map(item => (
                            <tr key={item.productId}>
                              <td className="px-4 py-3">
                                <p className="font-medium text-slate-900">{item.productName}</p>
                                <p className="text-xs text-slate-500">{formatCurrency(item.unitPrice)} / {item.unit}</p>
                              </td>
                              <td className="px-4 py-3 text-center text-slate-600">{item.orderedQty}</td>
                              <td className="px-4 py-3 text-center">
                                <input
                                  type="number"
                                  min="0"
                                  max={item.orderedQty}
                                  value={item.receivedQty}
                                  onChange={(e) => updateItem(item.productId, 'receivedQty', parseInt(e.target.value) || 0)}
                                  className="w-16 px-2 py-1 border border-slate-200 rounded-lg text-center focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                              </td>
                              <td className="px-4 py-3 text-center">
                                <input
                                  type="number"
                                  min="0"
                                  max={item.receivedQty}
                                  value={item.acceptedQty}
                                  onChange={(e) => updateItem(item.productId, 'acceptedQty', parseInt(e.target.value) || 0)}
                                  className="w-16 px-2 py-1 border border-emerald-200 bg-emerald-50 rounded-lg text-center focus:outline-none focus:ring-2 focus:ring-emerald-500 text-emerald-700"
                                />
                              </td>
                              <td className="px-4 py-3 text-center">
                                <input
                                  type="number"
                                  min="0"
                                  max={item.receivedQty}
                                  value={item.rejectedQty}
                                  onChange={(e) => updateItem(item.productId, 'rejectedQty', parseInt(e.target.value) || 0)}
                                  className="w-16 px-2 py-1 border border-red-200 bg-red-50 rounded-lg text-center focus:outline-none focus:ring-2 focus:ring-red-500 text-red-700"
                                />
                              </td>
                              <td className="px-4 py-3">
                                {item.rejectedQty > 0 && (
                                  <input
                                    type="text"
                                    placeholder="Motivo de rechazo..."
                                    value={item.reason}
                                    onChange={(e) => updateItem(item.productId, 'reason', e.target.value)}
                                    className="w-full px-2 py-1 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                  />
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Notes */}
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                  <div className="p-6 border-b border-slate-100">
                    <h2 className="text-lg font-semibold text-slate-900">Notas</h2>
                  </div>
                  <div className="p-6">
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      rows={3}
                      placeholder="Observaciones de la recepcion..."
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
                      <span className="text-slate-500">Productos Aceptados</span>
                      <span className="font-medium text-emerald-600">
                        {items.reduce((sum, i) => sum + i.acceptedQty, 0)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Productos Rechazados</span>
                      <span className="font-medium text-red-600">
                        {items.reduce((sum, i) => sum + i.rejectedQty, 0)}
                      </span>
                    </div>
                    <div className="pt-4 border-t border-slate-100 flex justify-between">
                      <span className="font-semibold text-slate-900">Total Aceptado</span>
                      <span className="text-xl font-bold text-indigo-600">{formatCurrency(total)}</span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-3">
                  <button
                    type="submit"
                    disabled={isSubmitting || !selectedOrder}
                    className="w-full px-4 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Guardando...
                      </>
                    ) : (
                      <>
                        <CheckIcon className="w-5 h-5" />
                        Registrar Recepcion
                      </>
                    )}
                  </button>
                  <Link
                    href="/compras/recepciones"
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

export default function NuevaRecepcionPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <NuevaRecepcionContent />
    </Suspense>
  );
}
