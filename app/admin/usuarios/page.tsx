'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import Sidebar from '@/components/Sidebar';
import {
  UsersIcon,
  PlusIcon,
  SearchIcon,
  FilterIcon,
  EditIcon,
  EyeIcon,
  TrashIcon,
  ShieldIcon,
  MailIcon,
} from '@/components/Icons';
import { employees, branches, UserRole } from '@/lib/data';

interface SystemUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  branch: string;
  status: 'active' | 'inactive';
  avatar: string;
  lastLogin: string;
  createdAt: string;
}

// Mock system users
const systemUsers: SystemUser[] = [
  {
    id: '1',
    name: 'Carlos Rodriguez',
    email: 'carlos@cafecontrol.mx',
    role: 'admin',
    branch: 'Todas',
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
    status: 'active',
    avatar: 'https://randomuser.me/api/portraits/men/45.jpg',
    lastLogin: '2024-03-09T16:20:00',
    createdAt: '2023-05-20',
  },
  {
    id: '4',
    name: 'Ana Martinez',
    email: 'ana@cafecontrol.mx',
    role: 'compras',
    branch: 'Todas',
    status: 'active',
    avatar: 'https://randomuser.me/api/portraits/women/46.jpg',
    lastLogin: '2024-03-10T09:00:00',
    createdAt: '2023-08-10',
  },
  {
    id: '5',
    name: 'Luis Hernandez',
    email: 'luis@cafecontrol.mx',
    role: 'inventario',
    branch: 'Colegio Montessori',
    status: 'active',
    avatar: 'https://randomuser.me/api/portraits/men/47.jpg',
    lastLogin: '2024-03-08T14:30:00',
    createdAt: '2024-01-05',
  },
  {
    id: '6',
    name: 'Patricia Lopez',
    email: 'patricia@cafecontrol.mx',
    role: 'rrhh',
    branch: 'Todas',
    status: 'inactive',
    avatar: 'https://randomuser.me/api/portraits/women/48.jpg',
    lastLogin: '2024-02-15T10:00:00',
    createdAt: '2023-06-15',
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

export default function UsuariosPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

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

  const filteredUsers = systemUsers.filter(u => {
    const matchesSearch =
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    const matchesStatus = statusFilter === 'all' || u.status === statusFilter;
    return matchesSearch && matchesRole && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />

      <main className="lg:pl-64 pt-16 lg:pt-0">
        <div className="p-6 lg:p-8">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
            <div>
              <h1 className="text-2xl lg:text-3xl font-bold text-slate-900">
                Usuarios del Sistema
              </h1>
              <p className="text-slate-500 mt-1">
                Gestiona los usuarios y sus permisos de acceso
              </p>
            </div>
            <Link
              href="/admin/usuarios/nuevo"
              className="mt-4 md:mt-0 inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl font-medium transition-colors"
            >
              <PlusIcon className="w-5 h-5" />
              Nuevo Usuario
            </Link>
          </div>

          {/* Stats */}
          <div className="grid sm:grid-cols-4 gap-6 mb-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-xl border border-slate-200 p-6"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-indigo-100 flex items-center justify-center">
                  <UsersIcon className="w-6 h-6 text-indigo-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900">{systemUsers.length}</p>
                  <p className="text-sm text-slate-500">Total Usuarios</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white rounded-xl border border-slate-200 p-6"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center">
                  <ShieldIcon className="w-6 h-6 text-emerald-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900">
                    {systemUsers.filter(u => u.role === 'admin').length}
                  </p>
                  <p className="text-sm text-slate-500">Administradores</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-xl border border-slate-200 p-6"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center">
                  <UsersIcon className="w-6 h-6 text-amber-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900">
                    {systemUsers.filter(u => u.status === 'active').length}
                  </p>
                  <p className="text-sm text-slate-500">Activos</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white rounded-xl border border-slate-200 p-6"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center">
                  <UsersIcon className="w-6 h-6 text-slate-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900">
                    {systemUsers.filter(u => u.status === 'inactive').length}
                  </p>
                  <p className="text-sm text-slate-500">Inactivos</p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Filters */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 mb-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Buscar usuarios..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
              <div className="flex items-center gap-2">
                <FilterIcon className="w-5 h-5 text-slate-400" />
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white"
                >
                  <option value="all">Todos los roles</option>
                  <option value="admin">Administrador</option>
                  <option value="gerente">Gerente</option>
                  <option value="compras">Compras</option>
                  <option value="inventario">Inventario</option>
                  <option value="rrhh">RRHH</option>
                </select>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white"
                >
                  <option value="all">Todos los estados</option>
                  <option value="active">Activos</option>
                  <option value="inactive">Inactivos</option>
                </select>
              </div>
            </div>
          </div>

          {/* Users Table */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl border border-slate-200 overflow-hidden"
          >
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Usuario
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Rol
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Sucursal
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Estado
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Ultimo Acceso
                    </th>
                    <th className="px-6 py-4 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredUsers.map((u, index) => (
                    <motion.tr
                      key={u.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: index * 0.05 }}
                      className="hover:bg-slate-50"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <Image
                            src={u.avatar}
                            alt={u.name}
                            width={40}
                            height={40}
                            className="w-10 h-10 rounded-full object-cover"
                          />
                          <div>
                            <p className="font-medium text-slate-900">{u.name}</p>
                            <p className="text-sm text-slate-500 flex items-center gap-1">
                              <MailIcon className="w-3 h-3" />
                              {u.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${roleColors[u.role]}`}>
                          {roleLabels[u.role]}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">
                        {u.branch}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                          u.status === 'active'
                            ? 'bg-emerald-100 text-emerald-600'
                            : 'bg-slate-100 text-slate-600'
                        }`}>
                          {u.status === 'active' ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-500">
                        {new Date(u.lastLogin).toLocaleString('es-MX', {
                          day: '2-digit',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/admin/usuarios/${u.id}`}
                            className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                            title="Ver detalles"
                          >
                            <EyeIcon className="w-5 h-5" />
                          </Link>
                          <Link
                            href={`/admin/usuarios/${u.id}`}
                            className="p-2 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                            title="Editar"
                          >
                            <EditIcon className="w-5 h-5" />
                          </Link>
                          <button
                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Eliminar"
                          >
                            <TrashIcon className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>

            {filteredUsers.length === 0 && (
              <div className="text-center py-12">
                <UsersIcon className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-slate-900 mb-2">No se encontraron usuarios</h3>
                <p className="text-slate-500">Intenta ajustar los filtros de busqueda</p>
              </div>
            )}
          </motion.div>
        </div>
      </main>
    </div>
  );
}
