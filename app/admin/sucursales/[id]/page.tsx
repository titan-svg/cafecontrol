'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import Sidebar from '@/components/Sidebar';
import {
  BuildingIcon,
  ArrowLeftIcon,
  MapPinIcon,
  PhoneIcon,
  UserIcon,
  UsersIcon,
  EditIcon,
  CheckIcon,
  XIcon,
  TrashIcon,
} from '@/components/Icons';
import { branches, employees, getBranchById } from '@/lib/data';

export default function SucursalDetailPage() {
  const router = useRouter();
  const params = useParams();
  const { user, isLoading } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const branch = getBranchById(params.id as string);
  const branchEmployees = employees.filter(e => e.branchId === params.id);

  const [formData, setFormData] = useState({
    name: branch?.name || '',
    code: branch?.code || '',
    address: branch?.address || '',
    phone: branch?.phone || '',
    manager: branch?.manager || '',
    status: branch?.status || 'active',
  });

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

  if (!branch) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Sidebar />
        <main className="lg:pl-64 pt-16 lg:pt-0">
          <div className="p-6 lg:p-8">
            <div className="text-center py-12">
              <BuildingIcon className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900 mb-2">Sucursal no encontrada</h3>
              <Link href="/admin/sucursales" className="text-indigo-600 hover:text-indigo-700">
                Volver a Sucursales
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

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));

    console.log('Actualizando sucursal:', formData);

    setIsSubmitting(false);
    setIsEditing(false);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />

      <main className="lg:pl-64 pt-16 lg:pt-0">
        <div className="p-6 lg:p-8">
          {/* Header */}
          <div className="mb-8">
            <Link
              href="/admin/sucursales"
              className="inline-flex items-center gap-2 text-slate-600 hover:text-slate-900 mb-4"
            >
              <ArrowLeftIcon className="w-5 h-5" />
              Volver a Sucursales
            </Link>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl bg-indigo-100 flex items-center justify-center">
                  <BuildingIcon className="w-8 h-8 text-indigo-600" />
                </div>
                <div>
                  <h1 className="text-2xl lg:text-3xl font-bold text-slate-900">
                    {branch.name}
                  </h1>
                  <p className="text-slate-500">{branch.code}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 mt-4 md:mt-0">
                {!isEditing && (
                  <>
                    <button
                      onClick={() => setIsEditing(true)}
                      className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl font-medium transition-colors"
                    >
                      <EditIcon className="w-5 h-5" />
                      Editar
                    </button>
                    <button
                      className="inline-flex items-center gap-2 border border-red-200 text-red-600 hover:bg-red-50 px-4 py-2.5 rounded-xl font-medium transition-colors"
                    >
                      <TrashIcon className="w-5 h-5" />
                      Eliminar
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-xl border border-slate-200 p-6"
              >
                {isEditing ? (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <h2 className="text-lg font-semibold text-slate-900 mb-4">
                      Editar Informacion
                    </h2>

                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          Nombre
                        </label>
                        <input
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          Codigo
                        </label>
                        <input
                          type="text"
                          name="code"
                          value={formData.code}
                          onChange={handleChange}
                          className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          required
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          Direccion
                        </label>
                        <textarea
                          name="address"
                          value={formData.address}
                          onChange={handleChange}
                          rows={2}
                          className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          Telefono
                        </label>
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          Gerente
                        </label>
                        <input
                          type="text"
                          name="manager"
                          value={formData.manager}
                          onChange={handleChange}
                          className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          Estado
                        </label>
                        <select
                          name="status"
                          value={formData.status}
                          onChange={handleChange}
                          className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                        >
                          <option value="active">Activa</option>
                          <option value="inactive">Inactiva</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-4 pt-4 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => setIsEditing(false)}
                        className="px-4 py-2 text-slate-600 hover:text-slate-900"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl font-medium transition-colors disabled:opacity-50"
                      >
                        {isSubmitting ? (
                          <>
                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            Guardando...
                          </>
                        ) : (
                          <>
                            <CheckIcon className="w-5 h-5" />
                            Guardar Cambios
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <h2 className="text-lg font-semibold text-slate-900 mb-6">
                      Informacion de la Sucursal
                    </h2>

                    <div className="space-y-4">
                      <div className="flex items-start gap-3">
                        <MapPinIcon className="w-5 h-5 text-slate-400 mt-0.5" />
                        <div>
                          <p className="text-sm text-slate-500">Direccion</p>
                          <p className="text-slate-900">{branch.address}</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <PhoneIcon className="w-5 h-5 text-slate-400 mt-0.5" />
                        <div>
                          <p className="text-sm text-slate-500">Telefono</p>
                          <p className="text-slate-900">{branch.phone}</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <UserIcon className="w-5 h-5 text-slate-400 mt-0.5" />
                        <div>
                          <p className="text-sm text-slate-500">Gerente</p>
                          <p className="text-slate-900">{branch.manager}</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <BuildingIcon className="w-5 h-5 text-slate-400 mt-0.5" />
                        <div>
                          <p className="text-sm text-slate-500">Estado</p>
                          <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                            branch.status === 'active'
                              ? 'bg-emerald-100 text-emerald-600'
                              : 'bg-slate-100 text-slate-600'
                          }`}>
                            {branch.status === 'active' ? 'Activa' : 'Inactiva'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </motion.div>

              {/* Employees */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white rounded-xl border border-slate-200 overflow-hidden"
              >
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                  <h2 className="font-semibold text-slate-900 flex items-center gap-2">
                    <UsersIcon className="w-5 h-5 text-indigo-600" />
                    Empleados ({branchEmployees.length})
                  </h2>
                </div>

                <div className="divide-y divide-slate-100">
                  {branchEmployees.length > 0 ? (
                    branchEmployees.map(employee => (
                      <div key={employee.id} className="px-6 py-4 flex items-center gap-4 hover:bg-slate-50">
                        <Image
                          src={employee.avatar}
                          alt={employee.name}
                          width={40}
                          height={40}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                        <div className="flex-1">
                          <p className="font-medium text-slate-900">{employee.name}</p>
                          <p className="text-sm text-slate-500">{employee.position}</p>
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          employee.status === 'active' ? 'bg-emerald-100 text-emerald-600' :
                          employee.status === 'vacation' ? 'bg-amber-100 text-amber-600' :
                          'bg-slate-100 text-slate-600'
                        }`}>
                          {employee.status === 'active' ? 'Activo' :
                           employee.status === 'vacation' ? 'Vacaciones' :
                           employee.status === 'leave' ? 'Licencia' : 'Inactivo'}
                        </span>
                      </div>
                    ))
                  ) : (
                    <div className="px-6 py-8 text-center text-slate-500">
                      No hay empleados asignados a esta sucursal
                    </div>
                  )}
                </div>
              </motion.div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white rounded-xl border border-slate-200 p-6"
              >
                <h3 className="font-semibold text-slate-900 mb-4">Resumen</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Codigo</span>
                    <span className="font-medium text-slate-900">{branch.code}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Empleados</span>
                    <span className="font-medium text-slate-900">{branch.employees}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Creada</span>
                    <span className="font-medium text-slate-900">
                      {new Date(branch.createdAt).toLocaleDateString('es-MX')}
                    </span>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
