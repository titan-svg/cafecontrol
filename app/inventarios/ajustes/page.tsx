'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import Sidebar from '@/components/Sidebar';
import {
  BoxIcon,
  SearchIcon,
  BuildingIcon,
  PlusIcon,
  CheckIcon,
  XIcon,
  ExclamationIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  RefreshIcon,
  ChevronDownIcon,
  PackageIcon,
  ClockIcon,
  UserIcon,
} from '@/components/Icons';
import {
  inventory,
  branches,
  products,
  inventoryMovements,
  InventoryItem,
  Product,
  formatDateTime,
} from '@/lib/data';

interface AdjustmentForm {
  productId: string;
  branchId: string;
  adjustmentType: 'add' | 'subtract';
  quantity: number;
  reason: string;
}

export default function AjustesPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [selectedInventory, setSelectedInventory] = useState<InventoryItem | null>(null);
  const [form, setForm] = useState<AdjustmentForm>({
    productId: '',
    branchId: '',
    adjustmentType: 'add',
    quantity: 0,
    reason: '',
  });
  const [searchTerm, setSearchTerm] = useState('');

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

  // Get recent adjustments from movements
  const recentAdjustments = inventoryMovements
    .filter(m => m.type === 'ajuste')
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  // Filter products for dropdown
  const availableProducts = products.filter(p =>
    p.status === 'active' &&
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Get inventory item based on selection
  const updateSelectedInventory = (productId: string, branchId: string) => {
    const item = inventory.find(i => i.productId === productId && i.branchId === branchId);
    setSelectedInventory(item || null);
  };

  const handleProductChange = (productId: string) => {
    setForm(prev => ({ ...prev, productId }));
    if (form.branchId) {
      updateSelectedInventory(productId, form.branchId);
    }
  };

  const handleBranchChange = (branchId: string) => {
    setForm(prev => ({ ...prev, branchId }));
    if (form.productId) {
      updateSelectedInventory(form.productId, branchId);
    }
  };

  const calculateNewStock = () => {
    if (!selectedInventory) return 0;
    if (form.adjustmentType === 'add') {
      return selectedInventory.quantity + form.quantity;
    }
    return Math.max(0, selectedInventory.quantity - form.quantity);
  };

  const handleSubmit = () => {
    if (!form.productId || !form.branchId || form.quantity <= 0 || !form.reason) {
      return;
    }
    setShowConfirmation(true);
  };

  const confirmAdjustment = () => {
    // In a real app, this would make an API call
    console.log('Adjustment submitted:', {
      ...form,
      previousStock: selectedInventory?.quantity,
      newStock: calculateNewStock(),
      createdBy: user?.name,
      createdAt: new Date().toISOString(),
    });

    // Reset form
    setForm({
      productId: '',
      branchId: '',
      adjustmentType: 'add',
      quantity: 0,
      reason: '',
    });
    setSelectedInventory(null);
    setShowConfirmation(false);
    setShowForm(false);
  };

  const reasons = [
    'Conteo fisico - Diferencia encontrada',
    'Producto danado',
    'Producto caducado',
    'Error en registro anterior',
    'Merma operativa',
    'Devolucion a proveedor',
    'Robo o perdida',
    'Correccion de inventario inicial',
    'Otro',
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
                Ajustes de Inventario
              </h1>
              <p className="text-slate-500 mt-1">
                Realiza ajustes de stock por conteo, danos, mermas u otros motivos
              </p>
            </div>
            <div className="flex items-center gap-3 mt-4 md:mt-0">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowForm(true)}
                className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors font-medium"
              >
                <PlusIcon className="w-5 h-5" />
                Nuevo Ajuste
              </motion.button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-xl border border-slate-200 p-6"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center">
                  <RefreshIcon className="w-6 h-6 text-amber-600" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-slate-900">{recentAdjustments.length}</p>
                  <p className="text-sm text-slate-500">Ajustes Totales</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white rounded-xl border border-slate-200 p-6"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center">
                  <ArrowUpIcon className="w-6 h-6 text-emerald-600" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-emerald-600">
                    {recentAdjustments.filter(a => a.quantity > 0).length}
                  </p>
                  <p className="text-sm text-slate-500">Ajustes Positivos</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-xl border border-slate-200 p-6"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center">
                  <ArrowDownIcon className="w-6 h-6 text-red-600" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-red-600">
                    {recentAdjustments.filter(a => a.quantity < 0).length}
                  </p>
                  <p className="text-sm text-slate-500">Ajustes Negativos</p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Recent Adjustments */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-xl border border-slate-200 overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-slate-100">
              <h2 className="font-semibold text-slate-900">Ajustes Recientes</h2>
            </div>

            {recentAdjustments.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {recentAdjustments.map((adjustment, index) => (
                  <motion.div
                    key={adjustment.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="px-6 py-4 hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        adjustment.quantity > 0 ? 'bg-emerald-100' : 'bg-red-100'
                      }`}>
                        {adjustment.quantity > 0 ? (
                          <ArrowUpIcon className="w-5 h-5 text-emerald-600" />
                        ) : (
                          <ArrowDownIcon className="w-5 h-5 text-red-600" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-slate-900">{adjustment.productName}</p>
                        <p className="text-sm text-slate-500">{adjustment.branch}</p>
                      </div>
                      <div className="text-right">
                        <p className={`font-semibold ${
                          adjustment.quantity > 0 ? 'text-emerald-600' : 'text-red-600'
                        }`}>
                          {adjustment.quantity > 0 ? '+' : ''}{adjustment.quantity}
                        </p>
                        <p className="text-xs text-slate-500">
                          {adjustment.previousStock} → {adjustment.newStock}
                        </p>
                      </div>
                      <div className="hidden md:block text-right min-w-[200px]">
                        <p className="text-sm text-slate-600">{adjustment.reason}</p>
                        <div className="flex items-center justify-end gap-2 mt-1">
                          <UserIcon className="w-3 h-3 text-slate-400" />
                          <span className="text-xs text-slate-500">{adjustment.createdBy}</span>
                          <span className="text-xs text-slate-400">|</span>
                          <ClockIcon className="w-3 h-3 text-slate-400" />
                          <span className="text-xs text-slate-500">
                            {formatDateTime(adjustment.createdAt)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <BoxIcon className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-500">No hay ajustes registrados</p>
              </div>
            )}
          </motion.div>

          {/* New Adjustment Form Modal */}
          <AnimatePresence>
            {showForm && (
              <>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 bg-black/50 z-50"
                  onClick={() => setShowForm(false)}
                />
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 20 }}
                  className="fixed inset-x-4 top-[10%] md:inset-auto md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-full md:max-w-lg bg-white rounded-2xl shadow-xl z-50 max-h-[80vh] overflow-y-auto"
                >
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="text-xl font-bold text-slate-900">Nuevo Ajuste de Inventario</h2>
                      <button
                        onClick={() => setShowForm(false)}
                        className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                      >
                        <XIcon className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="space-y-4">
                      {/* Branch Select */}
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                          Sucursal *
                        </label>
                        <div className="relative">
                          <BuildingIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                          <select
                            value={form.branchId}
                            onChange={(e) => handleBranchChange(e.target.value)}
                            className="w-full pl-10 pr-10 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent appearance-none bg-white"
                          >
                            <option value="">Seleccionar sucursal</option>
                            {branches.filter(b => b.status === 'active').map(branch => (
                              <option key={branch.id} value={branch.id}>{branch.name}</option>
                            ))}
                          </select>
                          <ChevronDownIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
                        </div>
                      </div>

                      {/* Product Select */}
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                          Producto *
                        </label>
                        <div className="relative">
                          <PackageIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                          <select
                            value={form.productId}
                            onChange={(e) => handleProductChange(e.target.value)}
                            className="w-full pl-10 pr-10 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent appearance-none bg-white"
                          >
                            <option value="">Seleccionar producto</option>
                            {availableProducts.map(product => (
                              <option key={product.id} value={product.id}>
                                {product.name} ({product.sku})
                              </option>
                            ))}
                          </select>
                          <ChevronDownIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
                        </div>
                      </div>

                      {/* Current Stock Display */}
                      {selectedInventory && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          className="bg-slate-50 rounded-lg p-4"
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm text-slate-500">Stock Actual</p>
                              <p className="text-2xl font-bold text-slate-900">
                                {selectedInventory.quantity} <span className="text-sm font-normal text-slate-500">{selectedInventory.unit}</span>
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm text-slate-500">Min / Max</p>
                              <p className="text-sm text-slate-600">
                                {selectedInventory.minStock} / {selectedInventory.maxStock}
                              </p>
                            </div>
                          </div>
                        </motion.div>
                      )}

                      {!selectedInventory && form.productId && form.branchId && (
                        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                          <div className="flex items-center gap-2">
                            <ExclamationIcon className="w-5 h-5 text-amber-600" />
                            <p className="text-sm text-amber-700">
                              Este producto no tiene inventario registrado en la sucursal seleccionada
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Adjustment Type */}
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          Tipo de Ajuste *
                        </label>
                        <div className="flex gap-3">
                          <button
                            type="button"
                            onClick={() => setForm(prev => ({ ...prev, adjustmentType: 'add' }))}
                            className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 transition-all ${
                              form.adjustmentType === 'add'
                                ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                                : 'border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            <ArrowUpIcon className="w-5 h-5" />
                            Agregar Stock
                          </button>
                          <button
                            type="button"
                            onClick={() => setForm(prev => ({ ...prev, adjustmentType: 'subtract' }))}
                            className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 transition-all ${
                              form.adjustmentType === 'subtract'
                                ? 'border-red-500 bg-red-50 text-red-700'
                                : 'border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            <ArrowDownIcon className="w-5 h-5" />
                            Restar Stock
                          </button>
                        </div>
                      </div>

                      {/* Quantity */}
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                          Cantidad *
                        </label>
                        <input
                          type="number"
                          min="1"
                          value={form.quantity || ''}
                          onChange={(e) => setForm(prev => ({ ...prev, quantity: parseInt(e.target.value) || 0 }))}
                          placeholder="Ingresa la cantidad"
                          className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        />
                      </div>

                      {/* New Stock Preview */}
                      {selectedInventory && form.quantity > 0 && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className={`rounded-lg p-4 ${
                            form.adjustmentType === 'add' ? 'bg-emerald-50' : 'bg-red-50'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm text-slate-500">Nuevo Stock</p>
                              <p className={`text-2xl font-bold ${
                                form.adjustmentType === 'add' ? 'text-emerald-600' : 'text-red-600'
                              }`}>
                                {calculateNewStock()} <span className="text-sm font-normal text-slate-500">{selectedInventory.unit}</span>
                              </p>
                            </div>
                            <div className={`text-2xl font-bold ${
                              form.adjustmentType === 'add' ? 'text-emerald-600' : 'text-red-600'
                            }`}>
                              {form.adjustmentType === 'add' ? '+' : '-'}{form.quantity}
                            </div>
                          </div>
                        </motion.div>
                      )}

                      {/* Reason */}
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                          Motivo del Ajuste *
                        </label>
                        <div className="relative">
                          <select
                            value={form.reason}
                            onChange={(e) => setForm(prev => ({ ...prev, reason: e.target.value }))}
                            className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent appearance-none bg-white"
                          >
                            <option value="">Seleccionar motivo</option>
                            {reasons.map(reason => (
                              <option key={reason} value={reason}>{reason}</option>
                            ))}
                          </select>
                          <ChevronDownIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-3 pt-4">
                        <button
                          type="button"
                          onClick={() => setShowForm(false)}
                          className="flex-1 px-4 py-2.5 border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors font-medium"
                        >
                          Cancelar
                        </button>
                        <button
                          type="button"
                          onClick={handleSubmit}
                          disabled={!form.productId || !form.branchId || form.quantity <= 0 || !form.reason || !selectedInventory}
                          className="flex-1 px-4 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Continuar
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>

          {/* Confirmation Modal */}
          <AnimatePresence>
            {showConfirmation && selectedInventory && (
              <>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 bg-black/50 z-50"
                  onClick={() => setShowConfirmation(false)}
                />
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 20 }}
                  className="fixed inset-x-4 top-[20%] md:inset-auto md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-full md:max-w-md bg-white rounded-2xl shadow-xl z-50"
                >
                  <div className="p-6">
                    <div className="flex items-center gap-3 mb-6">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                        form.adjustmentType === 'add' ? 'bg-emerald-100' : 'bg-amber-100'
                      }`}>
                        <ExclamationIcon className={`w-6 h-6 ${
                          form.adjustmentType === 'add' ? 'text-emerald-600' : 'text-amber-600'
                        }`} />
                      </div>
                      <div>
                        <h2 className="text-xl font-bold text-slate-900">Confirmar Ajuste</h2>
                        <p className="text-sm text-slate-500">Esta accion no se puede deshacer</p>
                      </div>
                    </div>

                    <div className="bg-slate-50 rounded-xl p-4 mb-6 space-y-3">
                      <div className="flex justify-between">
                        <span className="text-sm text-slate-500">Producto:</span>
                        <span className="text-sm font-medium text-slate-900">
                          {products.find(p => p.id === form.productId)?.name}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-slate-500">Sucursal:</span>
                        <span className="text-sm font-medium text-slate-900">
                          {branches.find(b => b.id === form.branchId)?.name}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-slate-500">Stock Actual:</span>
                        <span className="text-sm font-medium text-slate-900">
                          {selectedInventory.quantity} {selectedInventory.unit}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-slate-500">Ajuste:</span>
                        <span className={`text-sm font-bold ${
                          form.adjustmentType === 'add' ? 'text-emerald-600' : 'text-red-600'
                        }`}>
                          {form.adjustmentType === 'add' ? '+' : '-'}{form.quantity}
                        </span>
                      </div>
                      <div className="border-t border-slate-200 pt-3 flex justify-between">
                        <span className="text-sm font-medium text-slate-700">Nuevo Stock:</span>
                        <span className="text-lg font-bold text-indigo-600">
                          {calculateNewStock()} {selectedInventory.unit}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-slate-500">Motivo:</span>
                        <span className="text-sm text-slate-900">{form.reason}</span>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <button
                        onClick={() => setShowConfirmation(false)}
                        className="flex-1 px-4 py-2.5 border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors font-medium"
                      >
                        Cancelar
                      </button>
                      <button
                        onClick={confirmAdjustment}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
                      >
                        <CheckIcon className="w-5 h-5" />
                        Confirmar Ajuste
                      </button>
                    </div>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
