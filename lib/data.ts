// CaféControl Mock Data

export type UserRole = 'admin' | 'gerente' | 'compras' | 'inventario' | 'rrhh';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
  branch?: string;
  createdAt: string;
}

export interface Branch {
  id: string;
  name: string;
  code: string;
  address: string;
  phone: string;
  manager: string;
  status: 'active' | 'inactive';
  employees: number;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  productCount: number;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  description: string;
  category: string;
  unit: string;
  price: number;
  cost: number;
  stock: number;
  minStock: number;
  supplier: string;
  image: string;
  status: 'active' | 'inactive' | 'low_stock';
  createdAt: string;
}

export interface Supplier {
  id: string;
  name: string;
  contactName: string;
  email: string;
  phone: string;
  address: string;
  rfc: string;
  paymentTerms: string;
  category: string;
  rating: number;
  status: 'active' | 'inactive';
  totalOrders: number;
  totalAmount: number;
  createdAt: string;
}

export interface Requisition {
  id: string;
  code: string;
  branch: string;
  branchId: string;
  requestedBy: string;
  items: RequisitionItem[];
  status: 'pending' | 'approved' | 'rejected' | 'converted';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  notes: string;
  createdAt: string;
  approvedAt?: string;
  approvedBy?: string;
}

export interface RequisitionItem {
  productId: string;
  productName: string;
  quantity: number;
  unit: string;
  estimatedCost: number;
}

export interface PurchaseOrder {
  id: string;
  code: string;
  supplierId: string;
  supplierName: string;
  branch: string;
  branchId: string;
  items: PurchaseOrderItem[];
  subtotal: number;
  tax: number;
  total: number;
  status: 'draft' | 'sent' | 'confirmed' | 'partial' | 'received' | 'cancelled';
  paymentStatus: 'pending' | 'partial' | 'paid';
  expectedDate: string;
  receivedDate?: string;
  notes: string;
  createdBy: string;
  createdAt: string;
}

export interface PurchaseOrderItem {
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  receivedQty: number;
  unit: string;
  unitPrice: number;
  total: number;
}

export interface Receipt {
  id: string;
  code: string;
  purchaseOrderId: string;
  purchaseOrderCode: string;
  supplierId: string;
  supplierName: string;
  branch: string;
  branchId: string;
  items: ReceiptItem[];
  total: number;
  status: 'pending' | 'inspecting' | 'accepted' | 'partial' | 'rejected';
  receivedBy: string;
  notes: string;
  receivedAt: string;
}

export interface ReceiptItem {
  productId: string;
  productName: string;
  orderedQty: number;
  receivedQty: number;
  acceptedQty: number;
  rejectedQty: number;
  unit: string;
  unitPrice: number;
  reason?: string;
}

export interface InventoryItem {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  branch: string;
  branchId: string;
  quantity: number;
  minStock: number;
  maxStock: number;
  unit: string;
  lastUpdated: string;
  status: 'normal' | 'low' | 'critical' | 'overstock';
}

export interface InventoryMovement {
  id: string;
  productId: string;
  productName: string;
  branch: string;
  type: 'entrada' | 'salida' | 'ajuste' | 'transferencia';
  quantity: number;
  previousStock: number;
  newStock: number;
  reference: string;
  reason: string;
  createdBy: string;
  createdAt: string;
}

export interface Employee {
  id: string;
  employeeCode: string;
  name: string;
  email: string;
  phone: string;
  position: string;
  department: string;
  branch: string;
  branchId: string;
  hireDate: string;
  salary: number;
  status: 'active' | 'inactive' | 'vacation' | 'leave';
  avatar: string;
}

export interface Attendance {
  id: string;
  employeeId: string;
  employeeName: string;
  branch: string;
  date: string;
  checkIn: string;
  checkOut?: string;
  hoursWorked?: number;
  status: 'present' | 'late' | 'absent' | 'half_day';
  notes?: string;
}

