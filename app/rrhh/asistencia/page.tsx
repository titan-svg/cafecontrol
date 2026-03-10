'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import Sidebar from '@/components/Sidebar';
import {
  CalendarIcon,
  ClockIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronDownIcon,
  FilterIcon,
  UsersIcon,
  CheckIcon,
  XIcon,
} from '@/components/Icons';
import {
  employees,
  attendance,
  branches,
  formatDate,
  Attendance,
  Employee
} from '@/lib/data';

const statusConfig: Record<string, { label: string; color: string; bg: string }> = {
  present: { label: 'Presente', color: 'text-emerald-700', bg: 'bg-emerald-100' },
  late: { label: 'Tarde', color: 'text-amber-700', bg: 'bg-amber-100' },
  absent: { label: 'Ausente', color: 'text-red-700', bg: 'bg-red-100' },
  half_day: { label: 'Medio Dia', color: 'text-blue-700', bg: 'bg-blue-100' },
};

// Generate mock attendance data for all employees
const generateAttendanceData = (date: string): (Attendance & { employee: Employee })[] => {
  return employees.map((emp, index) => {
    const statuses: Attendance['status'][] = ['present', 'late', 'absent', 'half_day'];
    const status = emp.status === 'vacation' ? 'absent' : statuses[index % 4];

    let checkIn = '';
    let checkOut = '';
    let hoursWorked: number | undefined;

    if (status === 'present') {
      checkIn = '07:00';
      checkOut = '15:00';
      hoursWorked = 8;
    } else if (status === 'late') {
      checkIn = `07:${15 + (index * 5) % 30}`;
      checkOut = '15:30';
      hoursWorked = 8 - ((15 + (index * 5) % 30) / 60);
    } else if (status === 'half_day') {
      checkIn = '07:00';
      checkOut = '12:00';
      hoursWorked = 5;
    }

    return {
      id: `${emp.id}-${date}`,
      employeeId: emp.id,
      employeeName: emp.name,
      branch: emp.branch,
      date,
      checkIn,
      checkOut,
      hoursWorked,
      status,
      notes: status === 'absent' && emp.status === 'vacation' ? 'Vacaciones' : undefined,
      employee: emp,
    };
  });
};

