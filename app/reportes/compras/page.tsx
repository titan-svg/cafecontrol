'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import Sidebar from '@/components/Sidebar';
import {
  ChartBarIcon,
  DownloadIcon,
  PrinterIcon,
  CalendarIcon,
  ShoppingCartIcon,
  TruckIcon,
  CurrencyIcon,
  TrendingUpIcon,
  FilterIcon,
} from '@/components/Icons';
import {
  purchaseOrders,
  suppliers,
  categories,
  formatCurrency,
  formatDate,
} from '@/lib/data';

// Simple Bar Chart Component
function BarChart({ data, maxValue, color = 'indigo' }: { data: { label: string; value: number }[]; maxValue: number; color?: string }) {
  const colorClasses = {
    indigo: 'bg-indigo-500',
    emerald: 'bg-emerald-500',
    amber: 'bg-amber-500',
    violet: 'bg-violet-500',
  };

  return (
    <div className="space-y-3">
      {data.map((item, index) => (
        <div key={index} className="space-y-1">
          <div className="flex justify-between text-sm">
            <span className="text-slate-600 truncate max-w-[150px]">{item.label}</span>
            <span className="font-medium text-slate-900">{formatCurrency(item.value)}</span>
          </div>
          <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(item.value / maxValue) * 100}%` }}
              transition={{ duration: 0.8, delay: index * 0.1 }}
              className={`h-full ${colorClasses[color as keyof typeof colorClasses]} rounded-full`}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

// Simple Line Chart Component using SVG
function LineChart({ data }: { data: { label: string; value: number }[] }) {
  const maxValue = Math.max(...data.map(d => d.value));
  const minValue = Math.min(...data.map(d => d.value));
  const range = maxValue - minValue || 1;
  const height = 200;
  const width = 100;
  const padding = 10;

  const points = data.map((d, i) => ({
    x: (i / (data.length - 1)) * (width - padding * 2) + padding,
    y: height - padding - ((d.value - minValue) / range) * (height - padding * 2),
  }));

  const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-48" preserveAspectRatio="none">
      <defs>
        <linearGradient id="lineGradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#6366f1" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* Grid lines */}
      {[0, 1, 2, 3, 4].map(i => (
        <line
          key={i}
          x1={padding}
          y1={padding + (i * (height - padding * 2)) / 4}
          x2={width - padding}
          y2={padding + (i * (height - padding * 2)) / 4}
          stroke="#e2e8f0"
          strokeWidth="0.5"
        />
      ))}
      {/* Area fill */}
      <path
        d={`${pathD} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`}
        fill="url(#lineGradient)"
      />
      {/* Line */}
      <motion.path
        d={pathD}
        fill="none"
        stroke="#6366f1"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.5 }}
      />
      {/* Points */}
      {points.map((p, i) => (
        <motion.circle
          key={i}
          cx={p.x}
          cy={p.y}
          r="3"
          fill="#6366f1"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.5 + i * 0.1 }}
        />
      ))}
    </svg>
  );
}

// Donut Chart Component
function DonutChart({ data, size = 150 }: { data: { label: string; value: number; color: string }[]; size?: number }) {
  const total = data.reduce((sum, d) => sum + d.value, 0);
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="flex items-center gap-6">
      <svg width={size} height={size} viewBox="0 0 100 100">
        {data.map((item, index) => {
          const percentage = item.value / total;
          const strokeDasharray = `${percentage * circumference} ${circumference}`;
          const strokeDashoffset = -offset * circumference;
          offset += percentage;

          return (
            <motion.circle
              key={index}
              cx="50"
              cy="50"
              r={radius}
              fill="none"
              stroke={item.color}
              strokeWidth="12"
              strokeDasharray={strokeDasharray}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              transform="rotate(-90 50 50)"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: index * 0.2 }}
            />
          );
        })}
        <text x="50" y="50" textAnchor="middle" dominantBaseline="middle" className="text-lg font-bold fill-slate-900">
          {data.length}
        </text>
        <text x="50" y="62" textAnchor="middle" className="text-xs fill-slate-500">
          estados
        </text>
      </svg>
      <div className="space-y-2">
        {data.map((item, index) => (
          <div key={index} className="flex items-center gap-2 text-sm">
            <span className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
            <span className="text-slate-600">{item.label}</span>
            <span className="font-medium text-slate-900">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ReporteComprasPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  // Date range state
  const [startDate, setStartDate] = useState('2024-03-01');
  const [endDate, setEndDate] = useState('2024-03-31');

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace('/login');
    }
  }, [user, isLoading, router]);

  // Filter orders by date range
  const filteredOrders = useMemo(() => {
    return purchaseOrders.filter(order => {
      const orderDate = new Date(order.createdAt);
      return orderDate >= new Date(startDate) && orderDate <= new Date(endDate);
    });
  }, [startDate, endDate]);

  // Calculate statistics
  const stats = useMemo(() => {
    const totalPurchases = filteredOrders.reduce((sum, o) => sum + o.total, 0);
    const orderCount = filteredOrders.length;
    const avgOrderValue = orderCount > 0 ? totalPurchases / orderCount : 0;
    const receivedOrders = filteredOrders.filter(o => o.status === 'received').length;

    return {
      totalPurchases,
      orderCount,
      avgOrderValue,
      receivedOrders,
    };
  }, [filteredOrders]);

  // Purchases by supplier
  const purchasesBySupplier = useMemo(() => {
    const supplierTotals: Record<string, number> = {};
    filteredOrders.forEach(order => {
      supplierTotals[order.supplierName] = (supplierTotals[order.supplierName] || 0) + order.total;
    });
    return Object.entries(supplierTotals)
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  }, [filteredOrders]);

  // Purchases by category (simulated based on supplier categories)
  const purchasesByCategory = useMemo(() => {
    const categoryTotals: Record<string, number> = {};
    filteredOrders.forEach(order => {
      const supplier = suppliers.find(s => s.id === order.supplierId);
      const category = supplier?.category || 'Otros';
      categoryTotals[category] = (categoryTotals[category] || 0) + order.total;
    });
    return Object.entries(categoryTotals)
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value);
  }, [filteredOrders]);

  // Order status breakdown
  const statusBreakdown = useMemo(() => {
    const statusCount: Record<string, number> = {};
    filteredOrders.forEach(order => {
      statusCount[order.status] = (statusCount[order.status] || 0) + 1;
    });

    const statusColors: Record<string, string> = {
      received: '#10b981',
      partial: '#f59e0b',
      confirmed: '#3b82f6',
      sent: '#6366f1',
      draft: '#94a3b8',
      cancelled: '#ef4444',
    };

    const statusLabels: Record<string, string> = {
      received: 'Recibido',
      partial: 'Parcial',
      confirmed: 'Confirmado',
      sent: 'Enviado',
      draft: 'Borrador',
      cancelled: 'Cancelado',
    };

    return Object.entries(statusCount).map(([status, value]) => ({
      label: statusLabels[status] || status,
      value,
      color: statusColors[status] || '#94a3b8',
    }));
  }, [filteredOrders]);

  // Monthly trend (simulated)
  const monthlyTrend = [
    { label: 'Ene', value: 45000 },
    { label: 'Feb', value: 52000 },
    { label: 'Mar', value: stats.totalPurchases || 48000 },
  ];

  const handleExportPDF = () => {
    alert('Exportando reporte a PDF...');
  };

  const handleExportExcel = () => {
    alert('Exportando reporte a Excel...');
  };

  const handlePrint = () => {
    window.print();
  };

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />

      <main className="lg:pl-64 pt-16 lg:pt-0">
        <div className="p-6 lg:p-8">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-8"
          >
            <div>
              <h1 className="text-2xl lg:text-3xl font-bold text-slate-900">
                Reporte de Compras
              </h1>
              <p className="text-slate-500 mt-1">
                Analiza las compras y ordenes del periodo seleccionado
              </p>
            </div>

            {/* Export Actions */}
            <div className="flex items-center gap-3 mt-4 lg:mt-0">
              <button
                onClick={handleExportPDF}
                className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition-colors"
              >
                <DownloadIcon className="w-4 h-4" />
                <span className="hidden sm:inline">PDF</span>
              </button>
              <button
                onClick={handleExportExcel}
                className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition-colors"
              >
                <DownloadIcon className="w-4 h-4" />
                <span className="hidden sm:inline">Excel</span>
              </button>
              <button
                onClick={handlePrint}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                <PrinterIcon className="w-4 h-4" />
                <span className="hidden sm:inline">Imprimir</span>
              </button>
            </div>
          </motion.div>

          {/* Date Range Filter */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-xl border border-slate-200 p-4 mb-6"
          >
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <CalendarIcon className="w-5 h-5 text-slate-400" />
                <span className="text-sm font-medium text-slate-600">Periodo:</span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
                <span className="text-slate-400">a</span>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <button className="flex items-center gap-2 px-3 py-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
                <FilterIcon className="w-4 h-4" />
                <span className="text-sm font-medium">Filtrar</span>
              </button>
            </div>
          </motion.div>

          {/* KPI Cards */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[
              {
                title: 'Total Compras',
                value: formatCurrency(stats.totalPurchases),
                icon: CurrencyIcon,
                color: 'indigo',
                change: '+15%',
              },
              {
                title: 'Ordenes',
                value: stats.orderCount.toString(),
                icon: ShoppingCartIcon,
                color: 'emerald',
                change: '+3',
              },
              {
                title: 'Promedio por Orden',
                value: formatCurrency(stats.avgOrderValue),
                icon: ChartBarIcon,
                color: 'amber',
                change: '+8%',
              },
              {
                title: 'Proveedores Activos',
                value: purchasesBySupplier.length.toString(),
                icon: TruckIcon,
                color: 'violet',
                change: '0',
              },
            ].map((stat, index) => (
              <motion.div
                key={stat.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + index * 0.1 }}
                className="bg-white rounded-xl border border-slate-200 p-6"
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
                  <span className="flex items-center gap-1 text-sm font-medium text-emerald-600">
                    <TrendingUpIcon className="w-4 h-4" />
                    {stat.change}
                  </span>
                </div>
                <p className="text-2xl font-bold text-slate-900 mt-4">{stat.value}</p>
                <p className="text-sm text-slate-500 mt-1">{stat.title}</p>
              </motion.div>
            ))}
          </div>

          {/* Charts Grid */}
          <div className="grid lg:grid-cols-2 gap-6 mb-8">
            {/* Monthly Trend */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="bg-white rounded-xl border border-slate-200 p-6"
            >
              <h3 className="text-lg font-semibold text-slate-900 mb-6">Tendencia Mensual</h3>
              <LineChart data={monthlyTrend} />
              <div className="flex justify-center gap-6 mt-4">
                {monthlyTrend.map((item, index) => (
                  <div key={index} className="text-center">
                    <p className="text-sm text-slate-500">{item.label}</p>
                    <p className="font-medium text-slate-900">{formatCurrency(item.value)}</p>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Order Status */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              className="bg-white rounded-xl border border-slate-200 p-6"
            >
              <h3 className="text-lg font-semibold text-slate-900 mb-6">Estado de Ordenes</h3>
              <DonutChart data={statusBreakdown} />
            </motion.div>
          </div>

          <div className="grid lg:grid-cols-2 gap-6 mb-8">
            {/* Top Suppliers */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
              className="bg-white rounded-xl border border-slate-200 p-6"
            >
              <h3 className="text-lg font-semibold text-slate-900 mb-6">Top Proveedores</h3>
              {purchasesBySupplier.length > 0 ? (
                <BarChart
                  data={purchasesBySupplier}
                  maxValue={Math.max(...purchasesBySupplier.map(d => d.value))}
                  color="indigo"
                />
              ) : (
                <p className="text-slate-500 text-center py-8">No hay datos para el periodo seleccionado</p>
              )}
            </motion.div>

            {/* Purchases by Category */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9 }}
              className="bg-white rounded-xl border border-slate-200 p-6"
            >
              <h3 className="text-lg font-semibold text-slate-900 mb-6">Compras por Categoria</h3>
              {purchasesByCategory.length > 0 ? (
                <BarChart
                  data={purchasesByCategory}
                  maxValue={Math.max(...purchasesByCategory.map(d => d.value))}
                  color="emerald"
                />
              ) : (
                <p className="text-slate-500 text-center py-8">No hay datos para el periodo seleccionado</p>
              )}
            </motion.div>
          </div>

          {/* Orders Detail Table */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1 }}
            className="bg-white rounded-xl border border-slate-200 overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-slate-100">
              <h3 className="text-lg font-semibold text-slate-900">Detalle de Ordenes</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider bg-slate-50">
                    <th className="px-6 py-3">Orden</th>
                    <th className="px-6 py-3">Proveedor</th>
                    <th className="px-6 py-3">Sucursal</th>
                    <th className="px-6 py-3">Fecha</th>
                    <th className="px-6 py-3">Total</th>
                    <th className="px-6 py-3">Estado</th>
                    <th className="px-6 py-3">Pago</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredOrders.map(order => (
                    <tr key={order.id} className="hover:bg-slate-50">
                      <td className="px-6 py-4">
                        <span className="font-medium text-slate-900">{order.code}</span>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">{order.supplierName}</td>
                      <td className="px-6 py-4 text-sm text-slate-600">{order.branch}</td>
                      <td className="px-6 py-4 text-sm text-slate-600">{formatDate(order.createdAt)}</td>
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
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          order.paymentStatus === 'paid' ? 'bg-emerald-100 text-emerald-600' :
                          order.paymentStatus === 'partial' ? 'bg-amber-100 text-amber-600' :
                          'bg-slate-100 text-slate-600'
                        }`}>
                          {order.paymentStatus === 'paid' ? 'Pagado' :
                           order.paymentStatus === 'partial' ? 'Parcial' : 'Pendiente'}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {filteredOrders.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-6 py-12 text-center text-slate-500">
                        No se encontraron ordenes en el periodo seleccionado
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
