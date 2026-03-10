'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import Sidebar from '@/components/Sidebar';
import {
  BoxIcon,
  HomeIcon,
  ArrowLeftIcon,
  PrinterIcon,
  TruckIcon,
  BuildingIcon,
  CalendarIcon,
  CheckIcon,
  XIcon,
  UserIcon,
  ShoppingCartIcon,
} from '@/components/Icons';
import { getReceiptById, formatCurrency, formatDateTime } from '@/lib/data';

export default function RecepcionDetallePage() {
  const router = useRouter();
  const params = useParams();
  const { user, isLoading: authLoading } = useAuth();

  const receipt = getReceiptById(params.id as string);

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

  if (!receipt) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Sidebar />
        <main className="lg:pl-64 pt-16 lg:pt-0">
          <div className="p-6 lg:p-8">
            <div className="text-center py-12">
              <BoxIcon className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-slate-900 mb-2">Recepcion no encontrada</h2>
              <p className="text-slate-500 mb-4">La recepcion que buscas no existe o fue eliminada</p>
              <Link
                href="/compras/recepciones"
                className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                <ArrowLeftIcon className="w-5 h-5" />
                Volver a recepciones
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'pending':
        return { label: 'Pendiente', className: 'bg-amber-100 text-amber-700' };
      case 'inspecting':
        return { label: 'En Inspeccion', className: 'bg-blue-100 text-blue-700' };
      case 'accepted':
        return { label: 'Aceptada', className: 'bg-emerald-100 text-emerald-700' };
      case 'partial':
        return { label: 'Parcial', className: 'bg-amber-100 text-amber-700' };
      case 'rejected':
        return { label: 'Rechazada', className: 'bg-red-100 text-red-700' };
      default:
        return { label: status, className: 'bg-slate-100 text-slate-600' };
    }
  };

  const statusConfig = getStatusConfig(receipt.status);
  const totalAccepted = receipt.items.reduce((sum, item) => sum + item.acceptedQty, 0);
  const totalRejected = receipt.items.reduce((sum, item) => sum + item.rejectedQty, 0);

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
            <span className="text-slate-900 font-medium">{receipt.code}</span>
          </nav>

          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8"
          >
            <div className="flex items-center gap-4">
              <Link
                href="/compras/recepciones"
                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-white rounded-xl transition-colors"
              >
                <ArrowLeftIcon className="w-6 h-6" />
              </Link>
              <div>
                <div className="flex items-center gap-3">
                  <h1 className="text-2xl lg:text-3xl font-bold text-slate-900">
                    {receipt.code}
                  </h1>
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${statusConfig.className}`}>
                    {statusConfig.label}
                  </span>
                </div>
                <p className="text-slate-500 mt-1">Recibida el {formatDateTime(receipt.receivedAt)}</p>
              </div>
            </div>

            <button className="flex items-center gap-2 px-4 py-2 text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors">
              <PrinterIcon className="w-5 h-5" />
              <span>Imprimir</span>
            </button>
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
                  <h2 className="text-lg font-semibold text-slate-900">Productos Recibidos</h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-slate-50">
                        <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Producto</th>
                        <th className="text-center px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Ordenado</th>
                        <th className="text-center px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Recibido</th>
                        <th className="text-center px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Aceptado</th>
                        <th className="text-center px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Rechazado</th>
                        <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Motivo</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {receipt.items.map((item, index) => (
                        <tr key={index} className="hover:bg-slate-50">
                          <td className="px-6 py-4">
                            <p className="font-medium text-slate-900">{item.productName}</p>
                            <p className="text-xs text-slate-500">{formatCurrency(item.unitPrice)} / {item.unit}</p>
                          </td>
                          <td className="px-6 py-4 text-center text-slate-600">{item.orderedQty}</td>
                          <td className="px-6 py-4 text-center text-slate-900 font-medium">{item.receivedQty}</td>
                          <td className="px-6 py-4 text-center">
                            <span className="inline-flex items-center gap-1 text-emerald-600 font-medium">
                              <CheckIcon className="w-4 h-4" />
                              {item.acceptedQty}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-center">
                            {item.rejectedQty > 0 ? (
                              <span className="inline-flex items-center gap-1 text-red-600 font-medium">
                                <XIcon className="w-4 h-4" />
                                {item.rejectedQty}
                              </span>
                            ) : (
                              <span className="text-slate-400">-</span>
                            )}
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-500">
                            {item.reason || '-'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Notes */}
              {receipt.notes && (
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                  <div className="p-6 border-b border-slate-100">
                    <h2 className="text-lg font-semibold text-slate-900">Notas</h2>
                  </div>
                  <div className="p-6">
                    <p className="text-slate-600">{receipt.notes}</p>
                  </div>
                </div>
              )}

              {/* Stats */}
              <div className="grid sm:grid-cols-3 gap-4">
                <div className="bg-white rounded-xl border border-slate-200 p-6 text-center">
                  <p className="text-3xl font-bold text-slate-900">{receipt.items.reduce((sum, i) => sum + i.receivedQty, 0)}</p>
                  <p className="text-sm text-slate-500 mt-1">Total Recibido</p>
                </div>
                <div className="bg-emerald-50 rounded-xl border border-emerald-200 p-6 text-center">
                  <p className="text-3xl font-bold text-emerald-600">{totalAccepted}</p>
                  <p className="text-sm text-emerald-600 mt-1">Aceptados</p>
                </div>
                <div className="bg-red-50 rounded-xl border border-red-200 p-6 text-center">
                  <p className="text-3xl font-bold text-red-600">{totalRejected}</p>
                  <p className="text-sm text-red-600 mt-1">Rechazados</p>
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
              {/* Order Reference */}
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="p-6 border-b border-slate-100">
                  <h2 className="text-lg font-semibold text-slate-900">Orden de Compra</h2>
                </div>
                <div className="p-6">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center">
                      <ShoppingCartIcon className="w-6 h-6 text-indigo-600" />
                    </div>
                    <div>
                      <Link
                        href={`/compras/ordenes/${receipt.purchaseOrderId}`}
                        className="font-medium text-indigo-600 hover:text-indigo-700"
                      >
                        {receipt.purchaseOrderCode}
                      </Link>
                      <p className="text-sm text-slate-500">Ver orden</p>
                    </div>
                  </div>
                </div>
              </div>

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
                        href={`/compras/proveedores/${receipt.supplierId}`}
                        className="font-medium text-indigo-600 hover:text-indigo-700"
                      >
                        {receipt.supplierName}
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
                      <p className="font-medium text-slate-900">{receipt.branch}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center">
                      <UserIcon className="w-5 h-5 text-slate-500" />
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Recibido por</p>
                      <p className="font-medium text-slate-900">{receipt.receivedBy}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center">
                      <CalendarIcon className="w-5 h-5 text-slate-500" />
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Fecha de Recepcion</p>
                      <p className="font-medium text-slate-900">{formatDateTime(receipt.receivedAt)}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Summary */}
              <div className="bg-indigo-50 rounded-xl border border-indigo-200 p-6">
                <p className="text-sm text-indigo-600 mb-1">Valor Total Aceptado</p>
                <p className="text-3xl font-bold text-indigo-700">{formatCurrency(receipt.total)}</p>
                <p className="text-sm text-indigo-500 mt-2">{receipt.items.length} productos</p>
              </div>
            </motion.div>
          </div>
        </div>
      </main>
    </div>
  );
}