// Current user
export const currentUser: User = {
  id: '1',
  name: 'Carlos Rodríguez',
  email: 'carlos@cafecontrol.mx',
  role: 'admin',
  avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
  createdAt: '2024-01-15',
};

// Branches
export const branches: Branch[] = [
  {
    id: '1',
    name: 'Escuela Primaria Benito Juárez',
    code: 'SUC-001',
    address: 'Av. Reforma 234, Col. Centro, CDMX',
    phone: '55 1234 5678',
    manager: 'María García',
    status: 'active',
    employees: 8,
    createdAt: '2023-08-15',
  },
  {
    id: '2',
    name: 'Secundaria Técnica #45',
    code: 'SUC-002',
    address: 'Calle Hidalgo 567, Col. Norte, CDMX',
    phone: '55 2345 6789',
    manager: 'Roberto Sánchez',
    status: 'active',
    employees: 12,
    createdAt: '2023-09-20',
  },
  {
    id: '3',
    name: 'Preparatoria #8',
    code: 'SUC-003',
    address: 'Blvd. Universidad 890, Col. Sur, CDMX',
    phone: '55 3456 7890',
    manager: 'Ana Martínez',
    status: 'active',
    employees: 10,
    createdAt: '2024-01-10',
  },
  {
    id: '4',
    name: 'Colegio Montessori',
    code: 'SUC-004',
    address: 'Calle Pino 123, Col. Jardines, Guadalajara',
    phone: '33 4567 8901',
    manager: 'Luis Hernández',
    status: 'active',
    employees: 6,
    createdAt: '2024-03-05',
  },
  {
    id: '5',
    name: 'Instituto Tecnológico Regional',
    code: 'SUC-005',
    address: 'Av. Tecnología 456, Monterrey',
    phone: '81 5678 9012',
    manager: 'Patricia López',
    status: 'inactive',
    employees: 0,
    createdAt: '2024-06-15',
  },
];

// Categories
export const categories: Category[] = [
  { id: '1', name: 'Bebidas', description: 'Refrescos, jugos, agua', productCount: 45 },
  { id: '2', name: 'Snacks', description: 'Botanas, frituras, dulces', productCount: 78 },
  { id: '3', name: 'Lácteos', description: 'Leche, yogurt, queso', productCount: 23 },
  { id: '4', name: 'Panadería', description: 'Pan, galletas, pasteles', productCount: 34 },
  { id: '5', name: 'Frutas y Verduras', description: 'Productos frescos', productCount: 56 },
  { id: '6', name: 'Abarrotes', description: 'Productos básicos', productCount: 89 },
  { id: '7', name: 'Carnes y Embutidos', description: 'Proteínas', productCount: 28 },
  { id: '8', name: 'Limpieza', description: 'Productos de limpieza', productCount: 32 },
];

