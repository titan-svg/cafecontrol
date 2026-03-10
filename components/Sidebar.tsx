'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import {
  CoffeeIcon,
  DashboardIcon,
  ShoppingCartIcon,
  PackageIcon,
  BoxIcon,
  TruckIcon,
  UsersIcon,
  BuildingIcon,
  ChartBarIcon,
  CogIcon,
  LogoutIcon,
  MenuIcon,
  XIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  ClipboardListIcon,
  ReceiptIcon,
  CalendarIcon,
  CurrencyIcon,
} from '@/components/Icons';

interface NavItem {
  href?: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  children?: { href: string; label: string }[];
  badge?: number;
}

const navItems: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: DashboardIcon },
  {
    label: 'Compras',
    icon: ShoppingCartIcon,
    children: [
      { href: '/compras/productos', label: 'Productos' },
      { href: '/compras/proveedores', label: 'Proveedores' },
      { href: '/compras/requisiciones', label: 'Requisiciones' },
      { href: '/compras/ordenes', label: 'Órdenes de Compra' },
      { href: '/compras/recepciones', label: 'Recepciones' },
    ],
  },
  {
    label: 'Inventarios',
    icon: BoxIcon,
    children: [
      { href: '/inventarios/stock', label: 'Stock' },
      { href: '/inventarios/movimientos', label: 'Movimientos' },
      { href: '/inventarios/ajustes', label: 'Ajustes' },
    ],
  },
  {
    label: 'RRHH',
    icon: UsersIcon,
    children: [
      { href: '/rrhh/empleados', label: 'Empleados' },
      { href: '/rrhh/asistencia', label: 'Asistencia' },
      { href: '/rrhh/nomina', label: 'Nómina' },
    ],
  },
  {
    label: 'Administración',
    icon: BuildingIcon,
    children: [
      { href: '/admin/sucursales', label: 'Sucursales' },
      { href: '/admin/usuarios', label: 'Usuarios' },
      { href: '/admin/roles', label: 'Roles' },
      { href: '/admin/configuracion', label: 'Configuración' },
    ],
  },
  {
    label: 'Reportes',
    icon: ChartBarIcon,
    children: [
      { href: '/reportes/compras', label: 'Compras' },
      { href: '/reportes/inventarios', label: 'Inventarios' },
      { href: '/reportes/financieros', label: 'Financieros' },
    ],
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expandedMenus, setExpandedMenus] = useState<string[]>(['Compras']);

  if (!user) return null;

  const toggleMenu = (label: string) => {
    setExpandedMenus(prev =>
      prev.includes(label)
        ? prev.filter(l => l !== label)
        : [...prev, label]
    );
  };

  const isActive = (href: string) => pathname === href;
  const isParentActive = (children: { href: string }[]) =>
    children.some(child => pathname.startsWith(child.href));

  const roleLabels: Record<string, string> = {
    admin: 'Administrador',
    gerente: 'Gerente',
    compras: 'Compras',
    inventario: 'Inventarios',
    rrhh: 'Recursos Humanos',
  };

  const NavContent = ({ mobile = false }: { mobile?: boolean }) => (
    <>
      {/* Logo */}
      <div className="p-4 border-b border-slate-700/50">
        <Link href="/dashboard" className="flex items-center gap-3" onClick={() => mobile && setMobileMenuOpen(false)}>
          <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-xl flex items-center justify-center">
            <CoffeeIcon className="w-6 h-6 text-white" />
          </div>
          <div>
            <span className="text-lg font-bold text-white">CaféControl</span>
            <p className="text-xs text-slate-400">Sistema de Gestión</p>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map(item => (
          <div key={item.label}>
            {item.href ? (
              <Link
                href={item.href}
                onClick={() => mobile && setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-all ${
                  isActive(item.href)
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-300 hover:bg-slate-700/50 hover:text-white'
                }`}
              >
                <item.icon className="w-5 h-5" />
                {item.label}
                {item.badge && (
                  <span className="ml-auto bg-amber-500 text-white text-xs px-2 py-0.5 rounded-full">
                    {item.badge}
                  </span>
                )}
              </Link>
            ) : (
              <>
                <button
                  onClick={() => toggleMenu(item.label)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-all ${
                    item.children && isParentActive(item.children)
                      ? 'bg-slate-700/50 text-white'
                      : 'text-slate-300 hover:bg-slate-700/50 hover:text-white'
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  {item.label}
                  <ChevronDownIcon
                    className={`w-4 h-4 ml-auto transition-transform ${
                      expandedMenus.includes(item.label) ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <AnimatePresence>
                  {expandedMenus.includes(item.label) && item.children && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="ml-4 mt-1 space-y-1 border-l border-slate-700 pl-3">
                        {item.children.map(child => (
                          <Link
                            key={child.href}
                            href={child.href}
                            onClick={() => mobile && setMobileMenuOpen(false)}
                            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all ${
                              isActive(child.href)
                                ? 'bg-indigo-600 text-white'
                                : 'text-slate-400 hover:bg-slate-700/50 hover:text-white'
                            }`}
                          >
                            <ChevronRightIcon className="w-3 h-3" />
                            {child.label}
                          </Link>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </>
            )}
          </div>
        ))}
      </nav>

      {/* User Profile */}
      <div className="p-3 border-t border-slate-700/50">
        <div className="flex items-center gap-3 p-3 bg-slate-700/30 rounded-xl">
          <Image
            src={user.avatar}
            alt={user.name}
            width={40}
            height={40}
            className="w-10 h-10 rounded-full object-cover ring-2 ring-slate-600"
          />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{user.name}</p>
            <p className="text-xs text-slate-400 truncate">{roleLabels[user.role]}</p>
          </div>
          <button
            onClick={() => {
              logout();
              if (mobile) setMobileMenuOpen(false);
            }}
            className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-700 rounded-lg transition-colors"
            title="Cerrar Sesión"
          >
            <LogoutIcon className="w-5 h-5" />
          </button>
        </div>
      </div>
    </>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex fixed top-0 left-0 bottom-0 w-64 bg-slate-800 flex-col z-40">
        <NavContent />
      </aside>

      {/* Mobile Header */}
      <header className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-slate-800 z-50 flex items-center justify-between px-4 border-b border-slate-700">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="w-9 h-9 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-xl flex items-center justify-center">
            <CoffeeIcon className="w-5 h-5 text-white" />
          </div>
          <span className="text-lg font-bold text-white">CaféControl</span>
        </Link>

        <button
          onClick={() => setMobileMenuOpen(true)}
          className="p-2 text-slate-300 hover:bg-slate-700 rounded-xl"
        >
          <MenuIcon className="w-6 h-6" />
        </button>
      </header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="lg:hidden fixed inset-0 bg-black/60 z-50"
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25 }}
              className="lg:hidden fixed top-0 left-0 bottom-0 w-72 bg-slate-800 z-50 flex flex-col"
            >
              <div className="absolute top-4 right-4">
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 text-slate-400 hover:bg-slate-700 rounded-xl"
                >
                  <XIcon className="w-6 h-6" />
                </button>
              </div>
              <NavContent mobile />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
