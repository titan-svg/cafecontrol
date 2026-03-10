'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import Sidebar from '@/components/Sidebar';
import {
  PackageIcon,
  TruckIcon,
  UsersIcon,
  BuildingIcon,
  ShoppingCartIcon,
  ClipboardListIcon,
  BoxIcon,
  ExclamationIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  ArrowRightIcon,
  BellIcon,
  CalendarIcon,
  TrendingUpIcon,
  CurrencyIcon,
} from '@/components/Icons';
import {
  getDashboardStats,
  formatCurrency,
  formatDate,
  requisitions,
  purchaseOrders,
  inventory,
  employees,
  branches,
} from '@/lib/data';

export default function DashboardPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();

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

  const stats = getDashboardStats();
  const pendingReqs = requisitions.filter(r => r.status === 'pending');
  const lowStockItems = inventory.filter(i => i.status === 'low' || i.status === 'critical');
  const pendingOrders = purchaseOrders.filter(po => po.status !== 'received' && po.status !== 'cancelled');

  const statCards = [
    {
      title: 'Productos',
      value: stats.totalProducts,
      change: '+12%',
      trend: 'up',
      icon: PackageIcon,
      color: 'indigo',
      href: '/compras/productos',
    },
    {
      title: 'Proveedores',
      value: stats.totalSuppliers,
      change: '+2',
      trend: 'up',
      icon: TruckIcon,
      color: 'emerald',
      href: '/compras/proveedores',
    },
    {
      title: 'Sucursales',
      value: stats.totalBranches,
      change: '0',
      trend: 'neutral',
      icon: BuildingIcon,
      color: 'amber',
      href: '/admin/sucursales',
    },
    {
      title: 'Empleados',
      value: stats.totalEmployees,
      change: '+3',
      trend: 'up',
      icon: UsersIcon,
      color: 'violet',
      href: '/rrhh/empleados',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />

      <main className="lg:pl-64 pt-16 lg:pt-0">
        <div className="p-6 lg:p-8">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
            <div>
              <h1 className="text-2xl lg:text-3xl font-bold text-slate-900">
                ¡Hola, {user.name.split(' ')[0]}!
              </h1>
              <p className="text-slate-500 mt-1">
                Aquí está el resumen de tu negocio hoy
              </p>
            </div>
            <div className="flex items-center gap-3 mt-4 md:mt-0">
              <button className="relative p-2 text-slate-400 hover:text-slate-600 hover:bg-white rounded-xl transition-colors">
                <BellIcon className="w-6 h-6" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full pulse-dot" />
              </button>
              <span className="text-sm text-slate-500">
                {new Date().toLocaleDateString('es-MX', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </span>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {statCards.map((stat, index) => (
              <motion.div
                key={stat.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Link
                  href={stat.href}
                  className="block bg-white rounded-xl border border-slate-200 p-6 hover:shadow-lg hover:border-slate-300 transition-all hover-lift"
                >
                  <div className="flex items-start justify-between">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                      stat.color === 'indigo' ? 'bg-indigo-100' :
                      stat.color === 'emerald' ? 'bg-emerald-100' :
                      stat.color === 'amber' ? 'bg-amber-100' :
                      'bg-violet-100'
                    }`}>
                      <stat.icon className={`w-6 h-6 ${
                        stat.color === 'indigo' ? 'text-indigo-600' :
                        stat.color === 'emerald' ? 'text-emerald-600' :
                        stat.color === 'amber' ? 'text-amber-600' :
                        'text-violet-600'
                      }`} />
                    </div>
                    {stat.trend !== 'neutral' && (
                      <span className={`flex items-center gap-1 text-sm font-medium ${
                        stat.trend === 'up' ? 'text-emerald-600' : 'text-red-600'
                      }`}>
                        {stat.trend === 'up' ? <ArrowUpIcon className="w-4 h-4" /> : <ArrowDownIcon className="w-4 h-4" />}
                        {stat.change}
                      </span>
                    )}
                  </div>
                  <p className="text-3xl font-bold text-slate-900 mt-4">{stat.value}</p>
                  <p className="text-sm text-slate-500 mt-1">{stat.title}</p>
                </Link>
              </motion.div>
            ))}
          </div>

          {/* Main Content Grid */}
          <div className="grid lg:grid-cols-3 gap-6 mb-8">
            {/* Alerts & Quick Actions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="lg:col-span-2 space-y-6"
            >
              {/* Alerts */}
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                  <h2 className="font-semibold text-slate-900">Alertas</h2>
                  <span className="text-xs bg-red-100 text-red-600 px-2 py-1 rounded-full font-medium">
                    {lowStockItems.length + pendingReqs.length} pendientes
                  </span>
                </div>
                <div className="divide-y divide-slate-100">
                  {lowStockItems.slice(0, 3).map(item => (
                    <div key={item.id} className="px-6 py-4 flex items-center gap-4 hover:bg-slate-50 transition-colors">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        item.status === 'critical' ? 'bg-red-100' : 'bg-amber-100'
                      }`}>
                        <ExclamationIcon className={`w-5 h-5 ${
                          item.status === 'critical' ? 'text-red-600' : 'text-amber-600'
                        }`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-slate-900 truncate">{item.productName}</p>
                        <p className="text-sm text-slate-500">
                          Stock: {item.quantity} {item.unit} • Mínimo: {item.minStock}
                        </p>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        item.status === 'critical' ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600'
                      }`}>
                        {item.status === 'critical' ? 'Crítico' : 'Bajo'}
                      </span>
                    </div>
                  ))}
                  {pendingReqs.slice(0, 2).map(req => (
                    <div key={req.id} className="px-6 py-4 flex items-center gap-4 hover:bg-slate-50 transition-colors">
                      <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center">
                        <ClipboardListIcon className="w-5 h-5 text-indigo-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-slate-900 truncate">{req.code}</p>
                        <p className="text-sm text-slate-500">{req.branch} • {req.items.length} productos</p>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        req.priority === 'urgent' ? 'bg-red-100 text-red-600' :
                        req.priority === 'high' ? 'bg-amber-100 text-amber-600' :
                        'bg-slate-100 text-slate-600'
                      }`}>
                        {req.priority === 'urgent' ? 'Urgente' : req.priority === 'high' ? 'Alta' : 'Pendiente'}
                      </span>
                    </div>
                  ))}
                </div>
                <Link
                  href="/compras/requisiciones"
                  className="block px-6 py-3 text-center text-sm font-medium text-indigo-600 hover:bg-indigo-50 transition-colors"
                >
                  Ver todas las alertas
                </Link>
              </div>

              {/* Recent Orders */}
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                  <h2 className="font-semibold text-slate-900">Órdenes de Compra Recientes</h2>
                  <Link href="/compras/ordenes" className="text-sm text-indigo-600 hover:text-indigo-700 font-medium">
                    Ver todas
                  </Link>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        <th className="px-6 py-3">Orden</th>
                        <th className="px-6 py-3">Proveedor</th>
                        <th className="px-6 py-3">Total</th>
                        <th className="px-6 py-3">Estado</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {purchaseOrders.slice(0, 4).map(order => (
                        <tr key={order.id} className="hover:bg-slate-50">
                          <td className="px-6 py-4">
                            <p className="font-medium text-slate-900">{order.code}</p>
                            <p className="text-xs text-slate-500">{formatDate(order.createdAt)}</p>
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-600">{order.supplierName}</td>
                          <td className="px-6 py-4 font-medium text-slate-900">{formatCurrency(order.total)}</td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              order.status === 'received' ? 'bg-emerald-100 text-emerald-600' :
                              order.status === 'partial' ? 'bg-amber-100 text-amber-600' :
                              order.status === 'confirmed' ? 'bg-blue-100 text-blue-600' :
                              order.status === 'sent' ? 'bg-indigo-100 text-indigo-600' :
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
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>

            {/* Right Sidebar */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="space-y-6"
            >
              {/* Quick Stats */}
              <div className="bg-gradient-to-br from-indigo-600 to-indigo-700 rounded-xl p-6 text-white">
                <div className="flex items-center gap-3 mb-4">
                  <CurrencyIcon className="w-8 h-8 text-indigo-200" />
                  <div>
                    <p className="text-sm text-indigo-200">Compras del Mes</p>
                    <p className="text-2xl font-bold">{formatCurrency(stats.monthlyPurchases)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-sm text-indigo-200">
                  <TrendingUpIcon className="w-4 h-4" />
                  <span>+15% vs mes anterior</span>
                </div>
              </div>

              {/* Branches Status */}
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100">
                  <h2 className="font-semibold text-slate-900">Sucursales</h2>
                </div>
                <div className="p-4 space-y-3">
                  {branches.filter(b => b.status === 'active').slice(0, 4).map(branch => (
                    <div key={branch.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 transition-colors">
                      <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center">
                        <BuildingIcon className="w-5 h-5 text-slate-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-900 truncate">{branch.name}</p>
                        <p className="text-xs text-slate-500">{branch.employees} empleados</p>
                      </div>
                      <span className="w-2 h-2 bg-emerald-500 rounded-full" />
                    </div>
                  ))}
                </div>
                <Link
                  href="/admin/sucursales"
                  className="block px-6 py-3 text-center text-sm font-medium text-indigo-600 hover:bg-indigo-50 transition-colors border-t border-slate-100"
                >
                  Ver todas
                </Link>
              </div>

              {/* Quick Actions */}
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100">
                  <h2 className="font-semibold text-slate-900">Acciones Rápidas</h2>
                </div>
                <div className="p-4 grid grid-cols-2 gap-3">
                  <Link
                    href="/compras/ordenes/nueva"
                    className="flex flex-col items-center gap-2 p-4 rounded-xl bg-slate-50 hover:bg-indigo-50 hover:text-indigo-600 transition-colors text-center"
                  >
                    <ShoppingCartIcon className="w-6 h-6" />
                    <span className="text-xs font-medium">Nueva Orden</span>
                  </Link>
                  <Link
                    href="/compras/requisiciones/nueva"
                    className="flex flex-col items-center gap-2 p-4 rounded-xl bg-slate-50 hover:bg-indigo-50 hover:text-indigo-600 transition-colors text-center"
                  >
                    <ClipboardListIcon className="w-6 h-6" />
                    <span className="text-xs font-medium">Requisición</span>
                  </Link>
                  <Link
                    href="/inventarios/ajustes"
                    className="flex flex-col items-center gap-2 p-4 rounded-xl bg-slate-50 hover:bg-indigo-50 hover:text-indigo-600 transition-colors text-center"
                  >
                    <BoxIcon className="w-6 h-6" />
                    <span className="text-xs font-medium">Ajuste Inv.</span>
                  </Link>
                  <Link
                    href="/reportes/compras"
                    className="flex flex-col items-center gap-2 p-4 rounded-xl bg-slate-50 hover:bg-indigo-50 hover:text-indigo-600 transition-colors text-center"
                  >
                    <TrendingUpIcon className="w-6 h-6" />
                    <span className="text-xs font-medium">Reportes</span>
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </main>
    </div>
  );
}
