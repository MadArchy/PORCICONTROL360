import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  Plus, 
  Layers, 
  ArrowRightLeft, 
  Skull, 
  Calendar, 
  Scale, 
  MapPin,
  Clock,
  Coins,
  Package,
  AlertOctagon
} from 'lucide-react';

interface Batch {
  id: number;
  codigo: string;
  granja_id: number;
  corral_id: number;
  fase_actual: string;
  fecha_inicio: string;
  peso_inicial: number | null;
  estado: string;
  saldo_actual: number;
  costo_acumulado_alimento: number;
  retiro_activo?: boolean;
  dias_retiro_restantes?: number;
}

interface Corral {
  id: number;
  codigo: string;
  farm_id: number;
}

interface LotMovement {
  id: number;
  batch_id: number;
  tipo: string;
  cantidad: number;
  peso_promedio: number | null;
  corral_origen_id: number | null;
  corral_destino_id: number | null;
  motivo: string | null;
  fecha: string;
  usuario_nombre?: string;
  observaciones: string | null;
}

interface FeedDelivery {
  id: number;
  batch_id: number;
  inventory_batch_id: number;
  cantidad: number;
  costo_total: number;
  fecha: string;
  insumo_nombre?: string;
  unidad_medida?: string;
  usuario_nombre?: string;
  observaciones: string | null;
}

