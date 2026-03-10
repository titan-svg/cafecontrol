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
  CurrencyIcon,
  TrendingUpIcon,
  TrendingDownIcon,
  CalculatorIcon,
  FilterIcon,
  ArrowUpIcon,
  ArrowDownIcon,
} from '@/components/Icons';
import {
  purchaseOrders,
  products,
  categories,
  formatCurrency,
  formatDate,
} from '@/lib/data';

// Revenue vs Cost Bar Chart
function ComparisonBarChart({ data }: { data: { label: string; revenue: number; cost: number }[] }) {
  const maxValue = Math.max(...data.flatMap(d => [d.revenue, d.cost]));

  return (
    <div className="space-y-6">
      {data.map((item, index) => (
        <div key={index} className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-slate-900">{item.label}</span>
            <span className="text-sm text-slate-500">
              Margen: {formatCurrency(item.revenue - item.cost)} ({((item.revenue - item.cost) / item.revenue * 100).toFixed(1)}%)
            </span>
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 w-16">Ingresos</span>
              <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(item.revenue / maxValue) * 100}%` }}
                  transition={{ duration: 0.8, delay: index * 0.1 }}
                  className="h-full bg-emerald-500 rounded-full"
                />
              </div>
              <span className="text-xs font-medium text-emerald-600 w-24 text-right">{formatCurrency(item.revenue)}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 w-16">Costos</span>
              <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(item.cost / maxValue) * 100}%` }}
                  transition={{ duration: 0.8, delay: index * 0.1 + 0.1 }}
                  className="h-full bg-red-400 rounded-full"
                />
              </div>
              <span className="text-xs font-medium text-red-600 w-24 text-right">{formatCurrency(item.cost)}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// Margin by Category Chart
function MarginChart({ data }: { data: { label: string; margin: number }[] }) {
  const maxMargin = Math.max(...data.map(d => Math.abs(d.margin)));

  return (
    <div className="space-y-3">
      {data.map((item, index) => (
        <div key={index} className="space-y-1">
          <div className="flex justify-between text-sm">
            <span className="text-slate-600">{item.label}</span>
            <span className={`font-medium ${item.margin >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
              {item.margin.toFixed(1)}%
            </span>
          </div>
          <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(Math.abs(item.margin) / maxMargin) * 100}%` }}
              transition={{ duration: 0.8, delay: index * 0.1 }}
              className={`h-full ${item.margin >= 0 ? 'bg-emerald-500' : 'bg-red-500'} rounded-full`}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

// Monthly Trend Line Chart
function TrendLineChart({ data }: { data: { label: string; actual: number; projected: number }[] }) {
  const allValues = data.flatMap(d => [d.actual, d.projected]);
  const maxValue = Math.max(...allValues);
  const minValue = Math.min(...allValues);
  const range = maxValue - minValue || 1;
  const height = 200;
  const width = 100;
  const padding = 10;

  const actualPoints = data.map((d, i) => ({
    x: (i / (data.length - 1)) * (width - padding * 2) + padding,
    y: height - padding - ((d.actual - minValue) / range) * (height - padding * 2),
  }));

  const projectedPoints = data.map((d, i) => ({
    x: (i / (data.length - 1)) * (width - padding * 2) + padding,
    y: height - padding - ((d.projected - minValue) / range) * (height - padding * 2),
  }));

  const actualPathD = actualPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const projectedPathD = projectedPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

  return (
    <div>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-48" preserveAspectRatio="none">
        <defs>
          <linearGradient id="actualGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#10b981" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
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
        {/* Projected line (dashed) */}
        <motion.path
          d={projectedPathD}
          fill="none"
          stroke="#94a3b8"
          strokeWidth="2"
          strokeDasharray="4 4"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.5 }}
        />
        {/* Actual area fill */}
        <path
          d={`${actualPathD} L ${actualPoints[actualPoints.length - 1].x} ${height - padding} L ${actualPoints[0].x} ${height - padding} Z`}
          fill="url(#actualGradient)"
        />
        {/* Actual line */}
        <motion.path
          d={actualPathD}
          fill="none"
          stroke="#10b981"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.5 }}
        />
        {/* Actual points */}
        {actualPoints.map((p, i) => (
          <motion.circle
            key={`actual-${i}`}
            cx={p.x}
            cy={p.y}
            r="3"
            fill="#10b981"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.5 + i * 0.1 }}
          />
        ))}
        {/* Projected points */}
        {projectedPoints.map((p, i) => (
          <motion.circle
            key={`projected-${i}`}
            cx={p.x}
            cy={p.y}
            r="2"
            fill="#94a3b8"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.5 + i * 0.1 }}
          />
        ))}
      </svg>
      <div className="flex justify-center gap-6 mt-4">
        <div className="flex items-center gap-2 text-sm">
          <span className="w-4 h-0.5 bg-emerald-500 rounded" />
          <span className="text-slate-600">Actual</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span className="w-4 h-0.5 bg-slate-400 rounded" style={{ backgroundImage: 'repeating-linear-gradient(90deg, #94a3b8 0, #94a3b8 4px, transparent 4px, transparent 8px)' }} />
          <span className="text-slate-600">Proyectado</span>
        </div>
      </div>
    </div>
  );
}

