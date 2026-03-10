'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import Sidebar from '@/components/Sidebar';
import {
  ShieldIcon,
  UsersIcon,
  CheckIcon,
  XIcon,
  EditIcon,
  InformationIcon,
} from '@/components/Icons';

interface Permission {
  id: string;
  name: string;
  description: string;
}

interface Role {
  id: string;
  name: string;
  description: string;
  color: string;
  usersCount: number;
  permissions: string[];
}

const permissions: Permission[] = [
  { id: 'dashboard', name: 'Dashboard', description: 'Ver panel principal' },
  { id: 'compras_ver', name: 'Compras - Ver', description: 'Ver modulo de compras' },
  { id: 'compras_crear', name: 'Compras - Crear', description: 'Crear ordenes de compra' },
  { id: 'compras_aprobar', name: 'Compras - Aprobar', description: 'Aprobar requisiciones' },
  { id: 'inventario_ver', name: 'Inventario - Ver', description: 'Ver inventarios' },
  { id: 'inventario_editar', name: 'Inventario - Editar', description: 'Hacer ajustes de inventario' },
  { id: 'rrhh_ver', name: 'RRHH - Ver', description: 'Ver empleados y nomina' },
  { id: 'rrhh_editar', name: 'RRHH - Editar', description: 'Gestionar empleados' },
  { id: 'reportes', name: 'Reportes', description: 'Ver y generar reportes' },
  { id: 'admin_sucursales', name: 'Admin - Sucursales', description: 'Gestionar sucursales' },
  { id: 'admin_usuarios', name: 'Admin - Usuarios', description: 'Gestionar usuarios' },
  { id: 'admin_config', name: 'Admin - Configuracion', description: 'Configuracion del sistema' },
];

const roles: Role[] = [
  {
    id: 'admin',
    name: 'Administrador',
    description: 'Acceso total al sistema. Puede gestionar usuarios, sucursales y configuracion.',
    color: 'indigo',
    usersCount: 1,
    permissions: permissions.map(p => p.id),
  },
  {
    id: 'gerente',
    name: 'Gerente',
    description: 'Gestion de sucursal asignada. Acceso a compras, inventario y reportes.',
    color: 'emerald',
    usersCount: 4,
    permissions: ['dashboard', 'compras_ver', 'compras_crear', 'compras_aprobar', 'inventario_ver', 'inventario_editar', 'rrhh_ver', 'reportes'],
  },
  {
    id: 'compras',
    name: 'Compras',
    description: 'Gestion de compras, proveedores y requisiciones.',
    color: 'amber',
    usersCount: 2,
    permissions: ['dashboard', 'compras_ver', 'compras_crear', 'inventario_ver', 'reportes'],
  },
  {
    id: 'inventario',
    name: 'Inventario',
    description: 'Control de inventarios, stock y movimientos.',
    color: 'violet',
    usersCount: 3,
    permissions: ['dashboard', 'inventario_ver', 'inventario_editar', 'compras_ver'],
  },
  {
    id: 'rrhh',
    name: 'RRHH',
    description: 'Gestion de recursos humanos, empleados y nomina.',
    color: 'rose',
    usersCount: 1,
    permissions: ['dashboard', 'rrhh_ver', 'rrhh_editar', 'reportes'],
  },
];

const colorClasses: Record<string, { bg: string; text: string; border: string }> = {
  indigo: { bg: 'bg-indigo-100', text: 'text-indigo-700', border: 'border-indigo-200' },
  emerald: { bg: 'bg-emerald-100', text: 'text-emerald-700', border: 'border-emerald-200' },
  amber: { bg: 'bg-amber-100', text: 'text-amber-700', border: 'border-amber-200' },
  violet: { bg: 'bg-violet-100', text: 'text-violet-700', border: 'border-violet-200' },
  rose: { bg: 'bg-rose-100', text: 'text-rose-700', border: 'border-rose-200' },
};

