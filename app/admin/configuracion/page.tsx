'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import Sidebar from '@/components/Sidebar';
import {
  CogIcon,
  BuildingIcon,
  BellIcon,
  LinkIcon,
  ShieldIcon,
  CheckIcon,
  UploadIcon,
  MailIcon,
} from '@/components/Icons';

type SectionId = 'general' | 'notificaciones' | 'integraciones' | 'seguridad';

interface Section {
  id: SectionId;
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
}

const sections: Section[] = [
  { id: 'general', name: 'General', icon: BuildingIcon, description: 'Informacion de la empresa y logo' },
  { id: 'notificaciones', name: 'Notificaciones', icon: BellIcon, description: 'Configurar alertas y notificaciones' },
  { id: 'integraciones', name: 'Integraciones', icon: LinkIcon, description: 'Conexiones con servicios externos' },
  { id: 'seguridad', name: 'Seguridad', icon: ShieldIcon, description: 'Politicas de seguridad y acceso' },
];

export default function ConfiguracionPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const [activeSection, setActiveSection] = useState<SectionId>('general');
  const [isSaving, setIsSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  // Form states
  const [generalForm, setGeneralForm] = useState({
    companyName: 'CafeControl S.A. de C.V.',
    rfc: 'CAF240101ABC',
    address: 'Av. Reforma 123, Col. Centro, CDMX',
    phone: '55 1234 5678',
    email: 'contacto@cafecontrol.mx',
    website: 'www.cafecontrol.mx',
  });

  const [notificationsForm, setNotificationsForm] = useState({
    emailAlerts: true,
    lowStockAlert: true,
    requisitionAlert: true,
    orderStatusAlert: true,
    dailyReport: false,
    weeklyReport: true,
  });

  const [integrationsForm, setIntegrationsForm] = useState({
    contpaqi: false,
    aspel: false,
    whatsapp: true,
    googleDrive: true,
  });

  const [securityForm, setSecurityForm] = useState({
    twoFactorAuth: false,
    sessionTimeout: '30',
    passwordExpiry: '90',
    minPasswordLength: '8',
    requireSpecialChars: true,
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

  const handleSave = async () => {
    setIsSaving(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsSaving(false);
    setSuccessMessage('Configuracion guardada correctamente');
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const renderGeneralSection = () => (
    <div className="space-y-6">
      <div className="flex items-center gap-6 p-6 bg-slate-50 rounded-xl">
        <div className="w-24 h-24 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-2xl flex items-center justify-center text-white text-3xl font-bold">
          CC
        </div>
        <div>
          <h3 className="font-semibold text-slate-900 mb-2">Logo de la Empresa</h3>
          <p className="text-sm text-slate-500 mb-3">PNG, JPG o SVG. Maximo 2MB.</p>
          <button className="inline-flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-white transition-colors">
            <UploadIcon className="w-4 h-4" />
            Subir Logo
          </button>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Nombre de la Empresa
          </label>
          <input
            type="text"
            value={generalForm.companyName}
            onChange={(e) => setGeneralForm(prev => ({ ...prev, companyName: e.target.value }))}
            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            RFC
          </label>
          <input
            type="text"
            value={generalForm.rfc}
            onChange={(e) => setGeneralForm(prev => ({ ...prev, rfc: e.target.value }))}
            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Direccion Fiscal
          </label>
          <input
            type="text"
            value={generalForm.address}
            onChange={(e) => setGeneralForm(prev => ({ ...prev, address: e.target.value }))}
            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Telefono
          </label>
          <input
            type="tel"
            value={generalForm.phone}
            onChange={(e) => setGeneralForm(prev => ({ ...prev, phone: e.target.value }))}
            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Correo Electronico
          </label>
          <input
            type="email"
            value={generalForm.email}
            onChange={(e) => setGeneralForm(prev => ({ ...prev, email: e.target.value }))}
            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Sitio Web
          </label>
          <input
            type="text"
            value={generalForm.website}
            onChange={(e) => setGeneralForm(prev => ({ ...prev, website: e.target.value }))}
            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>
    </div>
  );

  const renderNotificacionesSection = () => (
    <div className="space-y-6">
      <div>
        <h3 className="font-semibold text-slate-900 mb-4">Alertas del Sistema</h3>
        <div className="space-y-4">
          <label className="flex items-center justify-between p-4 bg-slate-50 rounded-xl cursor-pointer hover:bg-slate-100 transition-colors">
            <div className="flex items-center gap-3">
              <MailIcon className="w-5 h-5 text-slate-400" />
              <div>
                <p className="font-medium text-slate-900">Alertas por Correo</p>
                <p className="text-sm text-slate-500">Recibir notificaciones importantes por email</p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={notificationsForm.emailAlerts}
              onChange={(e) => setNotificationsForm(prev => ({ ...prev, emailAlerts: e.target.checked }))}
              className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
          </label>

          <label className="flex items-center justify-between p-4 bg-slate-50 rounded-xl cursor-pointer hover:bg-slate-100 transition-colors">
            <div>
              <p className="font-medium text-slate-900">Alerta de Stock Bajo</p>
              <p className="text-sm text-slate-500">Notificar cuando un producto llegue al minimo</p>
            </div>
            <input
              type="checkbox"
              checked={notificationsForm.lowStockAlert}
              onChange={(e) => setNotificationsForm(prev => ({ ...prev, lowStockAlert: e.target.checked }))}
              className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
          </label>

          <label className="flex items-center justify-between p-4 bg-slate-50 rounded-xl cursor-pointer hover:bg-slate-100 transition-colors">
            <div>
              <p className="font-medium text-slate-900">Nuevas Requisiciones</p>
              <p className="text-sm text-slate-500">Notificar cuando se cree una requisicion</p>
            </div>
            <input
              type="checkbox"
              checked={notificationsForm.requisitionAlert}
              onChange={(e) => setNotificationsForm(prev => ({ ...prev, requisitionAlert: e.target.checked }))}
              className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
          </label>

          <label className="flex items-center justify-between p-4 bg-slate-50 rounded-xl cursor-pointer hover:bg-slate-100 transition-colors">
            <div>
              <p className="font-medium text-slate-900">Estado de Ordenes</p>
              <p className="text-sm text-slate-500">Notificar cambios en ordenes de compra</p>
            </div>
            <input
              type="checkbox"
              checked={notificationsForm.orderStatusAlert}
              onChange={(e) => setNotificationsForm(prev => ({ ...prev, orderStatusAlert: e.target.checked }))}
              className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
          </label>
        </div>
      </div>

      <div>
        <h3 className="font-semibold text-slate-900 mb-4">Reportes Automaticos</h3>
        <div className="space-y-4">
          <label className="flex items-center justify-between p-4 bg-slate-50 rounded-xl cursor-pointer hover:bg-slate-100 transition-colors">
            <div>
              <p className="font-medium text-slate-900">Reporte Diario</p>
              <p className="text-sm text-slate-500">Resumen diario de operaciones</p>
            </div>
            <input
              type="checkbox"
              checked={notificationsForm.dailyReport}
              onChange={(e) => setNotificationsForm(prev => ({ ...prev, dailyReport: e.target.checked }))}
              className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
          </label>

          <label className="flex items-center justify-between p-4 bg-slate-50 rounded-xl cursor-pointer hover:bg-slate-100 transition-colors">
            <div>
              <p className="font-medium text-slate-900">Reporte Semanal</p>
              <p className="text-sm text-slate-500">Resumen semanal de compras e inventario</p>
            </div>
            <input
              type="checkbox"
              checked={notificationsForm.weeklyReport}
              onChange={(e) => setNotificationsForm(prev => ({ ...prev, weeklyReport: e.target.checked }))}
              className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
          </label>
        </div>
      </div>
    </div>
  );

  const renderIntegracionesSection = () => (
    <div className="space-y-6">
      <div>
        <h3 className="font-semibold text-slate-900 mb-4">Sistemas Contables</h3>
        <div className="grid md:grid-cols-2 gap-4">
          <div className={`p-6 rounded-xl border-2 ${integrationsForm.contpaqi ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 bg-white'}`}>
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center">
                <span className="text-lg font-bold text-slate-600">CP</span>
              </div>
              <input
                type="checkbox"
                checked={integrationsForm.contpaqi}
                onChange={(e) => setIntegrationsForm(prev => ({ ...prev, contpaqi: e.target.checked }))}
                className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
            </div>
            <h4 className="font-semibold text-slate-900">CONTPAQi</h4>
            <p className="text-sm text-slate-500 mt-1">Sincronizar datos contables</p>
          </div>

          <div className={`p-6 rounded-xl border-2 ${integrationsForm.aspel ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 bg-white'}`}>
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center">
                <span className="text-lg font-bold text-slate-600">AS</span>
              </div>
              <input
                type="checkbox"
                checked={integrationsForm.aspel}
                onChange={(e) => setIntegrationsForm(prev => ({ ...prev, aspel: e.target.checked }))}
                className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
            </div>
            <h4 className="font-semibold text-slate-900">ASPEL</h4>
            <p className="text-sm text-slate-500 mt-1">Exportar nomina y facturacion</p>
          </div>
        </div>
      </div>

      <div>
        <h3 className="font-semibold text-slate-900 mb-4">Comunicacion</h3>
        <div className="grid md:grid-cols-2 gap-4">
          <div className={`p-6 rounded-xl border-2 ${integrationsForm.whatsapp ? 'border-emerald-500 bg-emerald-50' : 'border-slate-200 bg-white'}`}>
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
                <span className="text-lg font-bold text-emerald-600">WA</span>
              </div>
              <input
                type="checkbox"
                checked={integrationsForm.whatsapp}
                onChange={(e) => setIntegrationsForm(prev => ({ ...prev, whatsapp: e.target.checked }))}
                className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
            </div>
            <h4 className="font-semibold text-slate-900">WhatsApp Business</h4>
            <p className="text-sm text-slate-500 mt-1">Notificaciones a proveedores</p>
            {integrationsForm.whatsapp && (
              <span className="inline-flex mt-2 px-2 py-1 bg-emerald-100 text-emerald-700 text-xs font-medium rounded-full">
                Conectado
              </span>
            )}
          </div>

          <div className={`p-6 rounded-xl border-2 ${integrationsForm.googleDrive ? 'border-blue-500 bg-blue-50' : 'border-slate-200 bg-white'}`}>
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <span className="text-lg font-bold text-blue-600">GD</span>
              </div>
              <input
                type="checkbox"
                checked={integrationsForm.googleDrive}
                onChange={(e) => setIntegrationsForm(prev => ({ ...prev, googleDrive: e.target.checked }))}
                className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
            </div>
            <h4 className="font-semibold text-slate-900">Google Drive</h4>
            <p className="text-sm text-slate-500 mt-1">Respaldo automatico de documentos</p>
            {integrationsForm.googleDrive && (
              <span className="inline-flex mt-2 px-2 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
                Conectado
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const renderSeguridadSection = () => (
    <div className="space-y-6">
      <div>
        <h3 className="font-semibold text-slate-900 mb-4">Autenticacion</h3>
        <div className="space-y-4">
          <label className="flex items-center justify-between p-4 bg-slate-50 rounded-xl cursor-pointer hover:bg-slate-100 transition-colors">
            <div>
              <p className="font-medium text-slate-900">Autenticacion de Dos Factores</p>
              <p className="text-sm text-slate-500">Requerir codigo adicional al iniciar sesion</p>
            </div>
            <input
              type="checkbox"
              checked={securityForm.twoFactorAuth}
              onChange={(e) => setSecurityForm(prev => ({ ...prev, twoFactorAuth: e.target.checked }))}
              className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
          </label>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Tiempo de Sesion (minutos)
              </label>
              <select
                value={securityForm.sessionTimeout}
                onChange={(e) => setSecurityForm(prev => ({ ...prev, sessionTimeout: e.target.value }))}
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
              >
                <option value="15">15 minutos</option>
                <option value="30">30 minutos</option>
                <option value="60">1 hora</option>
                <option value="120">2 horas</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div>
        <h3 className="font-semibold text-slate-900 mb-4">Politicas de Contrasena</h3>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Expiracion de Contrasena (dias)
            </label>
            <select
              value={securityForm.passwordExpiry}
              onChange={(e) => setSecurityForm(prev => ({ ...prev, passwordExpiry: e.target.value }))}
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
            >
              <option value="30">30 dias</option>
              <option value="60">60 dias</option>
              <option value="90">90 dias</option>
              <option value="never">Nunca</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Longitud Minima
            </label>
            <select
              value={securityForm.minPasswordLength}
              onChange={(e) => setSecurityForm(prev => ({ ...prev, minPasswordLength: e.target.value }))}
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
            >
              <option value="6">6 caracteres</option>
              <option value="8">8 caracteres</option>
              <option value="10">10 caracteres</option>
              <option value="12">12 caracteres</option>
            </select>
          </div>

          <label className="flex items-center justify-between p-4 bg-slate-50 rounded-xl cursor-pointer hover:bg-slate-100 transition-colors md:col-span-2">
            <div>
              <p className="font-medium text-slate-900">Requerir Caracteres Especiales</p>
              <p className="text-sm text-slate-500">Las contrasenas deben incluir !@#$%^&*</p>
            </div>
            <input
              type="checkbox"
              checked={securityForm.requireSpecialChars}
              onChange={(e) => setSecurityForm(prev => ({ ...prev, requireSpecialChars: e.target.checked }))}
              className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
          </label>
        </div>
      </div>
    </div>
  );

  const renderSection = () => {
    switch (activeSection) {
      case 'general':
        return renderGeneralSection();
      case 'notificaciones':
        return renderNotificacionesSection();
      case 'integraciones':
        return renderIntegracionesSection();
      case 'seguridad':
        return renderSeguridadSection();
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />

      <main className="lg:pl-64 pt-16 lg:pt-0">
        <div className="p-6 lg:p-8">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
            <div>
              <h1 className="text-2xl lg:text-3xl font-bold text-slate-900">
                Configuracion
              </h1>
              <p className="text-slate-500 mt-1">
                Ajustes del sistema y preferencias
              </p>
            </div>
          </div>

          {/* Success Message */}
          {successMessage && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-3"
            >
              <CheckIcon className="w-5 h-5 text-emerald-600" />
              <span className="text-emerald-800">{successMessage}</span>
            </motion.div>
          )}

          <div className="grid lg:grid-cols-4 gap-6">
            {/* Sidebar */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="lg:col-span-1"
            >
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                {sections.map((section) => (
                  <button
                    key={section.id}
                    onClick={() => setActiveSection(section.id)}
                    className={`w-full flex items-center gap-3 px-4 py-4 text-left transition-colors ${
                      activeSection === section.id
                        ? 'bg-indigo-50 border-l-4 border-indigo-600'
                        : 'hover:bg-slate-50 border-l-4 border-transparent'
                    }`}
                  >
                    <section.icon className={`w-5 h-5 ${
                      activeSection === section.id ? 'text-indigo-600' : 'text-slate-400'
                    }`} />
                    <div>
                      <p className={`font-medium ${
                        activeSection === section.id ? 'text-indigo-600' : 'text-slate-900'
                      }`}>
                        {section.name}
                      </p>
                      <p className="text-xs text-slate-500">{section.description}</p>
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>

            {/* Content */}
            <motion.div
              key={activeSection}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="lg:col-span-3"
            >
              <div className="bg-white rounded-xl border border-slate-200 p-6">
                <div className="flex items-center justify-between mb-6 pb-6 border-b border-slate-100">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                      {sections.find(s => s.id === activeSection)?.icon && (
                        <span className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center">
                          {(() => {
                            const Icon = sections.find(s => s.id === activeSection)?.icon;
                            return Icon ? <Icon className="w-5 h-5 text-indigo-600" /> : null;
                          })()}
                        </span>
                      )}
                      {sections.find(s => s.id === activeSection)?.name}
                    </h2>
                    <p className="text-sm text-slate-500 mt-1">
                      {sections.find(s => s.id === activeSection)?.description}
                    </p>
                  </div>
                </div>

                {renderSection()}

                <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-end gap-4">
                  <button className="px-6 py-2.5 border border-slate-200 text-slate-700 rounded-xl font-medium hover:bg-slate-50 transition-colors">
                    Cancelar
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={isSaving}
                    className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-xl font-medium transition-colors disabled:opacity-50"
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
            </motion.div>
          </div>
        </div>
      </main>
    </div>
  );
}
