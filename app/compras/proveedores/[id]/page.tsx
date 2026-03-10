'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import Sidebar from '@/components/Sidebar';
import {
  TruckIcon,
  HomeIcon,
  ArrowLeftIcon,
  EditIcon,
  TrashIcon,
  PhoneIcon,
  MailIcon,
  MapPinIcon,
  StarIcon,
  ShoppingCartIcon,
  CurrencyIcon,
} from '@/components/Icons';
import { getSupplierById, categories, purchaseOrders, formatCurrency, formatDate } from '@/lib/data';

export default function ProveedorDetallePage() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const { user, isLoading: authLoading } = useAuth();
  const [isEditing, setIsEditing] = useState(searchParams.get('edit') === 'true');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const supplier = getSupplierById(params.id as string);

  const [formData, setFormData] = useState({
    name: supplier?.name || '',
    contactName: supplier?.contactName || '',
    email: supplier?.email || '',
    phone: supplier?.phone || '',
    address: supplier?.address || '',
    rfc: supplier?.rfc || '',
    paymentTerms: supplier?.paymentTerms || '30 días',
    category: supplier?.category || '',
    status: supplier?.status || 'active',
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

  if (!supplier) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Sidebar />
        <main className="lg:pl-64 pt-16 lg:pt-0">
          <div className="p-6 lg:p-8">
            <div className="text-center py-12">
              <TruckIcon className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-slate-900 mb-2">Proveedor no encontrado</h2>
              <p className="text-slate-500 mb-4">El proveedor que buscas no existe o fue eliminado</p>
              <Link
                href="/compras/proveedores"
                className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                <ArrowLeftIcon className="w-5 h-5" />
                Volver a proveedores
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const supplierOrders = purchaseOrders.filter(po => po.supplierId === supplier.id);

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
    if (confirm('¿Estas seguro de eliminar este proveedor?')) {
      router.push('/compras/proveedores');
    }
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map(star => (
          <StarIcon
            key={star}
            className={`w-5 h-5 ${star <= rating ? 'text-amber-400 fill-amber-400' : 'text-slate-200'}`}
          />
        ))}
        <span className="ml-2 text-lg font-medium text-slate-900">{rating.toFixed(1)}</span>
      </div>
    );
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
            <Link href="/compras/proveedores" className="hover:text-indigo-600 transition-colors">
              Proveedores
            </Link>
            <span>/</span>
            <span className="text-slate-900 font-medium">{supplier.name}</span>
          </nav>

          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8"
          >
            <div className="flex items-center gap-4">
              <Link
                href="/compras/proveedores"
                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-white rounded-xl transition-colors"
              >
                <ArrowLeftIcon className="w-6 h-6" />
              </Link>
              <div>
                <h1 className="text-2xl lg:text-3xl font-bold text-slate-900">
                  {isEditing ? 'Editar Proveedor' : supplier.name}
                </h1>
                <p className="text-slate-500 mt-1">RFC: {supplier.rfc}</p>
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
                  <h2 className="text-lg font-semibold text-slate-900 mb-4">Informacion de la Empresa</h2>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="md:col-span-2">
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
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">RFC *</label>
                      <input
                        type="text"
                        name="rfc"
                        value={formData.rfc}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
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
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-slate-700 mb-2">Direccion *</label>
                      <textarea
                        name="address"
                        value={formData.address}
                        onChange={handleChange}
                        required
                        rows={2}
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="p-6 border-b border-slate-100">
                  <h2 className="text-lg font-semibold text-slate-900 mb-4">Contacto</h2>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Nombre del Contacto *</label>
                      <input
                        type="text"
                        name="contactName"
                        value={formData.contactName}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Telefono *</label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-slate-700 mb-2">Email *</label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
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
            /* Detail View */
            <div className="grid lg:grid-cols-3 gap-6">
              {/* Main Info */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="lg:col-span-2 space-y-6"
              >
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                  <div className="p-6 border-b border-slate-100">
                    <h2 className="text-lg font-semibold text-slate-900">Informacion del Proveedor</h2>
                  </div>
                  <div className="p-6">
                    <div className="flex gap-6">
                      <div className="w-16 h-16 bg-indigo-100 rounded-xl flex items-center justify-center flex-shrink-0">
                        <TruckIcon className="w-8 h-8 text-indigo-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-xl font-semibold text-slate-900 mb-2">{supplier.name}</h3>
                        <div className="space-y-2 text-slate-600">
                          <div className="flex items-center gap-2">
                            <MapPinIcon className="w-4 h-4 text-slate-400" />
                            {supplier.address}
                          </div>
                          <div className="flex items-center gap-2">
                            <PhoneIcon className="w-4 h-4 text-slate-400" />
                            {supplier.phone}
                          </div>
                          <div className="flex items-center gap-2">
                            <MailIcon className="w-4 h-4 text-slate-400" />
                            {supplier.email}
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-2 mt-4">
                          <span className="inline-flex items-center px-3 py-1 bg-slate-100 rounded-full text-sm text-slate-600">
                            {supplier.category}
                          </span>
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                            supplier.status === 'active'
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-slate-100 text-slate-600'
                          }`}>
                            {supplier.status === 'active' ? 'Activo' : 'Inactivo'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Recent Orders */}
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                  <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-slate-900">Ordenes Recientes</h2>
                    <Link
                      href="/compras/ordenes"
                      className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
                    >
                      Ver todas
                    </Link>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="bg-slate-50">
                          <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Orden</th>
                          <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Fecha</th>
                          <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Total</th>
                          <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Estado</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {supplierOrders.slice(0, 5).map(order => (
                          <tr key={order.id} className="hover:bg-slate-50">
                            <td className="px-6 py-4">
                              <Link
                                href={`/compras/ordenes/${order.id}`}
                                className="font-medium text-indigo-600 hover:text-indigo-700"
                              >
                                {order.code}
                              </Link>
                            </td>
                            <td className="px-6 py-4 text-sm text-slate-600">{formatDate(order.createdAt)}</td>
                            <td className="px-6 py-4 font-medium text-slate-900">{formatCurrency(order.total)}</td>
                            <td className="px-6 py-4">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                order.status === 'received' ? 'bg-emerald-100 text-emerald-700' :
                                order.status === 'partial' ? 'bg-amber-100 text-amber-700' :
                                order.status === 'confirmed' ? 'bg-blue-100 text-blue-700' :
                                'bg-slate-100 text-slate-600'
                              }`}>
                                {order.status === 'received' ? 'Recibido' :
                                 order.status === 'partial' ? 'Parcial' :
                                 order.status === 'confirmed' ? 'Confirmado' :
                                 order.status === 'sent' ? 'Enviado' : 'Borrador'}
                              </span>
                            </td>
                          </tr>
                        ))}
                        {supplierOrders.length === 0 && (
                          <tr>
                            <td colSpan={4} className="px-6 py-8 text-center text-slate-500">
                              No hay ordenes registradas
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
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
                {/* Stats */}
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                  <div className="p-6 border-b border-slate-100">
                    <h2 className="text-lg font-semibold text-slate-900">Estadisticas</h2>
                  </div>
                  <div className="p-6 space-y-4">
                    <div>
                      <p className="text-sm text-slate-500">Calificacion</p>
                      <div className="mt-1">{renderStars(supplier.rating)}</div>
                    </div>
                    <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                      <div className="flex items-center gap-2">
                        <ShoppingCartIcon className="w-5 h-5 text-slate-400" />
                        <span className="text-slate-500">Ordenes</span>
                      </div>
                      <span className="text-xl font-bold text-slate-900">{supplier.totalOrders}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <CurrencyIcon className="w-5 h-5 text-slate-400" />
                        <span className="text-slate-500">Total Compras</span>
                      </div>
                      <span className="text-xl font-bold text-indigo-600">{formatCurrency(supplier.totalAmount)}</span>
                    </div>
                  </div>
                </div>

                {/* Details */}
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                  <div className="p-6 border-b border-slate-100">
                    <h2 className="text-lg font-semibold text-slate-900">Detalles</h2>
                  </div>
                  <div className="p-6 space-y-4">
                    <div>
                      <p className="text-sm text-slate-500">RFC</p>
                      <p className="mt-1 font-mono text-slate-900">{supplier.rfc}</p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Terminos de Pago</p>
                      <p className="mt-1 text-slate-900">{supplier.paymentTerms}</p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Contacto</p>
                      <p className="mt-1 text-slate-900">{supplier.contactName}</p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Fecha de Registro</p>
                      <p className="mt-1 text-slate-900">{formatDate(supplier.createdAt)}</p>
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
