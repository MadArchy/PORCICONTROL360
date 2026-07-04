import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  Plus, 
  Warehouse, 
  Package, 
  Truck, 
  AlertTriangle
} from 'lucide-react';

interface Product {
  id: number;
  nombre: string;
  categoria: string;
  unidad_medida: string;
  stock_minimo: number;
}

interface Provider {
  id: number;
  nombre: string;
  nit: string;
  contacto: string | null;
}

interface InventoryBatch {
  id: number;
  product_id: number;
  provider_id: number;
  numero_lote: string;
  cantidad_inicial: number;
  cantidad_actual: number;
  costo_unitario: number;
  fecha_vencimiento: string;
  fecha_ingreso: string;
  product_nombre?: string;
  provider_nombre?: string;
}

const Inventory: React.FC = () => {
  const { user } = useAuth();
  
  const [activeTab, setActiveTab] = useState<'stock' | 'products' | 'providers'>('stock');
  
  const [products, setProducts] = useState<Product[]>([]);
  const [providers, setProviders] = useState<Provider[]>([]);
  const [inventory, setInventory] = useState<InventoryBatch[]>([]);

  // Modals
  const [showProductModal, setShowProductModal] = useState(false);
  const [showProviderModal, setShowProviderModal] = useState(false);
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);

  // Form states
  const [prodNombre, setProdNombre] = useState('');
  const [prodCat, setProdCat] = useState('CONCENTRADO');
  const [prodUnidad, setProdUnidad] = useState('kg');
  const [prodMinStock, setProdMinStock] = useState('100');

  const [provNombre, setProvNombre] = useState('');
  const [provNit, setProvNit] = useState('');
  const [provContacto, setProvContacto] = useState('');

  const [purProdId, setPurProdId] = useState('');
  const [purProvId, setPurProvId] = useState('');
  const [purLote, setPurLote] = useState('');
  const [purCantidad, setPurCantidad] = useState('');
  const [purCosto, setPurCosto] = useState('');
  const [purVenc, setPurVenc] = useState('');

  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      const prodRes = await api.get('/products');
      setProducts(prodRes.data);
      
      const provRes = await api.get('/providers');
      setProviders(provRes.data);
      
      const invRes = await api.get('/inventory');
      setInventory(invRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const payload = {
        nombre: prodNombre,
        categoria: prodCat,
        unidad_medida: prodUnidad,
        stock_minimo: parseFloat(prodMinStock)
      };
      await api.post('/products', payload);
      setShowProductModal(false);
      setProdNombre('');
      fetchData();
    } catch (err: any) {
      setError(err.message || 'Error al crear producto');
    }
  };

  const handleCreateProvider = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const payload = {
        nombre: provNombre,
        nit: provNit,
        contacto: provContacto
      };
      await api.post('/providers', payload);
      setShowProviderModal(false);
      setProvNombre('');
      setProvNit('');
      setProvContacto('');
      fetchData();
    } catch (err: any) {
      setError(err.message || 'Error al crear proveedor');
    }
  };

  const handleCreatePurchase = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const payload = {
        product_id: parseInt(purProdId),
        provider_id: parseInt(purProvId),
        numero_lote: purLote,
        cantidad: parseFloat(purCantidad),
        costo_unitario: parseFloat(purCosto),
        fecha_vencimiento: purVenc
      };
      await api.post('/inventory', payload);
      setShowPurchaseModal(false);
      setPurLote('');
      setPurCantidad('');
      setPurCosto('');
      setPurVenc('');
      fetchData();
    } catch (err: any) {
      setError(err.message || 'Error al registrar compra');
    }
  };

  // Helper to determine expiration warning
  const getExpirationBadge = (vencDateStr: string) => {
    const venc = new Date(vencDateStr);
    const now = new Date();
    const diffTime = venc.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays <= 0) {
      return <span className="bg-red-100 text-red-800 text-[10px] font-bold px-2 py-0.5 rounded-full">VENCIDO</span>;
    } else if (diffDays <= 30) {
      return <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1"><AlertTriangle size={10} /> {diffDays} días</span>;
    }
    return <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">{vencDateStr}</span>;
  };

  return (
    <div className="space-y-6">
      {/* Title Bar */}
      <div className="bg-white p-6 border border-slate-200 rounded-2xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800">Bodega e Insumos</h1>
          <p className="text-sm text-slate-500 mt-1">Control de inventarios, compras de concentrado, medicamentos y alertas de vencimiento</p>
        </div>
        <div className="flex gap-2">
          {activeTab === 'stock' && ['ADMIN_COOPERATIVA', 'BODEGA', 'PRODUCTOR'].includes(user?.rol || '') && (
            <button
              onClick={() => setShowPurchaseModal(true)}
              className="flex items-center gap-1.5 bg-primary-600 hover:bg-primary-500 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors shadow-lg shadow-primary-950/10"
            >
              <Plus size={16} /> Registrar Compra
            </button>
          )}
          {activeTab === 'products' && user?.rol === 'ADMIN_COOPERATIVA' && (
            <button
              onClick={() => setShowProductModal(true)}
              className="flex items-center gap-1.5 bg-primary-600 hover:bg-primary-500 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors shadow-lg shadow-primary-950/10"
            >
              <Plus size={16} /> Nuevo Insumo
            </button>
          )}
          {activeTab === 'providers' && user?.rol === 'ADMIN_COOPERATIVA' && (
            <button
              onClick={() => setShowProviderModal(true)}
              className="flex items-center gap-1.5 bg-primary-600 hover:bg-primary-500 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors shadow-lg shadow-primary-950/10"
            >
              <Plus size={16} /> Nuevo Proveedor
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-6 text-sm font-medium">
        <button
          onClick={() => setActiveTab('stock')}
          className={`pb-4 border-b-2 flex items-center gap-2 transition-colors ${
            activeTab === 'stock' ? 'border-primary-500 text-primary-600 font-bold' : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Warehouse size={18} /> Stock en Bodega
        </button>
        <button
          onClick={() => setActiveTab('products')}
          className={`pb-4 border-b-2 flex items-center gap-2 transition-colors ${
            activeTab === 'products' ? 'border-primary-500 text-primary-600 font-bold' : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Package size={18} /> Catálogo de Insumos
        </button>
        <button
          onClick={() => setActiveTab('providers')}
          className={`pb-4 border-b-2 flex items-center gap-2 transition-colors ${
            activeTab === 'providers' ? 'border-primary-500 text-primary-600 font-bold' : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Truck size={18} /> Proveedores
        </button>
      </div>

      {/* Tab Panels */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        {activeTab === 'stock' && (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 text-xs font-semibold uppercase tracking-wider">
                <th className="px-6 py-4">Insumo</th>
                <th className="px-6 py-4">Lote Interno</th>
                <th className="px-6 py-4">Proveedor</th>
                <th className="px-6 py-4 text-right">Cantidad Stock</th>
                <th className="px-6 py-4">Vencimiento</th>
                <th className="px-6 py-4 text-right">Costo Unit.</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {inventory.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-slate-400">No hay lotes de stock en bodega.</td>
                </tr>
              ) : (
                inventory.map((i) => {
                  const prod = products.find(p => p.id === i.product_id);
                  const isLow = prod ? i.cantidad_actual < prod.stock_minimo : false;
                  
                  return (
                    <tr key={i.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 font-bold text-slate-800">{i.product_nombre}</td>
                      <td className="px-6 py-4 font-mono text-xs text-slate-500">{i.numero_lote}</td>
                      <td className="px-6 py-4 text-slate-500">{i.provider_nombre}</td>
                      <td className="px-6 py-4 text-right font-bold">
                        <span className={isLow ? "text-amber-600 flex items-center justify-end gap-1.5" : "text-slate-800"}>
                          {isLow && <AlertTriangle size={14} />}
                          {i.cantidad_actual} {prod?.unidad_medida}
                        </span>
                      </td>
                      <td className="px-6 py-4">{getExpirationBadge(i.fecha_vencimiento)}</td>
                      <td className="px-6 py-4 text-right text-slate-500">${i.costo_unitario.toLocaleString()}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        )}

        {activeTab === 'products' && (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 text-xs font-semibold uppercase tracking-wider">
                <th className="px-6 py-4">Insumo</th>
                <th className="px-6 py-4">Categoría</th>
                <th className="px-6 py-4">Unidad</th>
                <th className="px-6 py-4 text-right">Stock Mínimo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4 font-bold text-slate-800">{p.nombre}</td>
                  <td className="px-6 py-4">
                    <span className="bg-primary-50 text-primary-700 px-2 py-0.5 rounded-full text-xs font-bold">{p.categoria}</span>
                  </td>
                  <td className="px-6 py-4 text-slate-500">{p.unidad_medida}</td>
                  <td className="px-6 py-4 text-right font-semibold text-slate-700">{p.stock_minimo} {p.unidad_medida}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {activeTab === 'providers' && (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 text-xs font-semibold uppercase tracking-wider">
                <th className="px-6 py-4">Nombre / Empresa</th>
                <th className="px-6 py-4">NIT</th>
                <th className="px-6 py-4">Contacto</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {providers.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4 font-bold text-slate-800">{p.nombre}</td>
                  <td className="px-6 py-4 font-mono text-slate-500">{p.nit}</td>
                  <td className="px-6 py-4 text-slate-500">{p.contacto || 'Sin datos'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Register Product Modal */}
      {showProductModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden">
            <div className="p-6 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <Package className="text-primary-600" size={20} />
                Registrar Nuevo Insumo
              </h2>
              <button onClick={() => setShowProductModal(false)} className="text-slate-400 hover:text-slate-600 text-lg font-bold">&times;</button>
            </div>
            <form onSubmit={handleCreateProduct} className="p-6 space-y-4">
              {error && <div className="bg-red-55 border border-red-200 text-red-700 text-xs rounded-xl p-3">{error}</div>}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Nombre del Insumo</label>
                <input
                  type="text"
                  required
                  value={prodNombre}
                  onChange={(e) => setProdNombre(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                  placeholder="ej. Concentrado Levante"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Categoría</label>
                  <select
                    value={prodCat}
                    onChange={(e) => setProdCat(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                  >
                    <option value="CONCENTRADO">Concentrado</option>
                    <option value="MATERIA_PRIMA">Materia Prima</option>
                    <option value="MEDICAMENTO">Medicamento</option>
                    <option value="VACUNA">Vacuna</option>
                    <option value="DESINFECTANTE">Desinfectante</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Unidad de Medida</label>
                  <select
                    value={prodUnidad}
                    onChange={(e) => setProdUnidad(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                  >
                    <option value="kg">kilogramos (kg)</option>
                    <option value="g">gramos (g)</option>
                    <option value="ml">mililitros (ml)</option>
                    <option value="unidad">unidades</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Stock Alerta Mínimo</label>
                <input
                  type="number"
                  required
                  value={prodMinStock}
                  onChange={(e) => setProdMinStock(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                />
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowProductModal(false)} className="px-4 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-500 hover:bg-slate-50">Cancelar</button>
                <button type="submit" className="px-4 py-2.5 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-sm font-semibold">Guardar Insumo</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Register Provider Modal */}
      {showProviderModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden">
            <div className="p-6 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <Truck className="text-primary-600" size={20} />
                Registrar Proveedor
              </h2>
              <button onClick={() => setShowProviderModal(false)} className="text-slate-400 hover:text-slate-600 text-lg font-bold">&times;</button>
            </div>
            <form onSubmit={handleCreateProvider} className="p-6 space-y-4">
              {error && <div className="bg-red-55 border border-red-200 text-red-700 text-xs rounded-xl p-3">{error}</div>}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Nombre / Razón Social</label>
                <input
                  type="text"
                  required
                  value={provNombre}
                  onChange={(e) => setProvNombre(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                  placeholder="ej. Distribuidora del Norte"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">NIT / Cédula</label>
                <input
                  type="text"
                  required
                  value={provNit}
                  onChange={(e) => setProvNit(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                  placeholder="ej. 901.444.222-3"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Contacto (Correo o Teléfono)</label>
                <input
                  type="text"
                  value={provContacto}
                  onChange={(e) => setProvContacto(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                  placeholder="ej. ventas@empresa.com"
                />
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowProviderModal(false)} className="px-4 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-500 hover:bg-slate-50">Cancelar</button>
                <button type="submit" className="px-4 py-2.5 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-sm font-semibold">Guardar Proveedor</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Purchase Modal */}
      {showPurchaseModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden">
            <div className="p-6 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <Warehouse className="text-primary-600" size={20} />
                Registrar Entrada / Compra
              </h2>
              <button onClick={() => setShowPurchaseModal(false)} className="text-slate-400 hover:text-slate-600 text-lg font-bold">&times;</button>
            </div>
            <form onSubmit={handleCreatePurchase} className="p-6 space-y-4">
              {error && <div className="bg-red-55 border border-red-200 text-red-700 text-xs rounded-xl p-3">{error}</div>}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Seleccionar Insumo</label>
                <select
                  required
                  value={purProdId}
                  onChange={(e) => setPurProdId(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                >
                  <option value="">Seleccionar...</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.nombre} ({p.unidad_medida})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Seleccionar Proveedor</label>
                <select
                  required
                  value={purProvId}
                  onChange={(e) => setPurProvId(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                >
                  <option value="">Seleccionar...</option>
                  {providers.map(p => (
                    <option key={p.id} value={p.id}>{p.nombre}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Número de Lote (Físico)</label>
                  <input
                    type="text"
                    required
                    value={purLote}
                    onChange={(e) => setPurLote(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                    placeholder="ej. LOT-4022"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Cantidad Recibida</label>
                  <input
                    type="number"
                    required
                    value={purCantidad}
                    onChange={(e) => setPurCantidad(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Costo Unitario ($)</label>
                  <input
                    type="number"
                    required
                    value={purCosto}
                    onChange={(e) => setPurCosto(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Fecha Vencimiento</label>
                  <input
                    type="date"
                    required
                    value={purVenc}
                    onChange={(e) => setPurVenc(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowPurchaseModal(false)} className="px-4 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-500 hover:bg-slate-50">Cancelar</button>
                <button type="submit" className="px-4 py-2.5 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-sm font-semibold">Guardar Compra</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inventory;
