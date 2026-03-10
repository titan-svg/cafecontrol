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
  BoxIcon,
  ExclamationIcon,
  TrendingUpIcon,
  TrendingDownIcon,
  BuildingIcon,
  FilterIcon,
  ArrowUpIcon,
  ArrowDownIcon,
} from '@/components/Icons';
import {
  inventory,
  inventoryMovements,
  branches,
  categories,
  formatCurrency,
  formatDate,
  formatDateTime,
} from '@/lib/data';

// Bar Chart Component
function BarChart({ data, maxValue, color = 'indigo' }: { data: { label: string; value: number; unit?: string }[]; maxValue: number; color?: string }) {
  const colorClasses: Record<string, string> = {
    indigo: 'bg-indigo-500',
    emerald: 'bg-emerald-500',
    amber: 'bg-amber-500',
    violet: 'bg-violet-500',
    red: 'bg-red-500',
  };

  return (
    <div className="space-y-3">
      {data.map((item, index) => (
        <div key={index} className="space-y-1">
          <div className="flex justify-between text-sm">
            <span className="text-slate-600 truncate max-w-[150px]">{item.label}</span>
            <span className="font-medium text-slate-900">{item.value} {item.unit || ''}</span>
          </div>
          <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(item.value / maxValue) * 100}%` }}
              transition={{ duration: 0.8, delay: index * 0.1 }}
              className={`h-full ${colorClasses[color] || colorClasses.indigo} rounded-full`}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

// Horizontal Stacked Bar Chart
function StackedBarChart({ data }: { data: { label: string; normal: number; low: number; critical: number }[] }) {
  const maxValue = Math.max(...data.map(d => d.normal + d.low + d.critical));

  return (
    <div className="space-y-4">
      {data.map((item, index) => {
        const total = item.normal + item.low + item.critical;
        return (
          <div key={index} className="space-y-1">
            <div className="flex justify-between text-sm">
              <span className="text-slate-600 truncate max-w-[200px]">{item.label}</span>
              <span className="font-medium text-slate-900">{total} productos</span>
            </div>
            <div className="h-4 bg-slate-100 rounded-full overflow-hidden flex">
              {item.normal > 0 && (
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(item.normal / total) * 100}%` }}
                  transition={{ duration: 0.8, delay: index * 0.1 }}
                  className="h-full bg-emerald-500"
                />
              )}
              {item.low > 0 && (
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(item.low / total) * 100}%` }}
                  transition={{ duration: 0.8, delay: index * 0.1 + 0.2 }}
                  className="h-full bg-amber-500"
                />
              )}
              {item.critical > 0 && (
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(item.critical / total) * 100}%` }}
                  transition={{ duration: 0.8, delay: index * 0.1 + 0.4 }}
                  className="h-full bg-red-500"
                />
              )}
            </div>
          </div>
        );
      })}
      <div className="flex justify-center gap-6 mt-4">
        <div className="flex items-center gap-2 text-sm">
          <span className="w-3 h-3 rounded-full bg-emerald-500" />
          <span className="text-slate-600">Normal</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span className="w-3 h-3 rounded-full bg-amber-500" />
          <span className="text-slate-600">Bajo</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span className="w-3 h-3 rounded-full bg-red-500" />
          <span className="text-slate-600">Critico</span>
        </div>
      </div>
    </div>
  );
}