export default function AsistenciaPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedBranch, setSelectedBranch] = useState('Todas');
  const [showDatePicker, setShowDatePicker] = useState(false);

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace('/login');
    }
  }, [user, isLoading, router]);

  const attendanceData = useMemo(() => {
    let data = generateAttendanceData(selectedDate);

    if (selectedBranch !== 'Todas') {
      data = data.filter(record => record.branch === selectedBranch);
    }

    return data;
  }, [selectedDate, selectedBranch]);

  const stats = useMemo(() => {
    return {
      total: attendanceData.length,
      present: attendanceData.filter(a => a.status === 'present').length,
      late: attendanceData.filter(a => a.status === 'late').length,
      absent: attendanceData.filter(a => a.status === 'absent').length,
      halfDay: attendanceData.filter(a => a.status === 'half_day').length,
      totalHours: attendanceData.reduce((sum, a) => sum + (a.hoursWorked || 0), 0),
    };
  }, [attendanceData]);

  const changeDate = (days: number) => {
    const date = new Date(selectedDate);
    date.setDate(date.getDate() + days);
    setSelectedDate(date.toISOString().split('T')[0]);
  };

  const goToToday = () => {
    setSelectedDate(new Date().toISOString().split('T')[0]);
  };

  // Generate calendar days
  const calendarDays = useMemo(() => {
    const date = new Date(selectedDate);
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const days = [];
    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i);
    }
    return days;
  }, [selectedDate]);

  const monthName = new Date(selectedDate).toLocaleDateString('es-MX', { month: 'long', year: 'numeric' });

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
                Control de Asistencia
              </h1>
              <p className="text-slate-500 mt-1">
                Registros de entrada y salida del personal
              </p>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-xl border border-slate-200 p-4"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center">
                  <UsersIcon className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900">{stats.total}</p>
                  <p className="text-sm text-slate-500">Total</p>
                </div>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white rounded-xl border border-slate-200 p-4"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
                  <CheckIcon className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900">{stats.present}</p>
                  <p className="text-sm text-slate-500">Presentes</p>
                </div>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-xl border border-slate-200 p-4"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
                  <ClockIcon className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900">{stats.late}</p>
                  <p className="text-sm text-slate-500">Tarde</p>
                </div>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white rounded-xl border border-slate-200 p-4"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center">
                  <XIcon className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900">{stats.absent}</p>
                  <p className="text-sm text-slate-500">Ausentes</p>
                </div>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-white rounded-xl border border-slate-200 p-4"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center">
                  <ClockIcon className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900">{stats.totalHours.toFixed(1)}h</p>
                  <p className="text-sm text-slate-500">Horas Totales</p>
                </div>
              </div>
            </motion.div>
          </div>

          <div className="grid lg:grid-cols-4 gap-6">
            {/* Calendar Sidebar */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="lg:col-span-1"
            >
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-100">
                  <h2 className="font-semibold text-slate-900 flex items-center gap-2">
                    <CalendarIcon className="w-5 h-5 text-slate-400" />
                    Calendario
                  </h2>
                </div>

                {/* Month Navigation */}
                <div className="p-4">
                  <div className="flex items-center justify-between mb-4">
                    <button
                      onClick={() => {
                        const date = new Date(selectedDate);
                        date.setMonth(date.getMonth() - 1);
                        setSelectedDate(date.toISOString().split('T')[0]);
                      }}
                      className="p-1 hover:bg-slate-100 rounded-lg"
                    >
                      <ChevronLeftIcon className="w-5 h-5 text-slate-600" />
                    </button>
                    <span className="font-medium text-slate-900 capitalize">{monthName}</span>
                    <button
                      onClick={() => {
                        const date = new Date(selectedDate);
                        date.setMonth(date.getMonth() + 1);
                        setSelectedDate(date.toISOString().split('T')[0]);
                      }}
                      className="p-1 hover:bg-slate-100 rounded-lg"
                    >
                      <ChevronRightIcon className="w-5 h-5 text-slate-600" />
                    </button>
                  </div>

                  {/* Calendar Grid */}
                  <div className="grid grid-cols-7 gap-1 mb-4">
                    {['D', 'L', 'M', 'M', 'J', 'V', 'S'].map((day, i) => (
                      <div key={i} className="text-center text-xs font-medium text-slate-400 py-1">
                        {day}
                      </div>
                    ))}
                    {calendarDays.map((day, i) => {
                      if (day === null) {
                        return <div key={`empty-${i}`} />;
                      }
                      const dayDate = new Date(selectedDate);
                      dayDate.setDate(day);
                      const dateStr = dayDate.toISOString().split('T')[0];
                      const isSelected = dateStr === selectedDate;
                      const isToday = dateStr === new Date().toISOString().split('T')[0];

                      return (
                        <button
                          key={day}
                          onClick={() => setSelectedDate(dateStr)}
                          className={`w-8 h-8 text-sm rounded-lg transition-colors ${
                            isSelected
                              ? 'bg-indigo-600 text-white font-medium'
                              : isToday
                              ? 'bg-indigo-100 text-indigo-700 font-medium'
                              : 'hover:bg-slate-100 text-slate-700'
                          }`}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    onClick={goToToday}
                    className="w-full py-2 text-sm text-indigo-600 font-medium hover:bg-indigo-50 rounded-lg transition-colors"
                  >
                    Ir a Hoy
                  </button>
                </div>

                {/* Branch Filter */}
                <div className="px-4 pb-4">
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Sucursal
                  </label>
                  <div className="relative">
                    <select
                      value={selectedBranch}
                      onChange={(e) => setSelectedBranch(e.target.value)}
                      className="w-full appearance-none pl-4 pr-10 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white text-sm"
                    >
                      <option value="Todas">Todas las Sucursales</option>
                      {branches.filter(b => b.status === 'active').map(branch => (
                        <option key={branch.id} value={branch.name}>
                          {branch.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDownIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Attendance Table */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="lg:col-span-3"
            >
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                {/* Table Header */}
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => changeDate(-1)}
                      className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                    >
                      <ChevronLeftIcon className="w-5 h-5 text-slate-600" />
                    </button>
                    <div className="text-center">
                      <h2 className="font-semibold text-slate-900">
                        {formatDate(selectedDate)}
                      </h2>
                      <p className="text-sm text-slate-500">
                        {new Date(selectedDate).toLocaleDateString('es-MX', { weekday: 'long' })}
                      </p>
                    </div>
                    <button
                      onClick={() => changeDate(1)}
                      className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                    >
                      <ChevronRightIcon className="w-5 h-5 text-slate-600" />
                    </button>
                  </div>
                  <span className="text-sm text-slate-500">
                    {attendanceData.length} registros
                  </span>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-slate-50">
                        <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                          Empleado
                        </th>
                        <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                          Sucursal
                        </th>
                        <th className="text-center px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                          Entrada
                        </th>
                        <th className="text-center px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                          Salida
                        </th>
                        <th className="text-center px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                          Horas
                        </th>
                        <th className="text-center px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                          Estado
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {attendanceData.map((record, index) => (
                        <motion.tr
                          key={record.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.03 }}
                          className="hover:bg-slate-50 transition-colors"
                        >
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <Image
                                src={record.employee.avatar}
                                alt={record.employeeName}
                                width={36}
                                height={36}
                                className="w-9 h-9 rounded-full object-cover ring-2 ring-slate-100"
                              />
                              <div>
                                <Link
                                  href={`/rrhh/empleados/${record.employeeId}`}
                                  className="font-medium text-slate-900 hover:text-indigo-600"
                                >
                                  {record.employeeName}
                                </Link>
                                <p className="text-xs text-slate-500">{record.employee.position}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-600 max-w-[200px] truncate">
                            {record.branch}
                          </td>
                          <td className="px-6 py-4 text-center">
                            {record.checkIn ? (
                              <span className="inline-flex items-center gap-1.5 text-sm">
                                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                                {record.checkIn}
                              </span>
                            ) : (
                              <span className="text-slate-400">-</span>
                            )}
                          </td>
                          <td className="px-6 py-4 text-center">
                            {record.checkOut ? (
                              <span className="inline-flex items-center gap-1.5 text-sm">
                                <span className="w-2 h-2 rounded-full bg-red-500" />
                                {record.checkOut}
                              </span>
                            ) : (
                              <span className="text-slate-400">-</span>
                            )}
                          </td>
                          <td className="px-6 py-4 text-center">
                            {record.hoursWorked ? (
                              <span className="font-medium text-slate-900">
                                {record.hoursWorked.toFixed(1)}h
                              </span>
                            ) : (
                              <span className="text-slate-400">-</span>
                            )}
                          </td>
                          <td className="px-6 py-4 text-center">
                            <span
                              className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${
                                statusConfig[record.status]?.bg || 'bg-slate-100'
                              } ${statusConfig[record.status]?.color || 'text-slate-600'}`}
                            >
                              {statusConfig[record.status]?.label || record.status}
                            </span>
                            {record.notes && (
                              <p className="text-xs text-slate-400 mt-1">{record.notes}</p>
                            )}
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {attendanceData.length === 0 && (
                  <div className="py-12 text-center">
                    <UsersIcon className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                    <p className="text-slate-500">No hay registros para esta fecha</p>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </main>
    </div>
  );
}