// Products
export const products: Product[] = [
  {
    id: '1',
    sku: 'BEB-001',
    name: 'Agua Natural 500ml',
    description: 'Agua purificada embotellada',
    category: 'Bebidas',
    unit: 'Pieza',
    price: 12.00,
    cost: 6.50,
    stock: 450,
    minStock: 100,
    supplier: 'Distribuidora del Centro',
    image: 'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=200',
    status: 'active',
    createdAt: '2024-01-15',
  },
  {
    id: '2',
    sku: 'BEB-002',
    name: 'Jugo de Naranja 1L',
    description: 'Jugo natural de naranja',
    category: 'Bebidas',
    unit: 'Pieza',
    price: 28.00,
    cost: 18.00,
    stock: 85,
    minStock: 50,
    supplier: 'Jugos Naturales SA',
    image: 'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=200',
    status: 'active',
    createdAt: '2024-01-15',
  },
  {
    id: '3',
    sku: 'SNK-001',
    name: 'Papas Fritas 45g',
    description: 'Botana de papa natural',
    category: 'Snacks',
    unit: 'Pieza',
    price: 18.00,
    cost: 10.00,
    stock: 320,
    minStock: 80,
    supplier: 'Snacks México',
    image: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=200',
    status: 'active',
    createdAt: '2024-01-20',
  },
  {
    id: '4',
    sku: 'LAC-001',
    name: 'Yogurt Natural 1kg',
    description: 'Yogurt natural sin azúcar',
    category: 'Lácteos',
    unit: 'Pieza',
    price: 45.00,
    cost: 32.00,
    stock: 35,
    minStock: 40,
    supplier: 'Lácteos Premium',
    image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=200',
    status: 'low_stock',
    createdAt: '2024-02-01',
  },
  {
    id: '5',
    sku: 'PAN-001',
    name: 'Pan Integral',
    description: 'Pan de caja integral',
    category: 'Panadería',
    unit: 'Pieza',
    price: 38.00,
    cost: 24.00,
    stock: 28,
    minStock: 30,
    supplier: 'Panadería La Espiga',
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=200',
    status: 'low_stock',
    createdAt: '2024-02-05',
  },
  {
    id: '6',
    sku: 'FRU-001',
    name: 'Manzana Roja',
    description: 'Manzana roja fresca por kg',
    category: 'Frutas y Verduras',
    unit: 'Kg',
    price: 45.00,
    cost: 28.00,
    stock: 120,
    minStock: 50,
    supplier: 'Central de Abastos',
    image: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=200',
    status: 'active',
    createdAt: '2024-02-10',
  },
  {
    id: '7',
    sku: 'ABA-001',
    name: 'Arroz Blanco 1kg',
    description: 'Arroz grano largo',
    category: 'Abarrotes',
    unit: 'Pieza',
    price: 32.00,
    cost: 22.00,
    stock: 200,
    minStock: 60,
    supplier: 'Abarrotes Mayoreo',
    image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=200',
    status: 'active',
    createdAt: '2024-02-15',
  },
  {
    id: '8',
    sku: 'CAR-001',
    name: 'Pechuga de Pollo',
    description: 'Pechuga de pollo fresca por kg',
    category: 'Carnes y Embutidos',
    unit: 'Kg',
    price: 125.00,
    cost: 89.00,
    stock: 45,
    minStock: 20,
    supplier: 'Carnes Selectas',
    image: 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=200',
    status: 'active',
    createdAt: '2024-02-20',
  },
];

// Suppliers
export const suppliers: Supplier[] = [
  {
    id: '1',
    name: 'Distribuidora del Centro',
    contactName: 'Juan Pérez',
    email: 'ventas@distcentro.mx',
    phone: '55 1111 2222',
    address: 'Calle Industrial 123, CDMX',
    rfc: 'DCE980101ABC',
    paymentTerms: '30 días',
    category: 'Bebidas',
    rating: 4.5,
    status: 'active',
    totalOrders: 156,
    totalAmount: 485000,
    createdAt: '2023-06-15',
  },
  {
    id: '2',
    name: 'Snacks México',
    contactName: 'Laura González',
    email: 'pedidos@snacksmx.com',
    phone: '55 2222 3333',
    address: 'Av. Comercio 456, Estado de México',
    rfc: 'SMX010203XYZ',
    paymentTerms: '15 días',
    category: 'Snacks',
    rating: 4.8,
    status: 'active',
    totalOrders: 89,
    totalAmount: 234500,
    createdAt: '2023-07-20',
  },
  {
    id: '3',
    name: 'Lácteos Premium',
    contactName: 'Miguel Ángel Ruiz',
    email: 'contacto@lacteospremium.mx',
    phone: '55 3333 4444',
    address: 'Carretera Querétaro km 45',
    rfc: 'LPR150505DEF',
    paymentTerms: '7 días',
    category: 'Lácteos',
    rating: 4.2,
    status: 'active',
    totalOrders: 67,
    totalAmount: 189000,
    createdAt: '2023-08-10',
  },
  {
    id: '4',
    name: 'Central de Abastos',
    contactName: 'Rosa Méndez',
    email: 'rosa@centralabastos.mx',
    phone: '55 4444 5555',
    address: 'Central de Abastos Local 234',
    rfc: 'CAB200101GHI',
    paymentTerms: 'Contado',
    category: 'Frutas y Verduras',
    rating: 4.0,
    status: 'active',
    totalOrders: 234,
    totalAmount: 567000,
    createdAt: '2023-05-01',
  },
  {
    id: '5',
    name: 'Panadería La Espiga',
    contactName: 'Fernando Ortiz',
    email: 'pedidos@laespiga.mx',
    phone: '55 5555 6666',
    address: 'Calle Panaderos 78, CDMX',
    rfc: 'PLE180808JKL',
    paymentTerms: '15 días',
    category: 'Panadería',
    rating: 4.7,
    status: 'active',
    totalOrders: 45,
    totalAmount: 98000,
    createdAt: '2024-01-05',
  },
];