// Movement Trend Chart (simple line)
function MovementChart({ data }: { data: { label: string; entrada: number; salida: number }[] }) {
  return (
    <div className="space-y-4">
      {data.map((item, index) => (
        <div key={index} className="flex items-center gap-4">
          <span className="text-sm text-slate-600 w-20">{item.label}</span>
          <div className="flex-1 flex items-center gap-2">
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <ArrowUpIcon className="w-4 h-4 text-emerald-500" />
                <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(item.entrada / Math.max(...data.map(d => d.entrada))) * 100}%` }}
                    transition={{ duration: 0.8, delay: index * 0.1 }}
                    className="h-full bg-emerald-500 rounded-full"
                  />
                </div>
                <span className="text-sm font-medium text-emerald-600 w-12">{item.entrada}</span>
              </div>
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <ArrowDownIcon className="w-4 h-4 text-red-500" />
                <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(item.salida / Math.max(...data.map(d => d.salida))) * 100}%` }}
                    transition={{ duration: 0.8, delay: index * 0.1 }}
                    className="h-full bg-red-500 rounded-full"
                  />
                </div>
                <span className="text-sm font-medium text-red-600 w-12">{item.salida}</span>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function ReporteInventariosPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  const [startDate, setStartDate] = useState('2024-03-01');
  const [endDate, setEndDate] = useState('2024-03-31');
  const [selectedBranch, setSelectedBranch] = useState('all');

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace('/login');
    }
  }, [user, isLoading, router]);

  // Filter inventory by branch
  const filteredInventory = useMemo(() => {
    if (selectedBranch === 'all') return inventory;
    return inventory.filter(item => item.branchId === selectedBranch);
  }, [selectedBranch]);

  // Calculate statistics
  const stats = useMemo(() => {
    const totalProducts = filteredInventory.length;
    const totalUnits = filteredInventory.reduce((sum, item) => sum + item.quantity, 0);
    const lowStockItems = filteredInventory.filter(item => item.status === 'low').length;
    const criticalStockItems = filteredInventory.filter(item => item.status === 'critical').length;
    const overstockItems = filteredInventory.filter(item => item.status === 'overstock').length;

    // Estimate inventory value (quantity * average cost estimate)
    const estimatedValue = filteredInventory.reduce((sum, item) => {
      // Use a rough estimate based on typical costs
      const avgCost = 25; // Average cost per unit
      return sum + (item.quantity * avgCost);
    }, 0);

    return {
      totalProducts,
      totalUnits,
      lowStockItems,
      criticalStockItems,
      overstockItems,
      estimatedValue,
    };
  }, [filteredInventory]);

  // Stock levels by branch
  const stockByBranch = useMemo(() => {
    const branchStats: Record<string, { normal: number; low: number; critical: number }> = {};

    inventory.forEach(item => {
      if (!branchStats[item.branch]) {
        branchStats[item.branch] = { normal: 0, low: 0, critical: 0 };
      }
      if (item.status === 'critical') {
        branchStats[item.branch].critical++;
      } else if (item.status === 'low') {
        branchStats[item.branch].low++;
      } else {
        branchStats[item.branch].normal++;
      }
    });

    return Object.entries(branchStats).map(([label, data]) => ({
      label: label.length > 25 ? label.substring(0, 25) + '...' : label,
      ...data,
    }));
  }, []);

  // Movement summary
  const movementSummary = useMemo(() => {
    const movements: Record<string, { entrada: number; salida: number }> = {};

    inventoryMovements.forEach(movement => {
      const date = movement.createdAt.split('T')[0];
      if (!movements[date]) {
        movements[date] = { entrada: 0, salida: 0 };
      }
      if (movement.type === 'entrada') {
        movements[date].entrada += movement.quantity;
      } else if (movement.type === 'salida') {
        movements[date].salida += Math.abs(movement.quantity);
      }
    });

    return Object.entries(movements)
      .map(([date, data]) => ({
        label: formatDate(date),
        ...data,
      }))
      .slice(-5);
  }, []);

  // Low stock products list
  const lowStockProducts = useMemo(() => {
    return filteredInventory
      .filter(item => item.status === 'low' || item.status === 'critical')
      .sort((a, b) => {
        if (a.status === 'critical' && b.status !== 'critical') return -1;
        if (a.status !== 'critical' && b.status === 'critical') return 1;
        return (a.quantity / a.minStock) - (b.quantity / b.minStock);
      });
  }, [filteredInventory]);

  // Inventory value by category (simulated)
  const valueByCategory = useMemo(() => {
    const categoryValues: Record<string, number> = {
      'Bebidas': 12500,
      'Snacks': 8200,
      'Lacteos': 5600,
      'Panaderia': 3400,
      'Frutas y Verduras': 4800,
    };

    return Object.entries(categoryValues)
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value);
  }, []);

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
                Reporte de Inventarios
              </h1>
              <p className="text-slate-500 mt-1">
                Analiza los niveles de stock y movimientos de inventario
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

          {/* Filters */}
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
              <div className="flex items-center gap-2">
                <BuildingIcon className="w-5 h-5 text-slate-400" />
                <select
                  value={selectedBranch}
                  onChange={(e) => setSelectedBranch(e.target.value)}
                  className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                >
                  <option value="all">Todas las sucursales</option>
                  {branches.filter(b => b.status === 'active').map(branch => (
                    <option key={branch.id} value={branch.id}>{branch.name}</option>
                  ))}
                </select>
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
                title: 'Total Productos',
                value: stats.totalProducts.toString(),
                icon: BoxIcon,
                color: 'indigo',
                subtitle: `${stats.totalUnits} unidades`,
              },
              {
                title: 'Stock Bajo',
                value: stats.lowStockItems.toString(),
                icon: ExclamationIcon,
                color: 'amber',
                subtitle: 'Requieren atencion',
              },
              {
                title: 'Stock Critico',
                value: stats.criticalStockItems.toString(),
                icon: ExclamationIcon,
                color: 'red',
                subtitle: 'Urgente',
              },
              {
                title: 'Valor Inventario',
                value: formatCurrency(stats.estimatedValue),
                icon: ChartBarIcon,
                color: 'emerald',
                subtitle: 'Estimado',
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
                    'bg-red-100'
                  }`}>
                    <stat.icon className={`w-6 h-6 ${
                      stat.color === 'indigo' ? 'text-indigo-600' :
                      stat.color === 'emerald' ? 'text-emerald-600' :
                      stat.color === 'amber' ? 'text-amber-600' :
                      'text-red-600'
                    }`} />
                  </div>
                </div>
                <p className="text-2xl font-bold text-slate-900 mt-4">{stat.value}</p>
                <p className="text-sm text-slate-500 mt-1">{stat.title}</p>
                <p className="text-xs text-slate-400 mt-0.5">{stat.subtitle}</p>
              </motion.div>
            ))}
          </div>

          {/* Charts Grid */}
          <div className="grid lg:grid-cols-2 gap-6 mb-8">
            {/* Stock by Branch */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="bg-white rounded-xl border border-slate-200 p-6"
            >
              <h3 className="text-lg font-semibold text-slate-900 mb-6">Stock por Sucursal</h3>
              <StackedBarChart data={stockByBranch} />
            </motion.div>

            {/* Movement Summary */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              className="bg-white rounded-xl border border-slate-200 p-6"
            >
              <h3 className="text-lg font-semibold text-slate-900 mb-6">Movimientos Recientes</h3>
              <MovementChart data={movementSummary} />
              <div className="flex justify-center gap-6 mt-6">
                <div className="flex items-center gap-2 text-sm">
                  <ArrowUpIcon className="w-4 h-4 text-emerald-500" />
                  <span className="text-slate-600">Entradas</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <ArrowDownIcon className="w-4 h-4 text-red-500" />
                  <span className="text-slate-600">Salidas</span>
                </div>
              </div>
            </motion.div>
          </div>

          <div className="grid lg:grid-cols-2 gap-6 mb-8">
            {/* Inventory Value by Category */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
              className="bg-white rounded-xl border border-slate-200 p-6"
            >
              <h3 className="text-lg font-semibold text-slate-900 mb-6">Valor por Categoria</h3>
              <BarChart
                data={valueByCategory}
                maxValue={Math.max(...valueByCategory.map(d => d.value))}
                color="violet"
              />
            </motion.div>

            {/* Low Stock Alert Summary */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9 }}
              className="bg-white rounded-xl border border-slate-200 p-6"
            >
              <h3 className="text-lg font-semibold text-slate-900 mb-6">Alertas de Stock</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-red-50 rounded-xl border border-red-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                      <ExclamationIcon className="w-5 h-5 text-red-600" />
                    </div>
                    <div>
                      <p className="font-medium text-red-900">Stock Critico</p>
                      <p className="text-sm text-red-600">Accion inmediata requerida</p>
                    </div>
                  </div>
                  <span className="text-2xl font-bold text-red-600">{stats.criticalStockItems}</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-amber-50 rounded-xl border border-amber-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                      <ExclamationIcon className="w-5 h-5 text-amber-600" />
                    </div>
                    <div>
                      <p className="font-medium text-amber-900">Stock Bajo</p>
                      <p className="text-sm text-amber-600">Programar reposicion</p>
                    </div>
                  </div>
                  <span className="text-2xl font-bold text-amber-600">{stats.lowStockItems}</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-blue-50 rounded-xl border border-blue-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <TrendingUpIcon className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-blue-900">Sobrestock</p>
                      <p className="text-sm text-blue-600">Revisar rotacion</p>
                    </div>
                  </div>
                  <span className="text-2xl font-bold text-blue-600">{stats.overstockItems}</span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Low Stock Products Table */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1 }}
            className="bg-white rounded-xl border border-slate-200 overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-slate-100">
              <h3 className="text-lg font-semibold text-slate-900">Productos con Stock Bajo</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider bg-slate-50">
                    <th className="px-6 py-3">Producto</th>
                    <th className="px-6 py-3">SKU</th>
                    <th className="px-6 py-3">Sucursal</th>
                    <th className="px-6 py-3">Stock Actual</th>
                    <th className="px-6 py-3">Stock Minimo</th>
                    <th className="px-6 py-3">Estado</th>
                    <th className="px-6 py-3">Ultima Actualizacion</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {lowStockProducts.map(item => (
                    <tr key={item.id} className="hover:bg-slate-50">
                      <td className="px-6 py-4">
                        <span className="font-medium text-slate-900">{item.productName}</span>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">{item.sku}</td>
                      <td className="px-6 py-4 text-sm text-slate-600">{item.branch}</td>
                      <td className="px-6 py-4">
                        <span className={`font-medium ${
                          item.status === 'critical' ? 'text-red-600' : 'text-amber-600'
                        }`}>
                          {item.quantity} {item.unit}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">{item.minStock} {item.unit}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          item.status === 'critical' ? 'bg-red-100 text-red-600' :
                          item.status === 'low' ? 'bg-amber-100 text-amber-600' :
                          'bg-emerald-100 text-emerald-600'
                        }`}>
                          {item.status === 'critical' ? 'Critico' :
                           item.status === 'low' ? 'Bajo' : 'Normal'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">{formatDate(item.lastUpdated)}</td>
                    </tr>
                  ))}
                  {lowStockProducts.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-6 py-12 text-center text-slate-500">
                        No hay productos con stock bajo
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