const Batches: React.FC = () => {
  useAuth();
  
  const [farms, setFarms] = useState<any[]>([]);
  const [selectedFarmId, setSelectedFarmId] = useState<string>('');
  
  const [batches, setBatches] = useState<Batch[]>([]);
  const [selectedBatch, setSelectedBatch] = useState<Batch | null>(null);
  const [movements, setMovements] = useState<LotMovement[]>([]);
  const [corrals, setCorrals] = useState<Corral[]>([]);
  const [feedings, setFeedings] = useState<FeedDelivery[]>([]);
  const [products, setProducts] = useState<any[]>([]);

  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [showBajaModal, setShowBajaModal] = useState(false);
  const [showFeedingModal, setShowFeedingModal] = useState(false);

  // Form states
  const [codigo, setCodigo] = useState('');
  const [corralId, setCorralId] = useState('');
  const [faseActual, setFaseActual] = useState('PRECEBO');
  const [cantidad, setCantidad] = useState('');
  const [pesoInicial, setPesoInicial] = useState('');
  const [fechaInicio, setFechaInicio] = useState(new Date().toISOString().split('T')[0]);

  const [destCorralId, setDestCorralId] = useState('');
  const [transferQty, setTransferQty] = useState('');
  const [transferPeso, setTransferPeso] = useState('');
  const [transferNotes, setTransferNotes] = useState('');

  const [bajaQty, setBajaQty] = useState('');
  const [bajaMotivo, setBajaMotivo] = useState('Muerte');
  const [bajaPeso, setBajaPeso] = useState('');
  const [bajaNotes, setBajaNotes] = useState('');

  const [feedProductId, setFeedProductId] = useState('');
  const [feedQty, setFeedQty] = useState('');
  const [feedNotes, setFeedNotes] = useState('');

  const [error, setError] = useState<string | null>(null);

  const fetchFarms = async () => {
    try {
      const res = await api.get('/farms');
      setFarms(res.data);
      if (res.data.length > 0) {
        setSelectedFarmId(res.data[0].id.toString());
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchCorrals = async (farmId: number) => {
    try {
      const res = await api.get(`/corrals?farm_id=${farmId}`);
      setCorrals(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchProducts = async () => {
    try {
      const res = await api.get('/products');
      // Limit to feed categories or display all
      setProducts(res.data.filter((p: any) => p.categoria === 'CONCENTRADO' || p.categoria === 'MATERIA_PRIMA'));
    } catch (err) {
      console.error(err);
    }
  };

  const fetchBatches = async (farmId: number) => {
    try {
      const res = await api.get(`/batches?farm_id=${farmId}`);
      setBatches(res.data);
      if (res.data.length > 0) {
        // Recover selection
        const prevId = selectedBatch?.id;
        const matching = res.data.find((b: Batch) => b.id === prevId);
        handleSelectBatch(matching || res.data[0]);
      } else {
        setSelectedBatch(null);
        setMovements([]);
        setFeedings([]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSelectBatch = async (batch: Batch) => {
    setSelectedBatch(batch);
    try {
      const resMv = await api.get(`/lot-movements?batch_id=${batch.id}`);
      setMovements(resMv.data);
      const resFd = await api.get(`/feedings?batch_id=${batch.id}`);
      setFeedings(resFd.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchFarms();
    fetchProducts();
  }, []);

  useEffect(() => {
    if (selectedFarmId) {
      const fId = parseInt(selectedFarmId);
      fetchCorrals(fId);
      fetchBatches(fId);
    }
  }, [selectedFarmId]);

  const handleCreateBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      const payload = {
        codigo,
        granja_id: parseInt(selectedFarmId),
        corral_id: parseInt(corralId),
        fase_actual: faseActual,
        cantidad: parseInt(cantidad),
        peso_inicial: pesoInicial ? parseFloat(pesoInicial) : null,
        fecha_inicio: fechaInicio
      };

      const res = await api.post('/batches', payload);
      setShowCreateModal(false);
      setCodigo('');
      setCorralId('');
      setCantidad('');
      setPesoInicial('');
      
      const fId = parseInt(selectedFarmId);
      fetchBatches(fId);
      handleSelectBatch(res.data);
    } catch (err: any) {
      setError(err.message || 'Error al crear lote');
    }
  };

  const handleTransferBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBatch) return;
    setError(null);

    try {
      const payload = {
        tipo: 'TRASLADO',
        cantidad: parseInt(transferQty),
        peso_promedio: transferPeso ? parseFloat(transferPeso) : null,
        corral_origen_id: selectedBatch.corral_id,
        corral_destino_id: parseInt(destCorralId),
        motivo: 'Traslado interno de corral',
        observaciones: transferNotes
      };

      await api.post(`/lot-movements?batch_id=${selectedBatch.id}`, payload);
      setShowTransferModal(false);
      setDestCorralId('');
      setTransferQty('');
      setTransferPeso('');
      setTransferNotes('');
      
      fetchBatches(parseInt(selectedFarmId));
    } catch (err: any) {
      setError(err.message || 'Error al registrar traslado');
    }
  };

  const handleBajaBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBatch) return;
    setError(null);

    try {
      const payload = {
        tipo: 'BAJA',
        cantidad: parseInt(bajaQty),
        peso_promedio: bajaPeso ? parseFloat(bajaPeso) : null,
        corral_origen_id: selectedBatch.corral_id,
        corral_destino_id: null,
        motivo: bajaMotivo,
        observaciones: bajaNotes
      };

      await api.post(`/lot-movements?batch_id=${selectedBatch.id}`, payload);
      setShowBajaModal(false);
      setBajaQty('');
      setBajaPeso('');
      setBajaNotes('');
      
      fetchBatches(parseInt(selectedFarmId));
    } catch (err: any) {
      setError(err.message || 'Error al registrar baja');
    }
  };

  const handleFeedingBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBatch) return;
    setError(null);

    try {
      const payload = {
        product_id: parseInt(feedProductId),
        cantidad: parseFloat(feedQty),
        observaciones: feedNotes
      };

      await api.post(`/feedings?batch_id=${selectedBatch.id}`, payload);
      setShowFeedingModal(false);
      setFeedProductId('');
      setFeedQty('');
      setFeedNotes('');
      
      fetchBatches(parseInt(selectedFarmId));
    } catch (err: any) {
      setError(err.message || 'Error al registrar alimentación');
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Selector Selector */}
      <div className="bg-white p-6 border border-slate-200 rounded-2xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800">Lotes Productivos</h1>
          <p className="text-sm text-slate-500 mt-1">Registra y realiza el seguimiento del ciclo de vida de los animales por granja y corral</p>
        </div>
        <div className="flex items-center gap-3">
          <label className="text-sm font-bold text-slate-500 uppercase tracking-wider">Granja Activa:</label>
          <select
            value={selectedFarmId}
            onChange={(e) => setSelectedFarmId(e.target.value)}
            className="px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm font-semibold bg-slate-50 text-slate-700"
          >
            {farms.map((f) => (
              <option key={f.id} value={f.id}>{f.nombre}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left column - Lots list */}
        <div className="lg:col-span-1 bg-white p-6 border border-slate-200 rounded-2xl shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold text-slate-800">Ciclos Activos</h2>
            <button
              onClick={() => setShowCreateModal(true)}
              className="p-2 bg-primary-50 text-primary-700 hover:bg-primary-100 rounded-xl transition-colors"
            >
              <Plus size={20} />
            </button>
          </div>

          <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
            {batches.length === 0 ? (
              <div className="text-center py-8 text-slate-400 text-sm">No hay lotes en esta granja.</div>
            ) : (
              batches.map((b) => (
                <button
                  key={b.id}
                  onClick={() => handleSelectBatch(b)}
                  className={`w-full text-left p-4 rounded-xl border transition-all ${
                    selectedBatch?.id === b.id
                      ? 'border-primary-500 bg-primary-50/10 shadow-sm'
                      : 'border-slate-100 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div className="font-bold text-slate-800">{b.codigo}</div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-primary-100 text-primary-800">
                      {b.fase_actual}
                    </span>
                  </div>
                  <div className="mt-2 flex justify-between items-center text-xs text-slate-400">
                    <div className="flex items-center gap-1">
                      <MapPin size={12} /> Corral {corrals.find(c => c.id === b.corral_id)?.codigo || b.corral_id}
                    </div>
                    <div className="font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md">
                      {b.saldo_actual} cerdos
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Right column - Lot Details and timeline */}
        <div className="lg:col-span-2 space-y-6">
          {selectedBatch ? (
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 space-y-6">
              {/* Lot Details Banner */}
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-100 pb-6 gap-4">
                <div>
                  <h2 className="text-2xl font-extrabold text-slate-800">{selectedBatch.codigo}</h2>
                  <div className="flex items-center gap-4 text-xs text-slate-500 mt-1">
                    <span className="flex items-center gap-1"><Calendar size={14} /> Inicio: {selectedBatch.fecha_inicio}</span>
                    <span className="flex items-center gap-1"><Scale size={14} /> Peso Inicial: {selectedBatch.peso_inicial || '--'} kg</span>
                  </div>
                </div>
                
                {/* Large action buttons */}
                <div className="flex flex-wrap gap-2 w-full md:w-auto">
                  <button
                    onClick={() => setShowFeedingModal(true)}
                    className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-500 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-colors"
                  >
                    <Package size={16} />
                    Suministrar Alimento
                  </button>
                  <button
                    onClick={() => setShowTransferModal(true)}
                    className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2.5 rounded-xl text-xs font-bold transition-colors"
                  >
                    <ArrowRightLeft size={16} />
                    Trasladar
                  </button>
                  <button
                    onClick={() => setShowBajaModal(true)}
                    className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-red-50 hover:bg-red-100 text-red-700 px-4 py-2.5 rounded-xl text-xs font-bold transition-colors"
                  >
                    <Skull size={16} />
                    Baja
                  </button>
                </div>
              </div>

              {/* Withdrawal Period Alert */}
              {selectedBatch.retiro_activo && (
                <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-xl flex items-center gap-3">
                  <div className="bg-red-100 p-2 rounded-lg text-red-700">
                    <AlertOctagon size={20} />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm">Lote Bloqueado - Periodo de Retiro Activo</h4>
                    <p className="text-xs text-red-600 mt-0.5">
                      Este lote tiene un tratamiento médico activo. Queda restringida la movilización externa o beneficio comercial. Restan {selectedBatch.dias_retiro_restantes} días.
                    </p>
                  </div>
                </div>
              )}

              {/* Dynamic Status indicators */}
              <div className="grid grid-cols-4 gap-4">
                <div className="bg-slate-50 p-4 rounded-xl text-center">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Saldo Actual</span>
                  <span className="text-base font-black text-slate-850 mt-1 block">{selectedBatch.saldo_actual} cerdos</span>
                </div>
                <div className="bg-slate-50 p-4 rounded-xl text-center">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Ubicación</span>
                  <span className="text-base font-black text-primary-600 mt-1 block">Corral {corrals.find(c => c.id === selectedBatch.corral_id)?.codigo || selectedBatch.corral_id}</span>
                </div>
                <div className="bg-slate-50 p-4 rounded-xl text-center">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Etapa Productiva</span>
                  <span className="text-base font-black text-slate-850 mt-1 block">{selectedBatch.fase_actual}</span>
                </div>
                <div className="bg-slate-50 p-4 rounded-xl text-center">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Costo Alimento</span>
                  <span className="text-base font-black text-emerald-600 mt-1 block flex items-center justify-center gap-1">
                    <Coins size={14} />
                    ${(selectedBatch.costo_acumulado_alimento || 0).toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Feeding History */}
              {feedings.length > 0 && (
                <div className="border-t border-slate-100 pt-6">
                  <h3 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-2">
                    <Package size={16} className="text-primary-600" />
                    Consumos de Alimento Recientes
                  </h3>
                  <div className="bg-slate-50/50 rounded-xl border border-slate-100 overflow-hidden text-xs">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="bg-slate-100 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                          <th className="px-4 py-2">Fecha</th>
                          <th className="px-4 py-2">Alimento</th>
                          <th className="px-4 py-2 text-right">Cantidad</th>
                          <th className="px-4 py-2 text-right">Costo Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-150">
                        {feedings.map((f) => (
                          <tr key={f.id}>
                            <td className="px-4 py-2 text-slate-500">{f.fecha}</td>
                            <td className="px-4 py-2 font-semibold text-slate-850">{f.insumo_nombre}</td>
                            <td className="px-4 py-2 text-right">{f.cantidad} {f.unidad_medida}</td>
                            <td className="px-4 py-2 text-right text-emerald-700 font-semibold">${f.costo_total.toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* History Movements Timeline */}
              <div className="border-t border-slate-100 pt-6">
                <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <Clock size={16} className="text-primary-600" />
                  Historial de Movimientos
                </h3>
                
                <div className="relative border-l-2 border-slate-100 pl-4 space-y-6 ml-2">
                  {movements.map((m) => (
                    <div key={m.id} className="relative">
                      <div className={`absolute -left-[23px] top-1.5 p-1 rounded-full border-2 border-white text-white ${
                        m.tipo === 'INGRESO' ? 'bg-emerald-500' :
                        m.tipo === 'BAJA' ? 'bg-red-500' : 'bg-blue-500'
                      }`}>
                        {m.tipo === 'INGRESO' && <Plus size={10} />}
                        {m.tipo === 'BAJA' && <Skull size={10} />}
                        {m.tipo === 'TRASLADO' && <ArrowRightLeft size={10} />}
                        {m.tipo === 'TRASLADO_SALIDA' && <ArrowRightLeft size={10} />}
                        {m.tipo === 'TRASLADO_ENTRADA' && <ArrowRightLeft size={10} />}
                      </div>
                      
                      <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-100">
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-bold uppercase tracking-wide text-slate-700">{m.tipo.replace('_', ' ')}</span>
                          <span className="text-slate-400">{m.fecha}</span>
                        </div>
                        <div className="text-sm mt-1 font-bold text-slate-850">
                          Cantidad: {m.cantidad} cerdos {m.peso_promedio ? `| Peso prom: ${m.peso_promedio} kg` : ''}
                        </div>
                        {m.observaciones && <p className="text-xs text-slate-500 mt-1.5 bg-white p-2 border border-slate-100 rounded-lg">{m.observaciones}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-12 text-center text-slate-400 text-sm">
              Selecciona un lote para ver sus movimientos y detalles.
            </div>
          )}
        </div>
      </div>

      {/* Lot Creation Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden">
            <div className="p-6 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <Layers className="text-primary-600" size={20} />
                Registrar Nuevo Lote
              </h2>
              <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-slate-600 text-lg font-bold">&times;</button>
            </div>
            
            <form onSubmit={handleCreateBatch} className="p-6 space-y-4">
              {error && <div className="bg-red-55 border border-red-200 text-red-700 text-xs rounded-xl p-3">{error}</div>}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Código del Lote (Único)</label>
                <input
                  type="text"
                  required
                  value={codigo}
                  onChange={(e) => setCodigo(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                  placeholder="ej. LOTE-2026-X"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Corral Inicial</label>
                  <select
                    value={corralId}
                    required
                    onChange={(e) => setCorralId(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                  >
                    <option value="">Seleccionar...</option>
                    {corrals.map(c => (
                      <option key={c.id} value={c.id}>{c.codigo}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Etapa Inicial</label>
                  <select
                    value={faseActual}
                    onChange={(e) => setFaseActual(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                  >
                    <option value="LECHONES">Lechones</option>
                    <option value="PRECEBO">Precebo</option>
                    <option value="LEVANTE">Levante</option>
                    <option value="CEBA">Ceba</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Cantidad Inicial</label>
                  <input
                    type="number"
                    required
                    value={cantidad}
                    onChange={(e) => setCantidad(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                    placeholder="ej. 50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Peso Inicial Prom. (kg)</label>
                  <input
                    type="number"
                    value={pesoInicial}
                    onChange={(e) => setPesoInicial(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                    placeholder="ej. 15"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Fecha de Entrada</label>
                <input
                  type="date"
                  required
                  value={fechaInicio}
                  onChange={(e) => setFechaInicio(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowCreateModal(false)} className="px-4 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-500 hover:bg-slate-50">Cancelar</button>
                <button type="submit" className="px-4 py-2.5 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-sm font-semibold">Guardar Lote</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lot Transfer Modal */}
      {showTransferModal && selectedBatch && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden">
            <div className="p-6 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <ArrowRightLeft className="text-primary-600" size={20} />
                Registrar Traslado Interno
              </h2>
              <button onClick={() => setShowTransferModal(false)} className="text-slate-400 hover:text-slate-600 text-lg font-bold">&times;</button>
            </div>
            
            <form onSubmit={handleTransferBatch} className="p-6 space-y-4">
              {error && <div className="bg-red-55 border border-red-200 text-red-700 text-xs rounded-xl p-3">{error}</div>}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Corral Destino</label>
                <select
                  value={destCorralId}
                  required
                  onChange={(e) => setDestCorralId(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                >
                  <option value="">Seleccionar...</option>
                  {corrals.filter(c => c.id !== selectedBatch.corral_id).map(c => (
                    <option key={c.id} value={c.id}>{c.codigo}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Cantidad de Animales</label>
                  <input
                    type="number"
                    required
                    value={transferQty}
                    onChange={(e) => setTransferQty(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                    placeholder={`Máx: ${selectedBatch.saldo_actual}`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Peso Promedio (kg)</label>
                  <input
                    type="number"
                    value={transferPeso}
                    onChange={(e) => setTransferPeso(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                    placeholder="Opcional"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Notas u Observaciones</label>
                <textarea
                  value={transferNotes}
                  onChange={(e) => setTransferNotes(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                  placeholder="Detalles sobre el traslado..."
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowTransferModal(false)} className="px-4 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-500 hover:bg-slate-50">Cancelar</button>
                <button type="submit" className="px-4 py-2.5 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-sm font-semibold">Confirmar Traslado</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lot Death / Baja Modal */}
      {showBajaModal && selectedBatch && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden">
            <div className="p-6 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <Skull className="text-red-500" size={20} />
                Registrar Baja (Muerte / Descarte)
              </h2>
              <button onClick={() => setShowBajaModal(false)} className="text-slate-400 hover:text-slate-600 text-lg font-bold">&times;</button>
            </div>
            
            <form onSubmit={handleBajaBatch} className="p-6 space-y-4">
              {error && <div className="bg-red-55 border border-red-200 text-red-700 text-xs rounded-xl p-3">{error}</div>}
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Cantidad</label>
                  <input
                    type="number"
                    required
                    value={bajaQty}
                    onChange={(e) => setBajaQty(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                    placeholder={`Máx: ${selectedBatch.saldo_actual}`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Motivo de Baja</label>
                  <select
                    value={bajaMotivo}
                    onChange={(e) => setBajaMotivo(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                  >
                    <option value="Muerte">Muerte</option>
                    <option value="Descarte">Descarte por Enfermedad</option>
                    <option value="Accidente">Accidente</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Peso Promedio al Momento (kg)</label>
                <input
                  type="number"
                  value={bajaPeso}
                  onChange={(e) => setBajaPeso(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                  placeholder="Opcional"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Observaciones / Evidencia</label>
                <textarea
                  value={bajaNotes}
                  onChange={(e) => setBajaNotes(e.target.value)}
                  required
                  rows={3}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                  placeholder="Describe la causa o sintomatología clínica..."
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowBajaModal(false)} className="px-4 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-500 hover:bg-slate-50">Cancelar</button>
                <button type="submit" className="px-4 py-2.5 bg-red-600 hover:bg-red-500 text-white rounded-xl text-sm font-semibold">Guardar Baja</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lot Feeding Modal */}
      {showFeedingModal && selectedBatch && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden">
            <div className="p-6 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <Package className="text-primary-600" size={20} />
                Suministrar Alimento / Concentrado
              </h2>
              <button onClick={() => setShowFeedingModal(false)} className="text-slate-400 hover:text-slate-600 text-lg font-bold">&times;</button>
            </div>
            
            <form onSubmit={handleFeedingBatch} className="p-6 space-y-4">
              {error && <div className="bg-red-55 border border-red-200 text-red-700 text-xs rounded-xl p-3">{error}</div>}
              
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Seleccionar Alimento de Bodega</label>
                <select
                  required
                  value={feedProductId}
                  onChange={(e) => setFeedProductId(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                >
                  <option value="">Seleccionar...</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.nombre} ({p.unidad_medida})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Cantidad a Suministrar</label>
                <input
                  type="number"
                  required
                  step="any"
                  value={feedQty}
                  onChange={(e) => setFeedQty(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                  placeholder="ej. 50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Observaciones</label>
                <textarea
                  value={feedNotes}
                  onChange={(e) => setFeedNotes(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                  placeholder="Opcional. ej. Ración mañana"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowFeedingModal(false)} className="px-4 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-500 hover:bg-slate-50">Cancelar</button>
                <button type="submit" className="px-4 py-2.5 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-sm font-semibold">Registrar Entrega</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Batches;
