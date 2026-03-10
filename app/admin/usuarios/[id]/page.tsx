'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import Sidebar from '@/components/Sidebar';
import {
  UserIcon,
  ArrowLeftIcon,
  MailIcon,
  ShieldIcon,
  BuildingIcon,
  EditIcon,
  CheckIcon,
  TrashIcon,
  LockIcon,
  ClockIcon,
} from '@/components/Icons';
import { branches, UserRole } from '@/lib/data';

interface SystemUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  branch: string;
  branchId: string;
  status: 'active' | 'inactive';
  avatar: string;
  lastLogin: string;
  createdAt: string;
}

// Mock users
const systemUsers: SystemUser[] = [
  {
    id: '1',
    name: 'Carlos Rodriguez',
    email: 'carlos@cafecontrol.mx',
    role: 'admin',
    branch: 'Todas',
    branchId: '',
    status: 'active',
    avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
    lastLogin: '2024-03-10T08:30:00',
    createdAt: '2023-01-15',
  },
  {
    id: '2',
    name: 'Maria Garcia',
    email: 'maria@cafecontrol.mx',
    role: 'gerente',
    branch: 'Escuela Primaria Benito Juarez',
    branchId: '1',
    status: 'active',
    avatar: 'https://randomuser.me/api/portraits/women/44.jpg',
    lastLogin: '2024-03-10T07:45:00',
    createdAt: '2023-03-15',
  },
  {
    id: '3',
    name: 'Roberto Sanchez',
    email: 'roberto@cafecontrol.mx',
    role: 'gerente',
    branch: 'Secundaria Tecnica #45',
    branchId: '2',
    status: 'active',
    avatar: 'https://randomuser.me/api/portraits/men/45.jpg',
    lastLogin: '2024-03-09T16:20:00',
    createdAt: '2023-05-20',
  },
];

const roleLabels: Record<UserRole, string> = {
  admin: 'Administrador',
  gerente: 'Gerente',
  compras: 'Compras',
  inventario: 'Inventario',
  rrhh: 'RRHH',
};

const roleColors: Record<UserRole, string> = {
  admin: 'bg-indigo-100 text-indigo-700',
  gerente: 'bg-emerald-100 text-emerald-700',
  compras: 'bg-amber-100 text-amber-700',
  inventario: 'bg-violet-100 text-violet-700',
  rrhh: 'bg-rose-100 text-rose-700',
};

