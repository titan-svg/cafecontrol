'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import Sidebar from '@/components/Sidebar';
import {
  CurrencyIcon,
  BuildingIcon,
  UsersIcon,
  ChevronDownIcon,
  DownloadIcon,
  PrinterIcon,
  CalendarIcon,
  ChartBarIcon,
} from '@/components/Icons';
import { employees, branches, formatCurrency, Employee } from '@/lib/data';

interface PayrollSummary {
  branchId: string;
  branchName: string;
  employeeCount: number;
  totalSalary: number;
  employees: Employee[];
}

export default function NominaPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const [selectedBranch, setSelectedBranch] = useState('Todas');
  const [selectedPeriod, setSelectedPeriod] = useState('2024-03');

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace('/login');
    }
  }, [user, isLoading, router]);

  const payrollData = useMemo(() => {
    const branchSummaries: PayrollSummary[] = branches
      .filter(b => b.status === 'active')
      .map(branch => {
        const branchEmployees = employees.filter(e => e.branchId === branch.id);
        return {
          branchId: branch.id,
          branchName: branch.name,
          employeeCount: branchEmployees.length,
          totalSalary: branchEmployees.reduce((sum, e) => sum + e.salary, 0),
          employees: branchEmployees,
        };
      });

    return branchSummaries;
  }, []);

  const filteredPayroll = useMemo(() => {
    if (selectedBranch === 'Todas') {
      return payrollData;
    }
    return payrollData.filter(p => p.branchName === selectedBranch);
  }, [payrollData, selectedBranch]);

  const totals = useMemo(() => {
    return {
      employees: filteredPayroll.reduce((sum, p) => sum + p.employeeCount, 0),
      totalSalary: filteredPayroll.reduce((sum, p) => sum + p.totalSalary, 0),
      branches: filteredPayroll.length,
    };
  }, [filteredPayroll]);

  const allEmployees = useMemo(() => {
    return filteredPayroll.flatMap(p => p.employees);
  }, [filteredPayroll]);

  const handlePrint = () => {
    window.print();
  };

  const handleExport = () => {
    const csvData = [
      ['Codigo', 'Nombre', 'Puesto', 'Departamento', 'Sucursal', 'Salario'],
      ...allEmployees.map(e => [
        e.employeeCode,
        e.name,
        e.position,
        e.department,
        e.branch,
        e.salary.toString(),
      ]),
    ];

    const csv = csvData.map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `nomina_${selectedPeriod}.csv`;
    link.click();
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
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
            <div>
              <h1 className="text-2xl lg:text-3xl font-bold text-slate-900">
                Nomina
              </h1>
              <p className="text-slate-500 mt-1">
                Resumen de salarios por sucursal y empleado
              </p>
            </div>
            <div className="flex items-center gap-3 mt-4 md:mt-0">
              <button
                onClick={handleExport}
                className="inline-flex items-center gap-2 px-4 py-2.5 border border-slate-200 text-slate-600 font-medium rounded-xl hover:bg-slate-50 transition-colors"
              >
                <DownloadIcon className="w-5 h-5" />
                Exportar
              </button>
              <button
                onClick={handlePrint}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white font-medium rounded-xl hover:bg-indigo-700 transition-colors"
              >
                <PrinterIcon className="w-5 h-5" />
                Imprimir
              </button>
            </div>
          </div>

          {/* Filters */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 mb-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Periodo
                </label>
                <div className="relative">
                  <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="month"
                    value={selectedPeriod}
                    onChange={(e) => setSelectedPeriod(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
              <div className="flex-1">
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Sucursal
                </label>
                <div className="relative">
                  <select
                    value={selectedBranch}
                    onChange={(e) => setSelectedBranch(e.target.value)}
                    className="w-full appearance-none pl-4 pr-10 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                  >
                    <option value="Todas">Todas las Sucursales</option>
                    {branches.filter(b => b.status === 'active').map(branch => (
                      <option key={branch.id} value={branch.name}>
                        {branch.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDownIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
                </div>
              </div>
            </div>
          </div>

          {/* Summary Cards */}
          <div className="grid sm:grid-cols-3 gap-4 mb-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-gradient-to-br from-indigo-600 to-indigo-700 rounded-xl p-6 text-white"
            >
              <div className="flex items-center gap-3 mb-2">
                <CurrencyIcon className="w-8 h-8 text-indigo-200" />
                <span className="text-indigo-200 font-medium">Nomina Total</span>
              </div>
              <p className="text-3xl font-bold">{formatCurrency(totals.totalSalary)}</p>
              <p className="text-sm text-indigo-200 mt-1">Periodo: {selectedPeriod}</p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white rounded-xl border border-slate-200 p-6"
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
                  <UsersIcon className="w-5 h-5 text-emerald-600" />
                </div>
                <span className="text-slate-500 font-medium">Empleados</span>
              </div>
              <p className="text-3xl font-bold text-slate-900">{totals.employees}</p>
              <p className="text-sm text-slate-500 mt-1">Personal activo</p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-xl border border-slate-200 p-6"
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
                  <BuildingIcon className="w-5 h-5 text-amber-600" />
                </div>
                <span className="text-slate-500 font-medium">Sucursales</span>
              </div>
              <p className="text-3xl font-bold text-slate-900">{totals.branches}</p>
              <p className="text-sm text-slate-500 mt-1">Con empleados</p>
            </motion.div>
          </div>

          {/* Branch Summaries */}
          <div className="grid lg:grid-cols-2 gap-6 mb-6">
            {filteredPayroll.map((branch, index) => (
              <motion.div
                key={branch.branchId}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-xl border border-slate-200 overflow-hidden"
              >
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center">
                      <BuildingIcon className="w-5 h-5 text-indigo-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900 truncate max-w-[250px]">
                        {branch.branchName}
                      </h3>
                      <p className="text-sm text-slate-500">{branch.employeeCount} empleados</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-slate-900">{formatCurrency(branch.totalSalary)}</p>
                    <p className="text-xs text-slate-500">Total mensual</p>
                  </div>
                </div>

                {/* Branch Employee Breakdown */}
                <div className="p-4">
                  <div className="space-y-2">
                    {branch.employees.slice(0, 3).map(emp => (
                      <div
                        key={emp.id}
                        className="flex items-center justify-between py-2 px-3 bg-slate-50 rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          <Image
                            src={emp.avatar}
                            alt={emp.name}
                            width={32}
                            height={32}
                            className="w-8 h-8 rounded-full object-cover"
                          />
                          <div>
                            <p className="text-sm font-medium text-slate-900">{emp.name}</p>
                            <p className="text-xs text-slate-500">{emp.position}</p>
                          </div>
                        </div>
                        <span className="font-medium text-slate-900">{formatCurrency(emp.salary)}</span>
                      </div>
                    ))}
                    {branch.employees.length > 3 && (
                      <p className="text-sm text-center text-slate-500 py-2">
                        +{branch.employees.length - 3} empleados mas
                      </p>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Detailed Employee Table */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-xl border border-slate-200 overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-semibold text-slate-900 flex items-center gap-2">
                <ChartBarIcon className="w-5 h-5 text-slate-400" />
                Detalle de Nomina por Empleado
              </h2>
              <span className="text-sm text-slate-500">
                {allEmployees.length} empleados
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Empleado
                    </th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Puesto
                    </th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Sucursal
                    </th>
                    <th className="text-right px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Salario Base
                    </th>
                    <th className="text-right px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Deducciones
                    </th>
                    <th className="text-right px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Neto
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {allEmployees.map((employee, index) => {
                    // Mock deductions calculation
                    const imss = employee.salary * 0.0275;
                    const isr = employee.salary * 0.09;
                    const deductions = imss + isr;
                    const netSalary = employee.salary - deductions;

                    return (
                      <motion.tr
                        key={employee.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.03 }}
                        className="hover:bg-slate-50 transition-colors"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <Image
                              src={employee.avatar}
                              alt={employee.name}
                              width={36}
                              height={36}
                              className="w-9 h-9 rounded-full object-cover ring-2 ring-slate-100"
                            />
                            <div>
                              <Link
                                href={`/rrhh/empleados/${employee.id}`}
                                className="font-medium text-slate-900 hover:text-indigo-600"
                              >
                                {employee.name}
                              </Link>
                              <p className="text-xs text-slate-500">{employee.employeeCode}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-sm text-slate-900">{employee.position}</p>
                          <p className="text-xs text-slate-500">{employee.department}</p>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600 max-w-[200px] truncate">
                          {employee.branch}
                        </td>
                        <td className="px-6 py-4 text-right font-medium text-slate-900">
                          {formatCurrency(employee.salary)}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <span className="text-red-600">{formatCurrency(deductions)}</span>
                          <p className="text-xs text-slate-400">IMSS + ISR</p>
                        </td>
                        <td className="px-6 py-4 text-right font-bold text-emerald-600">
                          {formatCurrency(netSalary)}
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
                <tfoot className="bg-slate-50 border-t-2 border-slate-200">
                  <tr>
                    <td colSpan={3} className="px-6 py-4 font-semibold text-slate-900">
                      Total Nomina
                    </td>
                    <td className="px-6 py-4 text-right font-bold text-slate-900">
                      {formatCurrency(totals.totalSalary)}
                    </td>
                    <td className="px-6 py-4 text-right font-bold text-red-600">
                      {formatCurrency(totals.totalSalary * 0.1175)}
                    </td>
                    <td className="px-6 py-4 text-right font-bold text-emerald-600">
                      {formatCurrency(totals.totalSalary * 0.8825)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </motion.div>

          {/* Print-only summary */}
          <div className="hidden print:block mt-8">
            <div className="text-center mb-4">
              <h1 className="text-2xl font-bold">CafeControl - Reporte de Nomina</h1>
              <p>Periodo: {selectedPeriod}</p>
              <p>Generado: {new Date().toLocaleDateString('es-MX')}</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