// Requisitions
export const requisitions: Requisition[] = [
  {
    id: '1',
    code: 'REQ-2024-001',
    branch: 'Escuela Primaria Benito Juárez',
    branchId: '1',
    requestedBy: 'María García',
    items: [
      { productId: '1', productName: 'Agua Natural 500ml', quantity: 100, unit: 'Pieza', estimatedCost: 650 },
      { productId: '3', productName: 'Papas Fritas 45g', quantity: 50, unit: 'Pieza', estimatedCost: 500 },
    ],
    status: 'pending',
    priority: 'medium',
    notes: 'Para la semana del festival escolar',
    createdAt: '2024-03-08',
  },
  {
    id: '2',
    code: 'REQ-2024-002',
    branch: 'Secundaria Técnica #45',
    branchId: '2',
    requestedBy: 'Roberto Sánchez',
    items: [
      { productId: '4', productName: 'Yogurt Natural 1kg', quantity: 30, unit: 'Pieza', estimatedCost: 960 },
      { productId: '6', productName: 'Manzana Roja', quantity: 25, unit: 'Kg', estimatedCost: 700 },
    ],
    status: 'approved',
    priority: 'high',
    notes: 'Stock bajo, urgente',
    createdAt: '2024-03-07',
    approvedAt: '2024-03-07',
    approvedBy: 'Carlos Rodríguez',
  },
  {
    id: '3',
    code: 'REQ-2024-003',
    branch: 'Preparatoria #8',
    branchId: '3',
    requestedBy: 'Ana Martínez',
    items: [
      { productId: '2', productName: 'Jugo de Naranja 1L', quantity: 40, unit: 'Pieza', estimatedCost: 720 },
      { productId: '5', productName: 'Pan Integral', quantity: 20, unit: 'Pieza', estimatedCost: 480 },
      { productId: '8', productName: 'Pechuga de Pollo', quantity: 15, unit: 'Kg', estimatedCost: 1335 },
    ],
    status: 'converted',
    priority: 'medium',
    notes: 'Reposición semanal',
    createdAt: '2024-03-05',
    approvedAt: '2024-03-05',
    approvedBy: 'Carlos Rodríguez',
  },
];

