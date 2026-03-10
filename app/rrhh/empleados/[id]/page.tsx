'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import Sidebar from '@/components/Sidebar';
import {
  ArrowLeftIcon,
  UserIcon,
  MailIcon,
  PhoneIcon,
  BuildingIcon,
  CurrencyIcon,
  CalendarIcon,
  CheckIcon,
  EditIcon,
  ClockIcon,
} from '@/components/Icons';
import {
  employees,
  branches,
  attendance,
  formatCurrency,
  formatDate,
  getEmployeeById,
  Employee
} from '@/lib/data';

const departments = ['Operaciones', 'Cocina', 'Ventas', 'Inventarios', 'Administracion'];
const positions = [
  'Gerente de Sucursal',
  'Subgerente',
  'Cocinera',
  'Auxiliar de Cocina',
  'Cajero',
  'Almacenista',
  'Mesero',
  'Limpieza',
];

const statusConfig: Record<string, { label: string; color: string }> = {
  active: { label: 'Activo', color: 'bg-emerald-100 text-emerald-700' },
  inactive: { label: 'Inactivo', color: 'bg-slate-100 text-slate-600' },
  vacation: { label: 'Vacaciones', color: 'bg-blue-100 text-blue-700' },
  leave: { label: 'Permiso', color: 'bg-amber-100 text-amber-700' },
};