export default function UsuarioDetailPage() {
  const router = useRouter();
  const params = useParams();
  const { user, isLoading } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const systemUser = systemUsers.find(u => u.id === params.id);

  const [formData, setFormData] = useState({
    name: systemUser?.name || '',
    email: systemUser?.email || '',
    role: systemUser?.role || 'gerente',
    branchId: systemUser?.branchId || '',
    status: systemUser?.status || 'active',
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

  if (!systemUser) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Sidebar />
        <main className="lg:pl-64 pt-16 lg:pt-0">
          <div className="p-6 lg:p-8">
            <div className="text-center py-12">
              <UserIcon className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900 mb-2">Usuario no encontrado</h3>
              <Link href="/admin/usuarios" className="text-indigo-600 hover:text-indigo-700">
                Volver a Usuarios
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

    console.log('Actualizando usuario:', formData);

    setIsSubmitting(false);
    setIsEditing(false);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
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
              href="/admin/usuarios"
              className="inline-flex items-center gap-2 text-slate-600 hover:text-slate-900 mb-4"
            >
              <ArrowLeftIcon className="w-5 h-5" />
              Volver a Usuarios
            </Link>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-4">
                <Image
                  src={systemUser.avatar}
                  alt={systemUser.name}
                  width={64}
                  height={64}
                  className="w-16 h-16 rounded-full object-cover ring-4 ring-white shadow-lg"
                />
                <div>
                  <h1 className="text-2xl lg:text-3xl font-bold text-slate-900">
                    {systemUser.name}
                  </h1>
                  <p className="text-slate-500 flex items-center gap-1">
                    <MailIcon className="w-4 h-4" />
                    {systemUser.email}
                  </p>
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
                      Editar Usuario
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
                          Correo
                        </label>
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          Rol
                        </label>
                        <select
                          name="role"
                          value={formData.role}
                          onChange={handleChange}
                          className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                        >
                          <option value="admin">Administrador</option>
                          <option value="gerente">Gerente</option>
                          <option value="compras">Compras</option>
                          <option value="inventario">Inventario</option>
                          <option value="rrhh">RRHH</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          Sucursal
                        </label>
                        <select
                          name="branchId"
                          value={formData.branchId}
                          onChange={handleChange}
                          className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                        >
                          <option value="">Todas las sucursales</option>
                          {branches.filter(b => b.status === 'active').map(branch => (
                            <option key={branch.id} value={branch.id}>
                              {branch.name}
                            </option>
                          ))}
                        </select>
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
                          <option value="active">Activo</option>
                          <option value="inactive">Inactivo</option>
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
                      Informacion del Usuario
                    </h2>

                    <div className="space-y-4">
                      <div className="flex items-start gap-3">
                        <ShieldIcon className="w-5 h-5 text-slate-400 mt-0.5" />
                        <div>
                          <p className="text-sm text-slate-500">Rol</p>
                          <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${roleColors[systemUser.role]}`}>
                            {roleLabels[systemUser.role]}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <BuildingIcon className="w-5 h-5 text-slate-400 mt-0.5" />
                        <div>
                          <p className="text-sm text-slate-500">Sucursal</p>
                          <p className="text-slate-900">{systemUser.branch}</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <UserIcon className="w-5 h-5 text-slate-400 mt-0.5" />
                        <div>
                          <p className="text-sm text-slate-500">Estado</p>
                          <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                            systemUser.status === 'active'
                              ? 'bg-emerald-100 text-emerald-600'
                              : 'bg-slate-100 text-slate-600'
                          }`}>
                            {systemUser.status === 'active' ? 'Activo' : 'Inactivo'}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <ClockIcon className="w-5 h-5 text-slate-400 mt-0.5" />
                        <div>
                          <p className="text-sm text-slate-500">Ultimo Acceso</p>
                          <p className="text-slate-900">
                            {new Date(systemUser.lastLogin).toLocaleString('es-MX', {
                              day: '2-digit',
                              month: 'long',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </p>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </motion.div>

              {/* Security Actions */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white rounded-xl border border-slate-200 p-6"
              >
                <h2 className="text-lg font-semibold text-slate-900 mb-6 flex items-center gap-2">
                  <LockIcon className="w-5 h-5 text-indigo-600" />
                  Seguridad
                </h2>

                <div className="space-y-4">
                  <button className="w-full flex items-center justify-between p-4 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors">
                    <div>
                      <p className="font-medium text-slate-900">Restablecer Contrasena</p>
                      <p className="text-sm text-slate-500">Enviar enlace de restablecimiento al correo</p>
                    </div>
                    <MailIcon className="w-5 h-5 text-slate-400" />
                  </button>

                  <button className="w-full flex items-center justify-between p-4 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors">
                    <div>
                      <p className="font-medium text-slate-900">Forzar Cierre de Sesion</p>
                      <p className="text-sm text-slate-500">Cerrar todas las sesiones activas</p>
                    </div>
                    <LockIcon className="w-5 h-5 text-slate-400" />
                  </button>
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
                    <span className="text-slate-500">Usuario desde</span>
                    <span className="font-medium text-slate-900">
                      {new Date(systemUser.createdAt).toLocaleDateString('es-MX')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Rol</span>
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${roleColors[systemUser.role]}`}>
                      {roleLabels[systemUser.role]}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Estado</span>
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                      systemUser.status === 'active'
                        ? 'bg-emerald-100 text-emerald-600'
                        : 'bg-slate-100 text-slate-600'
                    }`}>
                      {systemUser.status === 'active' ? 'Activo' : 'Inactivo'}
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
