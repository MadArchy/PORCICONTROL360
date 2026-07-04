import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  Plus, 
  ShoppingBag, 
  Truck, 
  Wrench, 
  BarChart3, 
  Calendar
} from 'lucide-react';

interface CooperativeOrder {
  id: number;
  product_id: number;
  cantidad_total: number;
  estado: string;
  fecha_creacion: string;
  product_nombre?: string;
}

interface ProductRequest {
  id: number;
  cooperative_order_id: number;
  productor_id: number;
  cantidad: number;
  estado: string;
  productor_nombre?: string;
}

interface EquipmentReservation {
  id: number;
  farm_id: number;
  herramienta: string;
  fecha_inicio: string;
  fecha_fin: string;
  estado: string;
  farm_nombre?: string;
}

interface ConsolidatedShipment {
  id: number;
  fecha_despacho: string;
  cantidad_animales: number;
  planta_beneficio: string;
  camiones_requeridos: number;
  estado: string;
}

interface Product {
  id: number;
  nombre: string;
}

interface RegionalKpi {
  conversion_promedio_regional: number;
  costo_kilogramo_promedio_regional: number;
  valor_inventario_consolidado: number;
  afiliados_activos: number;
}

const CooperativePage: React.FC = () => {
  const { user } = useAuth();
  
  const [activeTab, setActiveTab] = useState<'purchases' | 'shipments' | 'equipment' | 'kpis'>('purchases');
  
  const [orders, setOrders] = useState<CooperativeOrder[]>([]);
  const [requests, setRequests] = useState<ProductRequest[]>([]);
  const [reservations, setReservations] = useState<EquipmentReservation[]>([]);
  const [shipments, setShipments] = useState<ConsolidatedShipment[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [kpis, setKpis] = useState<RegionalKpi | null>(null);

  // Modals
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [showReservationModal, setShowReservationModal] = useState(false);
  const [showShipmentModal, setShowShipmentModal] = useState(false);

  // Form states
  const [newOrderProductId, setNewOrderProductId] = useState('');
  
  const [reqOrderId, setReqOrderId] = useState('');
  const [reqQty, setReqQty] = useState('');

  const [resTool, setResTool] = useState('ECOGRAFO');
  const [resStart, setResStart] = useState('');
  const [resEnd, setResEnd] = useState('');

  const [shDate, setShDate] = useState('');
  const [shQty, setShQty] = useState('');
  const [shPlant, setShPlant] = useState('Frigorífico Regional');

  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      const oRes = await api.get('/cooperative-orders');
      setOrders(oRes.data);

      const rRes = await api.get('/product-requests');
      setRequests(rRes.data);

      const resRes = await api.get('/reservations');
      setReservations(resRes.data);

      const shRes = await api.get('/shipments');
      setShipments(shRes.data);

      const pRes = await api.get('/products');
      setProducts(pRes.data);

      if (user?.rol === 'ADMIN_COOPERATIVA') {
        const kRes = await api.get('/cooperative/kpis');
        setKpis(kRes.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await api.post('/cooperative-orders', { product_id: newOrderProductId });
      setShowOrderModal(false);
      setNewOrderProductId('');
      fetchData();
    } catch (err: any) {
      setError(err.message || 'Error al abrir convocatoria');
    }
  };

  const handleCreateRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await api.post('/product-requests', { 
        cooperative_order_id: parseInt(reqOrderId),
        cantidad: parseFloat(reqQty)
      });
      setShowRequestModal(false);
      setReqOrderId('');
      setReqQty('');
      fetchData();
    } catch (err: any) {
      setError(err.message || 'Error al solicitar insumos');
    }
  };

  const handleCreateReservation = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await api.post('/reservations', {
        herramienta: resTool,
        fecha_inicio: resStart,
        fecha_fin: resEnd
      });
      setShowReservationModal(false);
      setResStart('');
      setResEnd('');
      fetchData();
    } catch (err: any) {
      setError(err.message || 'Error al reservar maquinaria');
    }
  };

  const handleCreateShipment = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await api.post('/shipments', {
        fecha_despacho: shDate,
        cantidad_animales: parseInt(shQty),
        planta_beneficio: shPlant
      });
      setShowShipmentModal(false);
      setShDate('');
      setShQty('');
      fetchData();
    } catch (err: any) {
      setError(err.message || 'Error al planificar despacho');
    }
  };

  const handleConsolidateOrder = async (orderId: number) => {
    try {
      await api.patch(`/cooperative-orders/${orderId}`, { estado: 'CONSOLIDADO' });
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title Bar */}
      <div className="bg-white p-6 border border-slate-200 rounded-2xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800">Módulo Cooperativo Asociativo</h1>
          <p className="text-sm text-slate-500 mt-1">Compras consolidadas de insumos, despacho agrupado a plantas de beneficio y préstamo de ecógrafos</p>
        </div>
        <div className="flex gap-2">
          {activeTab === 'purchases' && user?.rol === 'ADMIN_COOPERATIVA' && (
            <button
              onClick={() => setShowOrderModal(true)}
              className="flex items-center gap-1.5 bg-primary-600 hover:bg-primary-500 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors"
            >
              <Plus size={16} /> Abrir Convocatoria
            </button>
          )}
          {activeTab === 'purchases' && user?.rol === 'PRODUCTOR' && (
            <button
              onClick={() => setShowRequestModal(true)}
              className="flex items-center gap-1.5 bg-primary-600 hover:bg-primary-500 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors"
            >
              <Plus size={16} /> Solicitar Insumo
            </button>
          )}
          {activeTab === 'equipment' && (
            <button
              onClick={() => setShowReservationModal(true)}
              className="flex items-center gap-1.5 bg-primary-600 hover:bg-primary-500 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors"
            >
              <Plus size={16} /> Reservar Equipo
            </button>
          )}
          {activeTab === 'shipments' && user?.rol === 'ADMIN_COOPERATIVA' && (
            <button
              onClick={() => setShowShipmentModal(true)}
              className="flex items-center gap-1.5 bg-primary-600 hover:bg-primary-500 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors"
            >
              <Plus size={16} /> Planificar Despacho
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-6 text-sm font-medium">
        <button
          onClick={() => setActiveTab('purchases')}
          className={`pb-4 border-b-2 flex items-center gap-2 transition-colors ${
            activeTab === 'purchases' ? 'border-primary-500 text-primary-600 font-bold' : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <ShoppingBag size={18} /> Compras Conjuntas
        </button>
        <button
          onClick={() => setActiveTab('shipments')}
          className={`pb-4 border-b-2 flex items-center gap-2 transition-colors ${
            activeTab === 'shipments' ? 'border-primary-500 text-primary-600 font-bold' : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Truck size={18} /> Despachos Consolidados
        </button>
        <button
          onClick={() => setActiveTab('equipment')}
          className={`pb-4 border-b-2 flex items-center gap-2 transition-colors ${
            activeTab === 'equipment' ? 'border-primary-500 text-primary-600 font-bold' : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Wrench size={18} /> Préstamo de Maquinaria
        </button>
        {user?.rol === 'ADMIN_COOPERATIVA' && (
          <button
            onClick={() => setActiveTab('kpis')}
            className={`pb-4 border-b-2 flex items-center gap-2 transition-colors ${
              activeTab === 'kpis' ? 'border-primary-500 text-primary-600 font-bold' : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <BarChart3 size={18} /> Tablero Regional KPIs
          </button>
        )}
      </div>

      {/* Content panel */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        {activeTab === 'purchases' && (
          <div className="p-6 space-y-6">
            <h3 className="text-sm font-bold text-slate-800">Convocatorias Activas de Abastecimiento</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {orders.map(o => (
                <div key={o.id} className="p-5 border border-slate-150 rounded-xl space-y-4 shadow-sm bg-slate-50/50">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Insumo Convocado</span>
                      <h4 className="font-extrabold text-slate-800 text-base mt-1">{o.product_nombre}</h4>
                    </div>
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                      o.estado === 'SOLICITANDO' ? 'bg-primary-100 text-primary-800' : 'bg-emerald-100 text-emerald-800'
                    }`}>
                      {o.estado}
                    </span>
                  </div>

                  <div className="flex justify-between text-xs font-semibold text-slate-500">
                    <span>Volumen Solicitado:</span>
                    <span className="text-slate-800 font-bold">{o.cantidad_total} kg</span>
                  </div>

                  {/* Requests list */}
                  <div className="border-t border-slate-200/60 pt-3 space-y-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Aportes de Productores:</span>
                    {requests.filter(r => r.cooperative_order_id === o.id).map(r => (
                      <div key={r.id} className="flex justify-between text-xs text-slate-600 bg-white p-2 rounded-lg border border-slate-100">
                        <span>{r.productor_nombre}</span>
                        <span className="font-bold text-slate-800">{r.cantidad} kg</span>
                      </div>
                    ))}
                  </div>

                  {user?.rol === 'ADMIN_COOPERATIVA' && o.estado === 'SOLICITANDO' && (
                    <button
                      onClick={() => handleConsolidateOrder(o.id)}
                      className="w-full text-center py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition-colors"
                    >
                      Consolidar y Generar Orden
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'shipments' && (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 text-xs font-semibold uppercase tracking-wider">
                <th className="px-6 py-4">Fecha Planificada</th>
                <th className="px-6 py-4">Planta Beneficio</th>
                <th className="px-6 py-4 text-right">Cerdos Consolidados</th>
                <th className="px-6 py-4 text-right">Capacidad Requerida</th>
                <th className="px-6 py-4">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {shipments.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4 font-mono text-slate-500 flex items-center gap-1.5"><Calendar size={14} />{s.fecha_despacho}</td>
                  <td className="px-6 py-4 font-bold text-slate-800">{s.planta_beneficio}</td>
                  <td className="px-6 py-4 text-right font-bold text-primary-600">{s.cantidad_animales} cerdos</td>
                  <td className="px-6 py-4 text-right text-slate-500">{s.camiones_requeridos} camiones (40 c/u)</td>
                  <td className="px-6 py-4">
                    <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full uppercase">{s.estado}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {activeTab === 'equipment' && (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 text-xs font-semibold uppercase tracking-wider">
                <th className="px-6 py-4">Equipo / Herramienta</th>
                <th className="px-6 py-4">Granja Solicitante</th>
                <th className="px-6 py-4">Inicio Reserva</th>
                <th className="px-6 py-4">Fin Reserva</th>
                <th className="px-6 py-4">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {reservations.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4 font-bold text-slate-800">{r.herramienta.replace('_', ' ')}</td>
                  <td className="px-6 py-4 text-slate-600">{r.farm_nombre}</td>
                  <td className="px-6 py-4 font-mono text-slate-500">{r.fecha_inicio}</td>
                  <td className="px-6 py-4 font-mono text-slate-500">{r.fecha_fin}</td>
                  <td className="px-6 py-4">
                    <span className="text-[10px] bg-primary-100 text-primary-800 font-bold px-2 py-0.5 rounded-full uppercase">{r.estado}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {activeTab === 'kpis' && kpis && (
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="p-5 border border-slate-100 rounded-xl bg-slate-50/50">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Conversión Promedio Regional</span>
                <span className="text-2xl font-black text-primary-600 block mt-2">{kpis.conversion_promedio_regional} kg/kg</span>
                <p className="text-[11px] text-slate-400 mt-2">Eficiencia regional en base a raciones y GDP.</p>
              </div>

              <div className="p-5 border border-slate-100 rounded-xl bg-slate-50/50">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Costo / kg Promedio Regional</span>
                <span className="text-2xl font-black text-slate-800 block mt-2">${kpis.costo_kilogramo_promedio_regional.toLocaleString()} COP</span>
                <p className="text-[11px] text-slate-400 mt-2">Promedio general ponderado de asociados.</p>
              </div>

              <div className="p-5 border border-slate-100 rounded-xl bg-slate-50/50">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Valor Inventario Consolidado</span>
                <span className="text-2xl font-black text-emerald-700 block mt-2">${kpis.valor_inventario_consolidado.toLocaleString()} COP</span>
                <p className="text-[11px] text-slate-400 mt-2">Consolidado en bodegas de toda la cooperativa.</p>
              </div>

              <div className="p-5 border border-slate-100 rounded-xl bg-slate-50/50">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Productores Afiliados Activos</span>
                <span className="text-2xl font-black text-slate-800 block mt-2">{kpis.afiliados_activos} productores</span>
                <p className="text-[11px] text-slate-400 mt-2">Asociados integrados a PorciControl 360.</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Convocatoria Order Modal */}
      {showOrderModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden">
            <div className="p-6 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <ShoppingBag className="text-primary-600" size={20} />
                Abrir Convocatoria de Abastecimiento
              </h2>
              <button onClick={() => setShowOrderModal(false)} className="text-slate-400 hover:text-slate-600 text-lg font-bold">&times;</button>
            </div>
            
            <form onSubmit={handleCreateOrder} className="p-6 space-y-4">
              {error && <div className="bg-red-55 border border-red-200 text-red-700 text-xs rounded-xl p-3">{error}</div>}
              
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Producto / Alimento Convocado</label>
                <select
                  required
                  value={newOrderProductId}
                  onChange={(e) => setNewOrderProductId(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                >
                  <option value="">Seleccionar...</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.nombre}</option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowOrderModal(false)} className="px-4 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-500 hover:bg-slate-50">Cancelar</button>
                <button type="submit" className="px-4 py-2.5 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-sm font-semibold">Iniciar Convocatoria</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Request Insumo Modal */}
      {showRequestModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden">
            <div className="p-6 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <Plus className="text-primary-600" size={20} />
                Unirse a Compra Conjunta
              </h2>
              <button onClick={() => setShowRequestModal(false)} className="text-slate-400 hover:text-slate-600 text-lg font-bold">&times;</button>
            </div>
            
            <form onSubmit={handleCreateRequest} className="p-6 space-y-4">
              {error && <div className="bg-red-55 border border-red-200 text-red-700 text-xs rounded-xl p-3">{error}</div>}
              
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Convocatoria de Compra</label>
                <select
                  required
                  value={reqOrderId}
                  onChange={(e) => setReqOrderId(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                >
                  <option value="">Seleccionar...</option>
                  {orders.filter(o => o.estado === 'SOLICITANDO').map(o => (
                    <option key={o.id} value={o.id}>{o.product_nombre} (Convocatoria #{o.id})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Cantidad Requerida (kg)</label>
                <input
                  type="number"
                  required
                  value={reqQty}
                  onChange={(e) => setReqQty(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
                  placeholder="ej. 500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowRequestModal(false)} className="px-4 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-500 hover:bg-slate-50">Cancelar</button>
                <button type="submit" className="px-4 py-2.5 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-sm font-semibold">Guardar Solicitud</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Booking Modal */}
      {showReservationModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden">
            <div className="p-6 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <Wrench className="text-primary-600" size={20} />
                Reservar Maquinaria Compartida
              </h2>
              <button onClick={() => setShowReservationModal(false)} className="text-slate-400 hover:text-slate-600 text-lg font-bold">&times;</button>
            </div>
            
            <form onSubmit={handleCreateReservation} className="p-6 space-y-4">
              {error && <div className="bg-red-55 border border-red-200 text-red-700 text-xs rounded-xl p-3">{error}</div>}
              
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Herramienta / Equipo</label>
                <select
                  value={resTool}
                  onChange={(e) => setResTool(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                >
                  <option value="ECOGRAFO">Ecógrafo Portátil Veterinario</option>
                  <option value="TERMO_INSEMINACION">Termo de Inseminación Artificial</option>
                  <option value="BASCULA_MOVIL">Báscula Móvil para Cerdos</option>
                  <option value="REMOLQUE">Remolque de Carga Especial</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Inicio Reserva</label>
                  <input
                    type="date"
                    required
                    value={resStart}
                    onChange={(e) => setResStart(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Fin Reserva</label>
                  <input
                    type="date"
                    required
                    value={resEnd}
                    onChange={(e) => setResEnd(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowReservationModal(false)} className="px-4 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-500 hover:bg-slate-50">Cancelar</button>
                <button type="submit" className="px-4 py-2.5 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-sm font-semibold">Confirmar Reserva</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Shipment Modal */}
      {showShipmentModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden">
            <div className="p-6 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <Truck className="text-primary-600" size={20} />
                Planificar Logística de Despacho
              </h2>
              <button onClick={() => setShowShipmentModal(false)} className="text-slate-400 hover:text-slate-600 text-lg font-bold">&times;</button>
            </div>
            
            <form onSubmit={handleCreateShipment} className="p-6 space-y-4">
              {error && <div className="bg-red-55 border border-red-200 text-red-700 text-xs rounded-xl p-3">{error}</div>}
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Fecha Despacho</label>
                  <input
                    type="date"
                    required
                    value={shDate}
                    onChange={(e) => setShDate(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Cantidad Animales</label>
                  <input
                    type="number"
                    required
                    value={shQty}
                    onChange={(e) => setShQty(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
                    placeholder="ej. 80"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Planta de Destino / Planta de Beneficio</label>
                <input
                  type="text"
                  required
                  value={shPlant}
                  onChange={(e) => setShPlant(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
                  placeholder="ej. Frigorífico San José"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowShipmentModal(false)} className="px-4 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-500 hover:bg-slate-50">Cancelar</button>
                <button type="submit" className="px-4 py-2.5 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-sm font-semibold">Agendar Despacho</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CooperativePage;