export default function EmpleadoDetailPage() {
  const router = useRouter();
  const params = useParams();
  const { user, isLoading } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [employee, setEmployee] = useState<Employee | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    position: '',
    department: '',
    branchId: '',
    salary: '',
    status: '',
  });

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace('/login');
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    const id = params.id as string;
    const emp = getEmployeeById(id);
    if (emp) {
      setEmployee(emp);
      setFormData({
        name: emp.name,
        email: emp.email,
        phone: emp.phone,
        position: emp.position,
        department: emp.department,
        branchId: emp.branchId,
        salary: emp.salary.toString(),
        status: emp.status,
      });
    }
  }, [params.id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    setIsSaving(false);
    setIsEditing(false);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const employeeAttendance = attendance.filter(a => a.employeeId === employee?.id);

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!employee) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Sidebar />
        <main className="lg:pl-64 pt-16 lg:pt-0">
          <div className="p-6 lg:p-8">
            <div className="text-center py-12">
              <UserIcon className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <p className="text-xl text-slate-600">Empleado no encontrado</p>
              <Link
                href="/rrhh/empleados"
                className="inline-flex items-center gap-2 mt-4 text-indigo-600 hover:text-indigo-700"
              >
                <ArrowLeftIcon className="w-5 h-5" />
                Volver a Empleados
              </Link>
            </div>
          </div>
        </main>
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
              <Link
                href="/rrhh/empleados"
                className="inline-flex items-center gap-2 text-slate-600 hover:text-slate-900 mb-4"
              >
                <ArrowLeftIcon className="w-5 h-5" />
                Volver a Empleados
              </Link>
              <h1 className="text-2xl lg:text-3xl font-bold text-slate-900">
                Detalle del Empleado
              </h1>
            </div>
            <button
              onClick={() => setIsEditing(!isEditing)}
              className={`mt-4 md:mt-0 inline-flex items-center gap-2 px-4 py-2.5 font-medium rounded-xl transition-colors ${
                isEditing
                  ? 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                  : 'bg-indigo-600 text-white hover:bg-indigo-700'
              }`}
            >
              <EditIcon className="w-5 h-5" />
              {isEditing ? 'Cancelar Edicion' : 'Editar Empleado'}
            </button>
          </div>

          {/* Success Message */}
          {showSuccess && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-3"
            >
              <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center">
                <CheckIcon className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <p className="font-medium text-emerald-800">Cambios guardados exitosamente</p>
              </div>
            </motion.div>
          )}

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Profile Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="lg:col-span-1"
            >
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                {/* Cover */}
                <div className="h-24 bg-gradient-to-br from-indigo-500 to-indigo-600" />

                {/* Avatar & Basic Info */}
                <div className="px-6 pb-6 -mt-12">
                  <Image
                    src={employee.avatar}
                    alt={employee.name}
                    width={96}
                    height={96}
                    className="w-24 h-24 rounded-xl object-cover ring-4 ring-white shadow-lg"
                  />
                  <h2 className="text-xl font-bold text-slate-900 mt-4">
                    {employee.name}
                  </h2>
                  <p className="text-slate-500">{employee.position}</p>
                  <span
                    className={`inline-flex mt-2 px-3 py-1 rounded-full text-sm font-medium ${
                      statusConfig[employee.status]?.color || 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {statusConfig[employee.status]?.label || employee.status}
                  </span>

                  <div className="mt-6 space-y-3">
                    <div className="flex items-center gap-3 text-sm">
                      <MailIcon className="w-5 h-5 text-slate-400" />
                      <span className="text-slate-600">{employee.email}</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <PhoneIcon className="w-5 h-5 text-slate-400" />
                      <span className="text-slate-600">{employee.phone}</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <BuildingIcon className="w-5 h-5 text-slate-400" />
                      <span className="text-slate-600">{employee.branch}</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <CalendarIcon className="w-5 h-5 text-slate-400" />
                      <span className="text-slate-600">Desde {formatDate(employee.hireDate)}</span>
                    </div>
                  </div>

                  <div className="mt-6 pt-6 border-t border-slate-100">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-500">Codigo</span>
                      <span className="font-medium text-slate-900">{employee.employeeCode}</span>
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-sm text-slate-500">Departamento</span>
                      <span className="font-medium text-slate-900">{employee.department}</span>
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-sm text-slate-500">Salario</span>
                      <span className="font-medium text-slate-900">{formatCurrency(employee.salary)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Details & Edit Form */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="lg:col-span-2 space-y-6"
            >
              {/* Edit Form */}
              {isEditing && (
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-100">
                    <h2 className="font-semibold text-slate-900">Editar Informacion</h2>
                  </div>
                  <div className="p-6 grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        Nombre Completo
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        Email
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        Telefono
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        Sucursal
                      </label>
                      <select
                        name="branchId"
                        value={formData.branchId}
                        onChange={handleChange}
                        className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                      >
                        {branches.filter(b => b.status === 'active').map(branch => (
                          <option key={branch.id} value={branch.id}>
                            {branch.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        Departamento
                      </label>
                      <select
                        name="department"
                        value={formData.department}
                        onChange={handleChange}
                        className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                      >
                        {departments.map(dept => (
                          <option key={dept} value={dept}>
                            {dept}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        Puesto
                      </label>
                      <select
                        name="position"
                        value={formData.position}
                        onChange={handleChange}
                        className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                      >
                        {positions.map(pos => (
                          <option key={pos} value={pos}>
                            {pos}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        Salario Mensual
                      </label>
                      <input
                        type="number"
                        name="salary"
                        value={formData.salary}
                        onChange={handleChange}
                        className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        Estado
                      </label>
                      <select
                        name="status"
                        value={formData.status}
                        onChange={handleChange}
                        className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                      >
                        <option value="active">Activo</option>
                        <option value="inactive">Inactivo</option>
                        <option value="vacation">Vacaciones</option>
                        <option value="leave">Permiso</option>
                      </select>
                    </div>

                    <div className="sm:col-span-2 flex justify-end gap-3 pt-4">
                      <button
                        onClick={() => setIsEditing(false)}
                        className="px-6 py-2.5 border border-slate-200 text-slate-600 font-medium rounded-lg hover:bg-slate-50 transition-colors"
                      >
                        Cancelar
                      </button>
                      <button
                        onClick={handleSave}
                        disabled={isSaving}
                        className="px-6 py-2.5 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 flex items-center gap-2"
                      >
                        {isSaving ? (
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
                  </div>
                </div>
              )}

              {/* Recent Attendance */}
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                  <h2 className="font-semibold text-slate-900 flex items-center gap-2">
                    <ClockIcon className="w-5 h-5 text-slate-400" />
                    Asistencia Reciente
                  </h2>
                  <Link
                    href="/rrhh/asistencia"
                    className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
                  >
                    Ver todo
                  </Link>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-slate-50">
                        <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase">
                          Fecha
                        </th>
                        <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase">
                          Entrada
                        </th>
                        <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase">
                          Salida
                        </th>
                        <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase">
                          Horas
                        </th>
                        <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase">
                          Estado
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {employeeAttendance.length > 0 ? (
                        employeeAttendance.map(record => (
                          <tr key={record.id} className="hover:bg-slate-50">
                            <td className="px-6 py-4 text-sm text-slate-900">
                              {formatDate(record.date)}
                            </td>
                            <td className="px-6 py-4 text-sm text-slate-600">
                              {record.checkIn || '-'}
                            </td>
                            <td className="px-6 py-4 text-sm text-slate-600">
                              {record.checkOut || '-'}
                            </td>
                            <td className="px-6 py-4 text-sm text-slate-900 font-medium">
                              {record.hoursWorked ? `${record.hoursWorked}h` : '-'}
                            </td>
                            <td className="px-6 py-4">
                              <span
                                className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${
                                  record.status === 'present'
                                    ? 'bg-emerald-100 text-emerald-700'
                                    : record.status === 'late'
                                    ? 'bg-amber-100 text-amber-700'
                                    : record.status === 'absent'
                                    ? 'bg-red-100 text-red-700'
                                    : 'bg-blue-100 text-blue-700'
                                }`}
                              >
                                {record.status === 'present'
                                  ? 'Presente'
                                  : record.status === 'late'
                                  ? 'Tarde'
                                  : record.status === 'absent'
                                  ? 'Ausente'
                                  : 'Medio dia'}
                              </span>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                            No hay registros de asistencia
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Quick Stats */}
              <div className="grid sm:grid-cols-3 gap-4">
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <p className="text-sm text-slate-500">Dias Trabajados (Mes)</p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">22</p>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <p className="text-sm text-slate-500">Horas Totales (Mes)</p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">176h</p>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <p className="text-sm text-slate-500">Antiguedad</p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">
                    {Math.floor((new Date().getTime() - new Date(employee.hireDate).getTime()) / (1000 * 60 * 60 * 24 * 30))} meses
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </main>
    </div>
  );
}