// Purchase Orders
export const purchaseOrders: PurchaseOrder[] = [
  {
    id: '1',
    code: 'OC-2024-001',
    supplierId: '1',
    supplierName: 'Distribuidora del Centro',
    branch: 'Escuela Primaria Benito Juárez',
    branchId: '1',
    items: [
      { productId: '1', productName: 'Agua Natural 500ml', sku: 'BEB-001', quantity: 200, receivedQty: 200, unit: 'Pieza', unitPrice: 6.50, total: 1300 },
      { productId: '2', productName: 'Jugo de Naranja 1L', sku: 'BEB-002', quantity: 50, receivedQty: 50, unit: 'Pieza', unitPrice: 18.00, total: 900 },
    ],
    subtotal: 2200,
    tax: 352,
    total: 2552,
    status: 'received',
    paymentStatus: 'paid',
    expectedDate: '2024-03-05',
    receivedDate: '2024-03-05',
    notes: 'Entrega completa',
    createdBy: 'Carlos Rodríguez',
    createdAt: '2024-03-01',
  },
  {
    id: '2',
    code: 'OC-2024-002',
    supplierId: '2',
    supplierName: 'Snacks México',
    branch: 'Secundaria Técnica #45',
    branchId: '2',
    items: [
      { productId: '3', productName: 'Papas Fritas 45g', sku: 'SNK-001', quantity: 150, receivedQty: 100, unit: 'Pieza', unitPrice: 10.00, total: 1500 },
    ],
    subtotal: 1500,
    tax: 240,
    total: 1740,
    status: 'partial',
    paymentStatus: 'pending',
    expectedDate: '2024-03-10',
    notes: 'Entrega parcial, pendiente 50 piezas',
    createdBy: 'Carlos Rodríguez',
    createdAt: '2024-03-06',
  },
  {
    id: '3',
    code: 'OC-2024-003',
    supplierId: '3',
    supplierName: 'Lácteos Premium',
    branch: 'Preparatoria #8',
    branchId: '3',
    items: [
      { productId: '4', productName: 'Yogurt Natural 1kg', sku: 'LAC-001', quantity: 40, receivedQty: 0, unit: 'Pieza', unitPrice: 32.00, total: 1280 },
    ],
    subtotal: 1280,
    tax: 204.80,
    total: 1484.80,
    status: 'confirmed',
    paymentStatus: 'pending',
    expectedDate: '2024-03-12',
    notes: 'Confirmar temperatura de envío',
    createdBy: 'Carlos Rodríguez',
    createdAt: '2024-03-08',
  },
  {
    id: '4',
    code: 'OC-2024-004',
    supplierId: '4',
    supplierName: 'Central de Abastos',
    branch: 'Colegio Montessori',
    branchId: '4',
    items: [
      { productId: '6', productName: 'Manzana Roja', sku: 'FRU-001', quantity: 30, receivedQty: 0, unit: 'Kg', unitPrice: 28.00, total: 840 },
    ],
    subtotal: 840,
    tax: 134.40,
    total: 974.40,
    status: 'sent',
    paymentStatus: 'pending',
    expectedDate: '2024-03-11',
    notes: '',
    createdBy: 'Carlos Rodríguez',
    createdAt: '2024-03-09',
  },
];

// Receipts
export const receipts: Receipt[] = [
  {
    id: '1',
    code: 'REC-2024-001',
    purchaseOrderId: '1',
    purchaseOrderCode: 'OC-2024-001',
    supplierId: '1',
    supplierName: 'Distribuidora del Centro',
    branch: 'Escuela Primaria Benito Juárez',
    branchId: '1',
    items: [
      { productId: '1', productName: 'Agua Natural 500ml', orderedQty: 200, receivedQty: 200, acceptedQty: 200, rejectedQty: 0, unit: 'Pieza', unitPrice: 6.50 },
      { productId: '2', productName: 'Jugo de Naranja 1L', orderedQty: 50, receivedQty: 50, acceptedQty: 48, rejectedQty: 2, unit: 'Pieza', unitPrice: 18.00, reason: 'Fecha próxima a caducar' },
    ],
    total: 2516,
    status: 'accepted',
    receivedBy: 'María García',
    notes: 'Se rechazaron 2 jugos por fecha de caducidad',
    receivedAt: '2024-03-05T10:30:00',
  },
  {
    id: '2',
    code: 'REC-2024-002',
    purchaseOrderId: '2',
    purchaseOrderCode: 'OC-2024-002',
    supplierId: '2',
    supplierName: 'Snacks México',
    branch: 'Secundaria Técnica #45',
    branchId: '2',
    items: [
      { productId: '3', productName: 'Papas Fritas 45g', orderedQty: 150, receivedQty: 100, acceptedQty: 100, rejectedQty: 0, unit: 'Pieza', unitPrice: 10.00 },
    ],
    total: 1000,
    status: 'partial',
    receivedBy: 'Roberto Sánchez',
    notes: 'Entrega parcial, quedan 50 piezas pendientes',
    receivedAt: '2024-03-08T14:15:00',
  },
];