// Donut Chart for Breakdown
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
        <text x="50" y="46" textAnchor="middle" className="text-xs fill-slate-500">Total</text>
        <text x="50" y="58" textAnchor="middle" className="text-sm font-bold fill-slate-900">{formatCurrency(total)}</text>
      </svg>
      <div className="space-y-2">
        {data.map((item, index) => (
          <div key={index} className="flex items-center gap-2 text-sm">
            <span className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
            <span className="text-slate-600">{item.label}</span>
            <span className="font-medium text-slate-900">{formatCurrency(item.value)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ReporteFinancierosPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  const [startDate, setStartDate] = useState('2024-01-01');
  const [endDate, setEndDate] = useState('2024-03-31');

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace('/login');
    }
  }, [user, isLoading, router]);

  // Calculate financial statistics
  const financialStats = useMemo(() => {
    // Simulated revenue based on products (price * estimated sales)
    const estimatedRevenue = products.reduce((sum, product) => {
      const estimatedSales = Math.floor(product.stock * 0.7); // Assume 70% sold
      return sum + (product.price * estimatedSales);
    }, 0);

    // Total costs from purchase orders
    const totalCosts = purchaseOrders.reduce((sum, order) => sum + order.total, 0);

    // Gross margin
    const grossMargin = estimatedRevenue - totalCosts;
    const grossMarginPercentage = (grossMargin / estimatedRevenue) * 100;

    // Operating expenses (estimated)
    const operatingExpenses = estimatedRevenue * 0.2; // 20% operating costs

    // Net profit
    const netProfit = grossMargin - operatingExpenses;
    const netProfitPercentage = (netProfit / estimatedRevenue) * 100;

    return {
      estimatedRevenue,
      totalCosts,
      grossMargin,
      grossMarginPercentage,
      operatingExpenses,
      netProfit,
      netProfitPercentage,
    };
  }, []);

  // Monthly comparison data
  const monthlyComparison = [
    { label: 'Enero', revenue: 125000, cost: 78000 },
    { label: 'Febrero', revenue: 142000, cost: 85000 },
    { label: 'Marzo', revenue: 158000, cost: 92000 },
  ];

  // Margin by category
  const marginByCategory = useMemo(() => {
    return categories.slice(0, 6).map(category => {
      const categoryProducts = products.filter(p => p.category === category.name);
      if (categoryProducts.length === 0) {
        return { label: category.name, margin: 25 + Math.random() * 20 };
      }
      const avgMargin = categoryProducts.reduce((sum, p) => {
        return sum + ((p.price - p.cost) / p.price * 100);
      }, 0) / categoryProducts.length;
      return { label: category.name, margin: avgMargin };
    }).sort((a, b) => b.margin - a.margin);
  }, []);

  // Projections data
  const projectionData = [
    { label: 'Ene', actual: 125000, projected: 120000 },
    { label: 'Feb', actual: 142000, projected: 135000 },
    { label: 'Mar', actual: 158000, projected: 150000 },
    { label: 'Abr', actual: 0, projected: 165000 },
    { label: 'May', actual: 0, projected: 178000 },
    { label: 'Jun', actual: 0, projected: 190000 },
  ];

  // Cost breakdown
  const costBreakdown = [
    { label: 'Mercancia', value: financialStats.totalCosts * 0.6, color: '#6366f1' },
    { label: 'Personal', value: financialStats.totalCosts * 0.25, color: '#f59e0b' },
    { label: 'Operativos', value: financialStats.totalCosts * 0.1, color: '#10b981' },
    { label: 'Otros', value: financialStats.totalCosts * 0.05, color: '#94a3b8' },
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
                Reporte Financiero
              </h1>
              <p className="text-slate-500 mt-1">
                Resumen de ingresos, costos, margenes y proyecciones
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
                title: 'Ingresos Estimados',
                value: formatCurrency(financialStats.estimatedRevenue),
                icon: CurrencyIcon,
                color: 'emerald',
                change: '+12%',
                trend: 'up',
              },
              {
                title: 'Costos Totales',
                value: formatCurrency(financialStats.totalCosts),
                icon: CalculatorIcon,
                color: 'red',
                change: '+8%',
                trend: 'up',
              },
              {
                title: 'Margen Bruto',
                value: `${financialStats.grossMarginPercentage.toFixed(1)}%`,
                icon: TrendingUpIcon,
                color: 'indigo',
                change: '+2.5%',
                trend: 'up',
              },
              {
                title: 'Utilidad Neta',
                value: formatCurrency(financialStats.netProfit),
                icon: ChartBarIcon,
                color: 'amber',
                change: `${financialStats.netProfitPercentage.toFixed(1)}%`,
                trend: 'up',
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
                    stat.color === 'emerald' ? 'bg-emerald-100' :
                    stat.color === 'red' ? 'bg-red-100' :
                    stat.color === 'indigo' ? 'bg-indigo-100' :
                    'bg-amber-100'
                  }`}>
                    <stat.icon className={`w-6 h-6 ${
                      stat.color === 'emerald' ? 'text-emerald-600' :
                      stat.color === 'red' ? 'text-red-600' :
                      stat.color === 'indigo' ? 'text-indigo-600' :
                      'text-amber-600'
                    }`} />
                  </div>
                  <span className={`flex items-center gap-1 text-sm font-medium ${
                    stat.trend === 'up' ? 'text-emerald-600' : 'text-red-600'
                  }`}>
                    {stat.trend === 'up' ? <ArrowUpIcon className="w-4 h-4" /> : <ArrowDownIcon className="w-4 h-4" />}
                    {stat.change}
                  </span>
                </div>
                <p className="text-2xl font-bold text-slate-900 mt-4">{stat.value}</p>
                <p className="text-sm text-slate-500 mt-1">{stat.title}</p>
              </motion.div>
            ))}
          </div>

          {/* Charts Grid Row 1 */}
          <div className="grid lg:grid-cols-2 gap-6 mb-8">
            {/* Revenue vs Costs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="bg-white rounded-xl border border-slate-200 p-6"
            >
              <h3 className="text-lg font-semibold text-slate-900 mb-6">Ingresos vs Costos por Mes</h3>
              <ComparisonBarChart data={monthlyComparison} />
            </motion.div>

            {/* Margin by Category */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              className="bg-white rounded-xl border border-slate-200 p-6"
            >
              <h3 className="text-lg font-semibold text-slate-900 mb-6">Margen por Categoria</h3>
              <MarginChart data={marginByCategory} />
            </motion.div>
          </div>

          {/* Charts Grid Row 2 */}
          <div className="grid lg:grid-cols-2 gap-6 mb-8">
            {/* Projections */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
              className="bg-white rounded-xl border border-slate-200 p-6"
            >
              <h3 className="text-lg font-semibold text-slate-900 mb-6">Proyecciones de Ingresos</h3>
              <TrendLineChart data={projectionData} />
              <div className="grid grid-cols-3 gap-4 mt-6">
                {projectionData.slice(0, 3).map((item, index) => (
                  <div key={index} className="text-center p-3 bg-slate-50 rounded-lg">
                    <p className="text-sm text-slate-500">{item.label}</p>
                    <p className="font-bold text-slate-900">{formatCurrency(item.actual)}</p>
                    <p className="text-xs text-slate-400">
                      {item.actual > item.projected ? '+' : ''}{((item.actual - item.projected) / item.projected * 100).toFixed(0)}% vs proy.
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Cost Breakdown */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9 }}
              className="bg-white rounded-xl border border-slate-200 p-6"
            >
              <h3 className="text-lg font-semibold text-slate-900 mb-6">Distribucion de Costos</h3>
              <DonutChart data={costBreakdown} />
            </motion.div>
          </div>

          {/* Financial Summary Table */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1 }}
            className="bg-white rounded-xl border border-slate-200 overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-slate-100">
              <h3 className="text-lg font-semibold text-slate-900">Resumen Mensual</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider bg-slate-50">
                    <th className="px-6 py-3">Concepto</th>
                    <th className="px-6 py-3 text-right">Enero</th>
                    <th className="px-6 py-3 text-right">Febrero</th>
                    <th className="px-6 py-3 text-right">Marzo</th>
                    <th className="px-6 py-3 text-right">Total Q1</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr className="hover:bg-slate-50">
                    <td className="px-6 py-4 font-medium text-slate-900">Ingresos</td>
                    <td className="px-6 py-4 text-right text-emerald-600 font-medium">{formatCurrency(125000)}</td>
                    <td className="px-6 py-4 text-right text-emerald-600 font-medium">{formatCurrency(142000)}</td>
                    <td className="px-6 py-4 text-right text-emerald-600 font-medium">{formatCurrency(158000)}</td>
                    <td className="px-6 py-4 text-right text-emerald-600 font-bold">{formatCurrency(425000)}</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="px-6 py-4 font-medium text-slate-900">Costo de Ventas</td>
                    <td className="px-6 py-4 text-right text-red-600">{formatCurrency(78000)}</td>
                    <td className="px-6 py-4 text-right text-red-600">{formatCurrency(85000)}</td>
                    <td className="px-6 py-4 text-right text-red-600">{formatCurrency(92000)}</td>
                    <td className="px-6 py-4 text-right text-red-600 font-bold">{formatCurrency(255000)}</td>
                  </tr>
                  <tr className="hover:bg-slate-50 bg-emerald-50/50">
                    <td className="px-6 py-4 font-semibold text-slate-900">Utilidad Bruta</td>
                    <td className="px-6 py-4 text-right font-medium text-slate-900">{formatCurrency(47000)}</td>
                    <td className="px-6 py-4 text-right font-medium text-slate-900">{formatCurrency(57000)}</td>
                    <td className="px-6 py-4 text-right font-medium text-slate-900">{formatCurrency(66000)}</td>
                    <td className="px-6 py-4 text-right font-bold text-emerald-600">{formatCurrency(170000)}</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="px-6 py-4 font-medium text-slate-900">Gastos Operativos</td>
                    <td className="px-6 py-4 text-right text-slate-600">{formatCurrency(25000)}</td>
                    <td className="px-6 py-4 text-right text-slate-600">{formatCurrency(28400)}</td>
                    <td className="px-6 py-4 text-right text-slate-600">{formatCurrency(31600)}</td>
                    <td className="px-6 py-4 text-right text-slate-600 font-bold">{formatCurrency(85000)}</td>
                  </tr>
                  <tr className="hover:bg-slate-50 bg-indigo-50/50">
                    <td className="px-6 py-4 font-semibold text-slate-900">Utilidad Neta</td>
                    <td className="px-6 py-4 text-right font-medium text-slate-900">{formatCurrency(22000)}</td>
                    <td className="px-6 py-4 text-right font-medium text-slate-900">{formatCurrency(28600)}</td>
                    <td className="px-6 py-4 text-right font-medium text-slate-900">{formatCurrency(34400)}</td>
                    <td className="px-6 py-4 text-right font-bold text-indigo-600">{formatCurrency(85000)}</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="px-6 py-4 font-medium text-slate-500">Margen Neto</td>
                    <td className="px-6 py-4 text-right text-slate-500">17.6%</td>
                    <td className="px-6 py-4 text-right text-slate-500">20.1%</td>
                    <td className="px-6 py-4 text-right text-slate-500">21.8%</td>
                    <td className="px-6 py-4 text-right font-bold text-slate-700">20.0%</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </motion.div>

          {/* Projections Note */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1 }}
            className="mt-6 bg-amber-50 border border-amber-200 rounded-xl p-4"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <TrendingUpIcon className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <h4 className="font-medium text-amber-900">Proyeccion Q2 2024</h4>
                <p className="text-sm text-amber-700 mt-1">
                  Basado en las tendencias actuales, se proyecta un crecimiento del 15% en ingresos para el segundo trimestre.
                  Las categorias con mayor potencial son Bebidas (+18%) y Snacks (+22%).
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
