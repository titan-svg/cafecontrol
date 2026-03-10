'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import Sidebar from '@/components/Sidebar';
import {
  ShoppingCartIcon,
  HomeIcon,
  ArrowLeftIcon,
  PrinterIcon,
  TruckIcon,
  BuildingIcon,
  CalendarIcon,
  CheckIcon,
  XIcon,
  BoxIcon,
} from '@/components/Icons';
import { getPurchaseOrderById, formatCurrency, formatDate } from '@/lib/data';

export default function OrdenDetallePage() {
  const router = useRouter();
  const params = useParams();
  const { user, isLoading: authLoading } = useAuth();
  const [isProcessing, setIsProcessing] = useState(false);

  const order = getPurchaseOrderById(params.id as string);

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

  if (!order) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Sidebar />
        <main className="lg:pl-64 pt-16 lg:pt-0">
          <div className="p-6 lg:p-8">
            <div className="text-center py-12">
              <ShoppingCartIcon className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-slate-900 mb-2">Orden no encontrada</h2>
              <p className="text-slate-500 mb-4">La orden que buscas no existe o fue eliminada</p>
              <Link
                href="/compras/ordenes"
                className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                <ArrowLeftIcon className="w-5 h-5" />
                Volver a ordenes
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'draft':
        return { label: 'Borrador', className: 'bg-slate-100 text-slate-600' };
      case 'sent':
        return { label: 'Enviada', className: 'bg-indigo-100 text-indigo-700' };
      case 'confirmed':
        return { label: 'Confirmada', className: 'bg-blue-100 text-blue-700' };
      case 'partial':
        return { label: 'Parcial', className: 'bg-amber-100 text-amber-700' };
      case 'received':
        return { label: 'Recibida', className: 'bg-emerald-100 text-emerald-700' };
      case 'cancelled':
        return { label: 'Cancelada', className: 'bg-red-100 text-red-700' };
      default:
        return { label: status, className: 'bg-slate-100 text-slate-600' };
    }
  };

  const getPaymentStatusConfig = (status: string) => {
    switch (status) {
      case 'paid':
        return { label: 'Pagada', className: 'bg-emerald-100 text-emerald-700' };
      case 'partial':
        return { label: 'Pago Parcial', className: 'bg-amber-100 text-amber-700' };
      case 'pending':
        return { label: 'Pendiente', className: 'bg-red-100 text-red-700' };
      default:
        return { label: status, className: 'bg-slate-100 text-slate-600' };
    }
  };

  const handleSendOrder = async () => {
    setIsProcessing(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    console.log('Order sent:', order.id);
    setIsProcessing(false);
  };

  const handleCreateReceipt = () => {
    router.push(`/compras/recepciones/nueva?orden=${order.id}`);
  };

  const statusConfig = getStatusConfig(order.status);
  const paymentConfig = getPaymentStatusConfig(order.paymentStatus);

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
            <span className="text-slate-900 font-medium">{order.code}</span>
          </nav>

          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8"
          >
            <div className="flex items-center gap-4">
              <Link
                href="/compras/ordenes"
                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-white rounded-xl transition-colors"
              >
                <ArrowLeftIcon className="w-6 h-6" />
              </Link>
              <div>
                <div className="flex items-center gap-3">
                  <h1 className="text-2xl lg:text-3xl font-bold text-slate-900">
                    {order.code}
                  </h1>
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${statusConfig.className}`}>
                    {statusConfig.label}
                  </span>
                </div>
                <p className="text-slate-500 mt-1">Creada el {formatDate(order.createdAt)}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button className="flex items-center gap-2 px-4 py-2 text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors">
                <PrinterIcon className="w-5 h-5" />
                <span>Imprimir</span>
              </button>

              {order.status === 'draft' && (
                <button
                  onClick={handleSendOrder}
                  disabled={isProcessing}
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors disabled:opacity-50"
                >
                  Enviar a Proveedor
                </button>
              )}

              {['sent', 'confirmed', 'partial'].includes(order.status) && (
                <button
                  onClick={handleCreateReceipt}
                  className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors"
                >
                  <BoxIcon className="w-5 h-5" />
                  <span>Registrar Recepcion</span>
                </button>
              )}
            </div>
          </motion.div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Main Content */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="lg:col-span-2 space-y-6"
            >
              {/* Items */}
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="p-6 border-b border-slate-100">
                  <h2 className="text-lg font-semibold text-slate-900">Productos</h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-slate-50">
                        <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Producto</th>
                        <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase">SKU</th>
                        <th className="text-center px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Cantidad</th>
                        <th className="text-center px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Recibido</th>
                        <th className="text-right px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Precio</th>
                        <th className="text-right px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {order.items.map((item, index) => (
                        <tr key={index} className="hover:bg-slate-50">
                          <td className="px-6 py-4 font-medium text-slate-900">{item.productName}</td>
                          <td className="px-6 py-4 text-sm text-slate-500 font-mono">{item.sku}</td>
                          <td className="px-6 py-4 text-center">{item.quantity} {item.unit}</td>
                          <td className="px-6 py-4 text-center">
                            {item.receivedQty > 0 ? (
                              <span className={`font-medium ${item.receivedQty >= item.quantity ? 'text-emerald-600' : 'text-amber-600'}`}>
                                {item.receivedQty}
                              </span>
                            ) : (
                              <span className="text-slate-400">-</span>
                            )}
                          </td>
                          <td className="px-6 py-4 text-right">{formatCurrency(item.unitPrice)}</td>
                          <td className="px-6 py-4 text-right font-medium text-slate-900">{formatCurrency(item.total)}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="bg-slate-50">
                        <td colSpan={5} className="px-6 py-3 text-right font-medium text-slate-500">Subtotal</td>
                        <td className="px-6 py-3 text-right font-medium text-slate-900">{formatCurrency(order.subtotal)}</td>
                      </tr>
                      <tr className="bg-slate-50">
                        <td colSpan={5} className="px-6 py-3 text-right font-medium text-slate-500">IVA (16%)</td>
                        <td className="px-6 py-3 text-right font-medium text-slate-900">{formatCurrency(order.tax)}</td>
                      </tr>
                      <tr className="bg-indigo-50">
                        <td colSpan={5} className="px-6 py-4 text-right font-bold text-slate-900">Total</td>
                        <td className="px-6 py-4 text-right font-bold text-indigo-600 text-lg">{formatCurrency(order.total)}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              {/* Notes */}
              {order.notes && (
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                  <div className="p-6 border-b border-slate-100">
                    <h2 className="text-lg font-semibold text-slate-900">Notas</h2>
                  </div>
                  <div className="p-6">
                    <p className="text-slate-600">{order.notes}</p>
                  </div>
                </div>
              )}

              {/* Timeline */}
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="p-6 border-b border-slate-100">
                  <h2 className="text-lg font-semibold text-slate-900">Historial</h2>
                </div>
                <div className="p-6">
                  <div className="space-y-4">
                    <div className="flex gap-4">
                      <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <ShoppingCartIcon className="w-5 h-5 text-indigo-600" />
                      </div>
                      <div>
                        <p className="font-medium text-slate-900">Orden creada</p>
                        <p className="text-sm text-slate-500">Por {order.createdBy} el {formatDate(order.createdAt)}</p>
                      </div>
                    </div>

                    {order.status !== 'draft' && (
                      <div className="flex gap-4">
                        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                          <TruckIcon className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium text-slate-900">Enviada a proveedor</p>
                          <p className="text-sm text-slate-500">{order.supplierName}</p>
                        </div>
                      </div>
                    )}

                    {order.receivedDate && (
                      <div className="flex gap-4">
                        <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center flex-shrink-0">
                          <CheckIcon className="w-5 h-5 text-emerald-600" />
                        </div>
                        <div>
                          <p className="font-medium text-slate-900">Recibida</p>
                          <p className="text-sm text-slate-500">{formatDate(order.receivedDate)}</p>
                        </div>
                      </div>
                    )}
                  </div>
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
              {/* Supplier */}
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
                      <Link
                        href={`/compras/proveedores/${order.supplierId}`}
                        className="font-medium text-indigo-600 hover:text-indigo-700"
                      >
                        {order.supplierName}
                      </Link>
                    </div>
                  </div>
                </div>
              </div>

              {/* Details */}
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="p-6 border-b border-slate-100">
                  <h2 className="text-lg font-semibold text-slate-900">Detalles</h2>
                </div>
                <div className="p-6 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center">
                      <BuildingIcon className="w-5 h-5 text-slate-500" />
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Sucursal</p>
                      <p className="font-medium text-slate-900">{order.branch}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center">
                      <CalendarIcon className="w-5 h-5 text-slate-500" />
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Fecha Esperada</p>
                      <p className="font-medium text-slate-900">{formatDate(order.expectedDate)}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment Status */}
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="p-6 border-b border-slate-100">
                  <h2 className="text-lg font-semibold text-slate-900">Estado de Pago</h2>
                </div>
                <div className="p-6">
                  <span className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium ${paymentConfig.className}`}>
                    {paymentConfig.label}
                  </span>
                </div>
              </div>

              {/* Summary */}
              <div className="bg-indigo-50 rounded-xl border border-indigo-200 p-6">
                <p className="text-sm text-indigo-600 mb-1">Total de la Orden</p>
                <p className="text-3xl font-bold text-indigo-700">{formatCurrency(order.total)}</p>
                <p className="text-sm text-indigo-500 mt-2">{order.items.length} productos</p>
              </div>
            </motion.div>
          </div>
        </div>
      </main>
    </div>
  );
}