// Inventory
export const inventory: InventoryItem[] = [
  { id: '1', productId: '1', productName: 'Agua Natural 500ml', sku: 'BEB-001', branch: 'Escuela Primaria Benito Juárez', branchId: '1', quantity: 180, minStock: 50, maxStock: 300, unit: 'Pieza', lastUpdated: '2024-03-09', status: 'normal' },
  { id: '2', productId: '1', productName: 'Agua Natural 500ml', sku: 'BEB-001', branch: 'Secundaria Técnica #45', branchId: '2', quantity: 120, minStock: 50, maxStock: 300, unit: 'Pieza', lastUpdated: '2024-03-09', status: 'normal' },
  { id: '3', productId: '2', productName: 'Jugo de Naranja 1L', sku: 'BEB-002', branch: 'Escuela Primaria Benito Juárez', branchId: '1', quantity: 35, minStock: 30, maxStock: 100, unit: 'Pieza', lastUpdated: '2024-03-08', status: 'normal' },
  { id: '4', productId: '3', productName: 'Papas Fritas 45g', sku: 'SNK-001', branch: 'Secundaria Técnica #45', branchId: '2', quantity: 25, minStock: 40, maxStock: 150, unit: 'Pieza', lastUpdated: '2024-03-09', status: 'low' },
  { id: '5', productId: '4', productName: 'Yogurt Natural 1kg', sku: 'LAC-001', branch: 'Preparatoria #8', branchId: '3', quantity: 12, minStock: 20, maxStock: 60, unit: 'Pieza', lastUpdated: '2024-03-07', status: 'critical' },
  { id: '6', productId: '5', productName: 'Pan Integral', sku: 'PAN-001', branch: 'Colegio Montessori', branchId: '4', quantity: 8, minStock: 15, maxStock: 50, unit: 'Pieza', lastUpdated: '2024-03-09', status: 'critical' },
  { id: '7', productId: '6', productName: 'Manzana Roja', sku: 'FRU-001', branch: 'Escuela Primaria Benito Juárez', branchId: '1', quantity: 45, minStock: 20, maxStock: 80, unit: 'Kg', lastUpdated: '2024-03-08', status: 'normal' },
  { id: '8', productId: '7', productName: 'Arroz Blanco 1kg', sku: 'ABA-001', branch: 'Secundaria Técnica #45', branchId: '2', quantity: 85, minStock: 30, maxStock: 100, unit: 'Pieza', lastUpdated: '2024-03-06', status: 'overstock' },
];

// Inventory Movements
export const inventoryMovements: InventoryMovement[] = [
  { id: '1', productId: '1', productName: 'Agua Natural 500ml', branch: 'Escuela Primaria Benito Juárez', type: 'entrada', quantity: 200, previousStock: 80, newStock: 280, reference: 'REC-2024-001', reason: 'Recepción de mercancía', createdBy: 'María García', createdAt: '2024-03-05T10:30:00' },
  { id: '2', productId: '1', productName: 'Agua Natural 500ml', branch: 'Escuela Primaria Benito Juárez', type: 'salida', quantity: 100, previousStock: 280, newStock: 180, reference: 'VENTA-001', reason: 'Venta diaria', createdBy: 'María García', createdAt: '2024-03-09T18:00:00' },
  { id: '3', productId: '3', productName: 'Papas Fritas 45g', branch: 'Secundaria Técnica #45', type: 'entrada', quantity: 100, previousStock: 0, newStock: 100, reference: 'REC-2024-002', reason: 'Recepción de mercancía', createdBy: 'Roberto Sánchez', createdAt: '2024-03-08T14:15:00' },
  { id: '4', productId: '3', productName: 'Papas Fritas 45g', branch: 'Secundaria Técnica #45', type: 'salida', quantity: 75, previousStock: 100, newStock: 25, reference: 'VENTA-002', reason: 'Venta diaria', createdBy: 'Roberto Sánchez', createdAt: '2024-03-09T17:30:00' },
  { id: '5', productId: '4', productName: 'Yogurt Natural 1kg', branch: 'Preparatoria #8', type: 'ajuste', quantity: -3, previousStock: 15, newStock: 12, reference: 'AJU-001', reason: 'Producto caducado', createdBy: 'Ana Martínez', createdAt: '2024-03-07T09:00:00' },
];