export default function RolesPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const [selectedRole, setSelectedRole] = useState<string>('admin');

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

  const currentRole = roles.find(r => r.id === selectedRole);

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />

      <main className="lg:pl-64 pt-16 lg:pt-0">
        <div className="p-6 lg:p-8">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
            <div>
              <h1 className="text-2xl lg:text-3xl font-bold text-slate-900">
                Roles y Permisos
              </h1>
              <p className="text-slate-500 mt-1">
                Administra los roles y permisos del sistema
              </p>
            </div>
          </div>

          {/* Info Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 mb-8 flex items-start gap-3"
          >
            <InformationIcon className="w-5 h-5 text-indigo-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm text-indigo-800">
                Los roles definen los permisos de acceso de los usuarios al sistema.
                Cada usuario debe tener un rol asignado que determina que modulos y funciones puede utilizar.
              </p>
            </div>
          </motion.div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Roles List */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="lg:col-span-1 space-y-4"
            >
              <h2 className="text-lg font-semibold text-slate-900 mb-4">
                Roles del Sistema
              </h2>

              {roles.map((role, index) => (
                <motion.button
                  key={role.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  onClick={() => setSelectedRole(role.id)}
                  className={`w-full p-4 rounded-xl border transition-all text-left ${
                    selectedRole === role.id
                      ? `${colorClasses[role.color].bg} ${colorClasses[role.color].border}`
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-lg ${colorClasses[role.color].bg} flex items-center justify-center`}>
                        <ShieldIcon className={`w-5 h-5 ${colorClasses[role.color].text}`} />
                      </div>
                      <div>
                        <h3 className="font-semibold text-slate-900">{role.name}</h3>
                        <p className="text-xs text-slate-500 flex items-center gap-1">
                          <UsersIcon className="w-3 h-3" />
                          {role.usersCount} usuarios
                        </p>
                      </div>
                    </div>
                    {selectedRole === role.id && (
                      <CheckIcon className={`w-5 h-5 ${colorClasses[role.color].text}`} />
                    )}
                  </div>
                  <p className="text-sm text-slate-600 line-clamp-2">{role.description}</p>
                </motion.button>
              ))}
            </motion.div>

            {/* Permissions Matrix */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="lg:col-span-2"
            >
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                  <div>
                    <h2 className="font-semibold text-slate-900 flex items-center gap-2">
                      Permisos:
                      <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${
                        currentRole ? `${colorClasses[currentRole.color].bg} ${colorClasses[currentRole.color].text}` : ''
                      }`}>
                        {currentRole?.name}
                      </span>
                    </h2>
                    <p className="text-sm text-slate-500 mt-1">{currentRole?.description}</p>
                  </div>
                  <button className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-700 text-sm font-medium">
                    <EditIcon className="w-4 h-4" />
                    Editar
                  </button>
                </div>

                <div className="divide-y divide-slate-100">
                  {permissions.map((permission) => {
                    const hasPermission = currentRole?.permissions.includes(permission.id);
                    return (
                      <div
                        key={permission.id}
                        className="px-6 py-4 flex items-center justify-between hover:bg-slate-50"
                      >
                        <div>
                          <p className="font-medium text-slate-900">{permission.name}</p>
                          <p className="text-sm text-slate-500">{permission.description}</p>
                        </div>
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                          hasPermission ? 'bg-emerald-100' : 'bg-slate-100'
                        }`}>
                          {hasPermission ? (
                            <CheckIcon className="w-5 h-5 text-emerald-600" />
                          ) : (
                            <XIcon className="w-5 h-5 text-slate-400" />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Permissions Summary */}
              <div className="mt-6 bg-white rounded-xl border border-slate-200 p-6">
                <h3 className="font-semibold text-slate-900 mb-4">Resumen de Permisos por Rol</h3>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr>
                        <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider py-3 px-4">
                          Permiso
                        </th>
                        {roles.map(role => (
                          <th key={role.id} className="text-center text-xs font-semibold text-slate-500 uppercase tracking-wider py-3 px-2">
                            <span className={`inline-flex px-2 py-1 rounded-full ${colorClasses[role.color].bg} ${colorClasses[role.color].text}`}>
                              {role.name.substring(0, 3)}
                            </span>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {permissions.map(permission => (
                        <tr key={permission.id} className="hover:bg-slate-50">
                          <td className="py-3 px-4 text-sm text-slate-900">{permission.name}</td>
                          {roles.map(role => (
                            <td key={role.id} className="py-3 px-2 text-center">
                              {role.permissions.includes(permission.id) ? (
                                <CheckIcon className="w-5 h-5 text-emerald-500 mx-auto" />
                              ) : (
                                <XIcon className="w-5 h-5 text-slate-300 mx-auto" />
                              )}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </main>
    </div>
  );
}
