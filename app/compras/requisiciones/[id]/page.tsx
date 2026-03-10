'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import Sidebar from '@/components/Sidebar';
import {
  ClipboardListIcon,
  HomeIcon,
  ArrowLeftIcon,
  CheckIcon,
  XIcon,
  ShoppingCartIcon,
  UserIcon,
  CalendarIcon,
  BuildingIcon,
} from '@/components/Icons';
import { getRequisitionById, formatCurrency, formatDate } from '@/lib/data';

export default function RequisicionDetallePage() {
  const router = useRouter();
  const params = useParams();
  const { user, isLoading: authLoading } = useAuth();
  const [isProcessing, setIsProcessing] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);

  const requisition = getRequisitionById(params.id as string);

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

  if (!requisition) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Sidebar />
        <main className="lg:pl-64 pt-16 lg:pt-0">
          <div className="p-6 lg:p-8">
            <div className="text-center py-12">
              <ClipboardListIcon className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-slate-900 mb-2">Requisicion no encontrada</h2>
              <p className="text-slate-500 mb-4">La requisicion que buscas no existe o fue eliminada</p>
              <Link
                href="/compras/requisiciones"
                className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                <ArrowLeftIcon className="w-5 h-5" />
                Volver a requisiciones
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const totalEstimated = requisition.items.reduce((sum, item) => sum + item.estimatedCost, 0);

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'pending':
        return { label: 'Pendiente', className: 'bg-amber-100 text-amber-700', icon: ClipboardListIcon };
      case 'approved':
        return { label: 'Aprobada', className: 'bg-emerald-100 text-emerald-700', icon: CheckIcon };
      case 'rejected':
        return { label: 'Rechazada', className: 'bg-red-100 text-red-700', icon: XIcon };
      case 'converted':
        return { label: 'Convertida', className: 'bg-blue-100 text-blue-700', icon: ShoppingCartIcon };
      default:
        return { label: status, className: 'bg-slate-100 text-slate-600', icon: ClipboardListIcon };
    }
  };

  const getPriorityConfig = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return { label: 'Urgente', className: 'bg-red-100 text-red-700' };
      case 'high':
        return { label: 'Alta', className: 'bg-amber-100 text-amber-700' };
      case 'medium':
        return { label: 'Media', className: 'bg-blue-100 text-blue-700' };
      case 'low':
        return { label: 'Baja', className: 'bg-slate-100 text-slate-600' };
      default:
        return { label: priority, className: 'bg-slate-100 text-slate-600' };
    }
  };

  const handleApprove = async () => {
    setIsProcessing(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    console.log('Approved:', requisition.id);
    router.push('/compras/requisiciones');
  };

  const handleReject = async () => {
    if (!rejectionReason.trim()) {
      alert('Por favor ingresa un motivo de rechazo');
      return;
    }
    setIsProcessing(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    console.log('Rejected:', requisition.id, 'Reason:', rejectionReason);
    router.push('/compras/requisiciones');
  };

  const handleConvertToOrder = () => {
    router.push(`/compras/ordenes/nueva?requisicion=${requisition.id}`);
  };

  const statusConfig = getStatusConfig(requisition.status);
  const priorityConfig = getPriorityConfig(requisition.priority);
  const StatusIcon = statusConfig.icon;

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
            <span className="text-slate-900 font-medium">{requisition.code}</span>
          </nav>

          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8"
          >
            <div className="flex items-center gap-4">
              <Link
                href="/compras/requisiciones"
                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-white rounded-xl transition-colors"
              >
                <ArrowLeftIcon className="w-6 h-6" />
              </Link>
              <div>
                <div className="flex items-center gap-3">
                  <h1 className="text-2xl lg:text-3xl font-bold text-slate-900">
                    {requisition.code}
                  </h1>
                  <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${statusConfig.className}`}>
                    <StatusIcon className="w-4 h-4" />
                    {statusConfig.label}
                  </span>
                </div>
                <p className="text-slate-500 mt-1">Creada el {formatDate(requisition.createdAt)}</p>
              </div>
            </div>

            {/* Actions */}
            {requisition.status === 'pending' && (
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setShowRejectModal(true)}
                  className="flex items-center gap-2 px-4 py-2 text-red-600 bg-white border border-red-200 rounded-xl hover:bg-red-50 transition-colors"
                >
                  <XIcon className="w-5 h-5" />
                  <span>Rechazar</span>
                </button>
                <button
                  onClick={handleApprove}
                  disabled={isProcessing}
                  className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors disabled:opacity-50"
                >
                  <CheckIcon className="w-5 h-5" />
                  <span>Aprobar</span>
                </button>
              </div>
            )}

            {requisition.status === 'approved' && (
              <button
                onClick={handleConvertToOrder}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors"
              >
                <ShoppingCartIcon className="w-5 h-5" />
                <span>Convertir a Orden</span>
              </button>
            )}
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
                  <h2 className="text-lg font-semibold text-slate-900">Productos Solicitados</h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-slate-50">
                        <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Producto</th>
                        <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Cantidad</th>
                        <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Unidad</th>
                        <th className="text-right px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Costo Est.</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {requisition.items.map((item, index) => (
                        <tr key={index} className="hover:bg-slate-50">
                          <td className="px-6 py-4 font-medium text-slate-900">{item.productName}</td>
                          <td className="px-6 py-4 text-slate-600">{item.quantity}</td>
                          <td className="px-6 py-4 text-slate-600">{item.unit}</td>
                          <td className="px-6 py-4 text-right font-medium text-slate-900">{formatCurrency(item.estimatedCost)}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="bg-slate-50">
                        <td colSpan={3} className="px-6 py-4 text-right font-semibold text-slate-900">Total Estimado:</td>
                        <td className="px-6 py-4 text-right font-bold text-indigo-600 text-lg">{formatCurrency(totalEstimated)}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              {/* Notes */}
              {requisition.notes && (
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                  <div className="p-6 border-b border-slate-100">
                    <h2 className="text-lg font-semibold text-slate-900">Notas</h2>
                  </div>
                  <div className="p-6">
                    <p className="text-slate-600">{requisition.notes}</p>
                  </div>
                </div>
              )}

              {/* Approval Info */}
              {(requisition.status === 'approved' || requisition.status === 'converted') && requisition.approvedBy && (
                <div className="bg-emerald-50 rounded-xl border border-emerald-200 p-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
                      <CheckIcon className="w-5 h-5 text-emerald-600" />
                    </div>
                    <div>
                      <p className="font-medium text-emerald-800">Aprobada por {requisition.approvedBy}</p>
                      <p className="text-sm text-emerald-600">{formatDate(requisition.approvedAt || '')}</p>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>

            {/* Sidebar */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="space-y-6"
            >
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
                      <p className="font-medium text-slate-900">{requisition.branch}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center">
                      <UserIcon className="w-5 h-5 text-slate-500" />
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Solicitante</p>
                      <p className="font-medium text-slate-900">{requisition.requestedBy}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center">
                      <CalendarIcon className="w-5 h-5 text-slate-500" />
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Fecha de Creacion</p>
                      <p className="font-medium text-slate-900">{formatDate(requisition.createdAt)}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Priority */}
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="p-6 border-b border-slate-100">
                  <h2 className="text-lg font-semibold text-slate-900">Prioridad</h2>
                </div>
                <div className="p-6">
                  <span className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium ${priorityConfig.className}`}>
                    {priorityConfig.label}
                  </span>
                </div>
              </div>

              {/* Summary */}
              <div className="bg-indigo-50 rounded-xl border border-indigo-200 p-6">
                <p className="text-sm text-indigo-600 mb-1">Total Estimado</p>
                <p className="text-3xl font-bold text-indigo-700">{formatCurrency(totalEstimated)}</p>
                <p className="text-sm text-indigo-500 mt-2">{requisition.items.length} productos</p>
              </div>
            </motion.div>
          </div>
        </div>
      </main>

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl shadow-xl max-w-md w-full"
          >
            <div className="p-6 border-b border-slate-100">
              <h3 className="text-lg font-semibold text-slate-900">Rechazar Requisicion</h3>
            </div>
            <div className="p-6">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Motivo del Rechazo *
              </label>
              <textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                rows={4}
                placeholder="Ingresa el motivo del rechazo..."
                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
              />
            </div>
            <div className="p-6 bg-slate-50 flex items-center justify-end gap-3 rounded-b-xl">
              <button
                onClick={() => setShowRejectModal(false)}
                className="px-4 py-2 text-slate-600 hover:text-slate-800"
              >
                Cancelar
              </button>
              <button
                onClick={handleReject}
                disabled={isProcessing}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 flex items-center gap-2"
              >
                {isProcessing ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Rechazando...
                  </>
                ) : (
                  'Rechazar'
                )}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