// Employees
export const employees: Employee[] = [
  { id: '1', employeeCode: 'EMP-001', name: 'María García', email: 'maria@cafecontrol.mx', phone: '55 1234 0001', position: 'Gerente de Sucursal', department: 'Operaciones', branch: 'Escuela Primaria Benito Juárez', branchId: '1', hireDate: '2022-03-15', salary: 18000, status: 'active', avatar: 'https://randomuser.me/api/portraits/women/44.jpg' },
  { id: '2', employeeCode: 'EMP-002', name: 'Roberto Sánchez', email: 'roberto@cafecontrol.mx', phone: '55 1234 0002', position: 'Gerente de Sucursal', department: 'Operaciones', branch: 'Secundaria Técnica #45', branchId: '2', hireDate: '2022-05-20', salary: 18000, status: 'active', avatar: 'https://randomuser.me/api/portraits/men/45.jpg' },
  { id: '3', employeeCode: 'EMP-003', name: 'Ana Martínez', email: 'ana@cafecontrol.mx', phone: '55 1234 0003', position: 'Gerente de Sucursal', department: 'Operaciones', branch: 'Preparatoria #8', branchId: '3', hireDate: '2023-01-10', salary: 18000, status: 'active', avatar: 'https://randomuser.me/api/portraits/women/46.jpg' },
  { id: '4', employeeCode: 'EMP-004', name: 'Luis Hernández', email: 'luis@cafecontrol.mx', phone: '55 1234 0004', position: 'Gerente de Sucursal', department: 'Operaciones', branch: 'Colegio Montessori', branchId: '4', hireDate: '2024-03-05', salary: 18000, status: 'active', avatar: 'https://randomuser.me/api/portraits/men/47.jpg' },
  { id: '5', employeeCode: 'EMP-005', name: 'Carmen López', email: 'carmen@cafecontrol.mx', phone: '55 1234 0005', position: 'Cocinera', department: 'Cocina', branch: 'Escuela Primaria Benito Juárez', branchId: '1', hireDate: '2022-04-01', salary: 12000, status: 'active', avatar: 'https://randomuser.me/api/portraits/women/48.jpg' },
  { id: '6', employeeCode: 'EMP-006', name: 'Pedro Ramírez', email: 'pedro@cafecontrol.mx', phone: '55 1234 0006', position: 'Cajero', department: 'Ventas', branch: 'Secundaria Técnica #45', branchId: '2', hireDate: '2023-06-15', salary: 10000, status: 'vacation', avatar: 'https://randomuser.me/api/portraits/men/49.jpg' },
  { id: '7', employeeCode: 'EMP-007', name: 'Sofía Torres', email: 'sofia@cafecontrol.mx', phone: '55 1234 0007', position: 'Auxiliar de Cocina', department: 'Cocina', branch: 'Preparatoria #8', branchId: '3', hireDate: '2023-08-01', salary: 9000, status: 'active', avatar: 'https://randomuser.me/api/portraits/women/50.jpg' },
  { id: '8', employeeCode: 'EMP-008', name: 'Jorge Morales', email: 'jorge@cafecontrol.mx', phone: '55 1234 0008', position: 'Almacenista', department: 'Inventarios', branch: 'Escuela Primaria Benito Juárez', branchId: '1', hireDate: '2023-02-20', salary: 11000, status: 'active', avatar: 'https://randomuser.me/api/portraits/men/51.jpg' },
];

// Attendance
export const attendance: Attendance[] = [
  { id: '1', employeeId: '1', employeeName: 'María García', branch: 'Escuela Primaria Benito Juárez', date: '2024-03-09', checkIn: '07:00', checkOut: '15:00', hoursWorked: 8, status: 'present' },
  { id: '2', employeeId: '2', employeeName: 'Roberto Sánchez', branch: 'Secundaria Técnica #45', date: '2024-03-09', checkIn: '07:15', checkOut: '15:30', hoursWorked: 8.25, status: 'late' },
  { id: '3', employeeId: '3', employeeName: 'Ana Martínez', branch: 'Preparatoria #8', date: '2024-03-09', checkIn: '06:55', checkOut: '15:00', hoursWorked: 8.08, status: 'present' },
  { id: '4', employeeId: '5', employeeName: 'Carmen López', branch: 'Escuela Primaria Benito Juárez', date: '2024-03-09', checkIn: '07:00', checkOut: '12:00', hoursWorked: 5, status: 'half_day', notes: 'Cita médica' },
  { id: '5', employeeId: '6', employeeName: 'Pedro Ramírez', branch: 'Secundaria Técnica #45', date: '2024-03-09', checkIn: '', status: 'absent', notes: 'Vacaciones' },
];

// Helper functions
export function getProductById(id: string): Product | undefined {
  return products.find(p => p.id === id);
}

export function getSupplierById(id: string): Supplier | undefined {
  return suppliers.find(s => s.id === id);
}

export function getBranchById(id: string): Branch | undefined {
  return branches.find(b => b.id === id);
}

export function getRequisitionById(id: string): Requisition | undefined {
  return requisitions.find(r => r.id === id);
}

export function getPurchaseOrderById(id: string): PurchaseOrder | undefined {
  return purchaseOrders.find(po => po.id === id);
}

export function getReceiptById(id: string): Receipt | undefined {
  return receipts.find(r => r.id === id);
}

export function getEmployeeById(id: string): Employee | undefined {
  return employees.find(e => e.id === id);
}

export function getInventoryByBranch(branchId: string): InventoryItem[] {
  return inventory.filter(i => i.branchId === branchId);
}

export function getLowStockItems(): InventoryItem[] {
  return inventory.filter(i => i.status === 'low' || i.status === 'critical');
}

export function getPendingRequisitions(): Requisition[] {
  return requisitions.filter(r => r.status === 'pending');
}

export function getPendingOrders(): PurchaseOrder[] {
  return purchaseOrders.filter(po => po.status !== 'received' && po.status !== 'cancelled');
}

export function getDashboardStats() {
  const totalProducts = products.length;
  const totalSuppliers = suppliers.filter(s => s.status === 'active').length;
  const totalBranches = branches.filter(b => b.status === 'active').length;
  const pendingRequisitions = requisitions.filter(r => r.status === 'pending').length;
  const pendingOrders = purchaseOrders.filter(po => po.status !== 'received' && po.status !== 'cancelled').length;
  const lowStockItems = inventory.filter(i => i.status === 'low' || i.status === 'critical').length;
  const totalEmployees = employees.filter(e => e.status === 'active').length;

  const monthlyPurchases = purchaseOrders
    .filter(po => po.createdAt.startsWith('2024-03'))
    .reduce((sum, po) => sum + po.total, 0);

  return {
    totalProducts,
    totalSuppliers,
    totalBranches,
    pendingRequisitions,
    pendingOrders,
    lowStockItems,
    totalEmployees,
    monthlyPurchases,
  };
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  }).format(amount);
}

export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('es-MX', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(datetime: string): string {
  return new Date(datetime).toLocaleString('es-MX', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
