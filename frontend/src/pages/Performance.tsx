import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  Plus, 
  Scale, 
  DollarSign, 
  TrendingUp, 
  Coins,
  Calendar,
  PieChart
} from 'lucide-react';

interface WeighingLog {
  id: number;
  batch_id: number | null;
  fecha: string;
  peso_promedio: number;
  cantidad_pesada: number;
  observaciones: string | null;
  batch_codigo?: string;
}

interface OverheadCost {
  id: number;
  farm_id: number;
  concepto: string;
  monto: number;
  tipo: string;
  fecha: string;
  observaciones: string | null;
}

interface Batch {
  id: number;
  codigo: string;
  fase_actual: string;
  saldo_actual: number;
}

interface BatchFinancials {
  costo_alimento: number;
  costo_medicinas: number;
  costo_fijos: number;
  costo_total: number;
  gdp: number;
  ca: number;
  peso_inicial: number;
  peso_actual: number;
  saldo_lote: number;
}

const Performance: React.FC = () => {
  const { user } = useAuth();
  
  const [activeTab, setActiveTab] = useState<'weighings' | 'overheads' | 'analysis'>('analysis');
  
  const [weighings, setWeighings] = useState<WeighingLog[]>([]);
  const [overheads, setOverheads] = useState<OverheadCost[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  
  const [selectedBatchId, setSelectedBatchId] = useState<string>('');
  const [financials, setFinancials] = useState<BatchFinancials | null>(null);

  // Modals
  const [showWeighingModal, setShowWeighingModal] = useState(false);
  const [showOverheadModal, setShowOverheadModal] = useState(false);

  // Form states
  const [wgBatchId, setWgBatchId] = useState('');
  const [wgFecha, setWgFecha] = useState(new Date().toISOString().split('T')[0]);
  const [wgPeso, setWgPeso] = useState('');
  const [wgCant, setWgCant] = useState('5');
  const [wgNotes, setWgNotes] = useState('');

  const [ohConcepto, setOhConcepto] = useState('MANO_DE_OBRA');
  const [ohMonto, setOhMonto] = useState('');
  const [ohTipo, setOhTipo] = useState('MENSUAL');
  const [ohFecha, setOhFecha] = useState(new Date().toISOString().split('T')[0]);
  const [ohNotes, setOhNotes] = useState('');

  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      const bRes = await api.get('/batches');
      setBatches(bRes.data);
      if (bRes.data.length > 0 && !selectedBatchId) {
        setSelectedBatchId(bRes.data[0].id.toString());
      }

      const wgRes = await api.get('/weighings');
      setWeighings(wgRes.data);

      const ohRes = await api.get('/overheads');
      setOverheads(ohRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchFinancials = async (batchId: number) => {
    try {
      const res = await api.get(`/batches/${batchId}/financials`);
      setFinancials(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (selectedBatchId) {
      fetchFinancials(parseInt(selectedBatchId));
    }
  }, [selectedBatchId, weighings, overheads]);

  const handleCreateWeighing = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const payload = {
        batch_id: parseInt(wgBatchId),
        fecha: wgFecha,
        peso_promedio: parseFloat(wgPeso),
        cantidad_pesada: parseInt(wgCant),
        observaciones: wgNotes
      };
      await api.post('/weighings', payload);
      setShowWeighingModal(false);
      setWgBatchId('');
      setWgPeso('');
      setWgNotes('');
      fetchData();
    } catch (err: any) {
      setError(err.message || 'Error al registrar pesaje');
    }
  };

  const handleCreateOverhead = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const payload = {
        concepto: ohConcepto,
        monto: parseFloat(ohMonto),
        tipo: ohTipo,
        fecha: ohFecha,
        observaciones: ohNotes
      };
      await api.post('/overheads', payload);
      setShowOverheadModal(false);
      setOhMonto('');
      setOhNotes('');
      fetchData();
    } catch (err: any) {
      setError(err.message || 'Error al registrar costo');
    }
  };

  // Helper ratings for efficiency
  const getGdpBadge = (gdpVal: number) => {
    if (gdpVal <= 0) return <span className="bg-slate-100 text-slate-500 font-bold px-2 py-1 rounded text-xs">Sin registros</span>;
    if (gdpVal >= 0.75) return <span className="bg-emerald-100 text-emerald-800 font-bold px-2.5 py-1 rounded-lg text-xs flex items-center gap-1">Excelente ({gdpVal.toFixed(2)} kg/día)</span>;
    if (gdpVal >= 0.5) return <span className="bg-amber-100 text-amber-800 font-bold px-2.5 py-1 rounded-lg text-xs flex items-center gap-1">Promedio ({gdpVal.toFixed(2)} kg/día)</span>;
    return <span className="bg-red-100 text-red-800 font-bold px-2.5 py-1 rounded-lg text-xs flex items-center gap-1">Crítico ({gdpVal.toFixed(2)} kg/día)</span>;
  };

  const getFcrBadge = (fcrVal: number) => {
    if (fcrVal <= 0) return <span className="bg-slate-100 text-slate-500 font-bold px-2 py-1 rounded text-xs">Sin registros</span>;
    if (fcrVal <= 2.6) return <span className="bg-emerald-100 text-emerald-800 font-bold px-2.5 py-1 rounded-lg text-xs">Muy Eficiente ({fcrVal.toFixed(2)})</span>;
    if (fcrVal <= 3.1) return <span className="bg-amber-100 text-amber-800 font-bold px-2.5 py-1 rounded-lg text-xs">Estándar ({fcrVal.toFixed(2)})</span>;
    return <span className="bg-red-100 text-red-800 font-bold px-2.5 py-1 rounded-lg text-xs">Ineficiente ({fcrVal.toFixed(2)})</span>;
  };

  return (
    <div className="space-y-6">
      {/* Title Bar */}
      <div className="bg-white p-6 border border-slate-200 rounded-2xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800">Desempeño y Costos</h1>
          <p className="text-sm text-slate-500 mt-1">Monitoreo de curvas de peso, conversión alimenticia y rentabilidad financiera de lotes</p>
        </div>
        <div className="flex gap-2">
          {activeTab === 'weighings' && (
            <button
              onClick={() => setShowWeighingModal(true)}
              className="flex items-center gap-1.5 bg-primary-600 hover:bg-primary-500 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors shadow-lg shadow-primary-950/10"
            >
              <Plus size={16} /> Registrar Pesaje
            </button>
          )}
          {activeTab === 'overheads' && ['ADMIN_COOPERATIVA', 'PRODUCTOR'].includes(user?.rol || '') && (
            <button
              onClick={() => setShowOverheadModal(true)}
              className="flex items-center gap-1.5 bg-primary-600 hover:bg-primary-500 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors shadow-lg shadow-primary-950/10"
            >
              <Plus size={16} /> Registrar Costo Indirecto
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-6 text-sm font-medium">
        <button
          onClick={() => setActiveTab('analysis')}
          className={`pb-4 border-b-2 flex items-center gap-2 transition-colors ${
            activeTab === 'analysis' ? 'border-primary-500 text-primary-600 font-bold' : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <PieChart size={18} /> Rentabilidad de Lotes
        </button>
        <button
          onClick={() => setActiveTab('weighings')}
          className={`pb-4 border-b-2 flex items-center gap-2 transition-colors ${
            activeTab === 'weighings' ? 'border-primary-500 text-primary-600 font-bold' : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Scale size={18} /> Curvas de Pesaje
        </button>
        <button
          onClick={() => setActiveTab('overheads')}
          className={`pb-4 border-b-2 flex items-center gap-2 transition-colors ${
            activeTab === 'overheads' ? 'border-primary-500 text-primary-600 font-bold' : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Coins size={18} /> Costos Indirectos Granja
        </button>
      </div>

      {/* Panels */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        {activeTab === 'analysis' && (
          <div className="p-6 space-y-6">
            <div className="flex items-center gap-3 bg-slate-50 p-4 border border-slate-100 rounded-xl">
              <label className="text-sm font-bold text-slate-500 uppercase tracking-wider">Selecciona Lote a Analizar:</label>
              <select
                value={selectedBatchId}
                onChange={(e) => setSelectedBatchId(e.target.value)}
                className="px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-primary-500 text-sm font-semibold bg-white text-slate-700"
              >
                {batches.map(b => (
                  <option key={b.id} value={b.id}>{b.codigo} ({b.fase_actual})</option>
                ))}
              </select>
            </div>

            {financials ? (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Metrics detail column */}
                <div className="lg:col-span-2 space-y-6">
                  <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                    <TrendingUp className="text-primary-600" size={18} />
                    Desempeño Técnico y Conversión
                  </h3>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 border border-slate-100 rounded-xl bg-slate-50/50">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Ganancia Diaria de Peso (ADG/GDP)</span>
                      <div className="mt-2.5">{getGdpBadge(financials.gdp)}</div>
                      <p className="text-[11px] text-slate-400 mt-2">Promedio recomendado: &gt; 0.75 kg/día en levante y ceba.</p>
                    </div>
                    <div className="p-4 border border-slate-100 rounded-xl bg-slate-50/50">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Conversión Alimenticia (FCR/CA)</span>
                      <div className="mt-2.5">{getFcrBadge(financials.ca)}</div>
                      <p className="text-[11px] text-slate-400 mt-2">Proporción de kilos de alimento entregado por kilo de peso ganado.</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div className="p-4 border border-slate-150 rounded-xl text-center">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Peso Inicial</span>
                      <span className="text-lg font-black text-slate-800 block mt-1">{financials.peso_inicial} kg</span>
                    </div>
                    <div className="p-4 border border-slate-150 rounded-xl text-center">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Peso Promedio Actual</span>
                      <span className="text-lg font-black text-primary-600 block mt-1">{financials.peso_actual.toFixed(1)} kg</span>
                    </div>
                    <div className="p-4 border border-slate-150 rounded-xl text-center">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Animales en Lote</span>
                      <span className="text-lg font-black text-slate-800 block mt-1">{financials.saldo_lote} cerdos</span>
                    </div>
                  </div>
                </div>

                {/* Financial detail column */}
                <div className="lg:col-span-1 bg-slate-50 p-6 border border-slate-200 rounded-2xl space-y-6">
                  <div>
                    <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                      <DollarSign className="text-emerald-600" size={18} />
                      Resumen Técnico-Financiero
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">Estructura acumulada de costos operativos</p>
                  </div>

                  {/* Percentage bars for visual cost breakdown */}
                  <div className="space-y-4 text-xs font-semibold">
                    <div>
                      <div className="flex justify-between mb-1.5">
                        <span>Alimentación (Concentrados)</span>
                        <span className="text-slate-500">${financials.costo_alimento.toLocaleString()} COP</span>
                      </div>
                      <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                        <div 
                          className="bg-emerald-500 h-full rounded-full" 
                          style={{ width: `${financials.costo_total > 0 ? (financials.costo_alimento / financials.costo_total) * 100 : 0}%` }}
                        ></div>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between mb-1.5">
                        <span>Sanidad y Medicina</span>
                        <span className="text-slate-500">${financials.costo_medicinas.toLocaleString()} COP</span>
                      </div>
                      <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                        <div 
                          className="bg-blue-500 h-full rounded-full" 
                          style={{ width: `${financials.costo_total > 0 ? (financials.costo_medicinas / financials.costo_total) * 100 : 0}%` }}
                        ></div>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between mb-1.5">
                        <span>Fijos y Mano de Obra Prorrateada</span>
                        <span className="text-slate-500">${financials.costo_fijos.toLocaleString()} COP</span>
                      </div>
                      <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                        <div 
                          className="bg-purple-500 h-full rounded-full" 
                          style={{ width: `${financials.costo_total > 0 ? (financials.costo_fijos / financials.costo_total) * 100 : 0}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-slate-200 pt-4 space-y-2.5 text-sm">
                    <div className="flex justify-between text-slate-500">
                      <span>Costo Total Lote:</span>
                      <span className="font-bold text-slate-800">${financials.costo_total.toLocaleString()} COP</span>
                    </div>
                    <div className="flex justify-between text-slate-500">
                      <span>Costo Unitario / Cerdito:</span>
                      <span className="font-bold text-slate-800">
                        ${financials.saldo_lote > 0 ? (Math.round(financials.costo_total / financials.saldo_lote)).toLocaleString() : '0'} COP
                      </span>
                    </div>
                    <div className="flex justify-between text-slate-500">
                      <span>Costo por Kilogramo:</span>
                      <span className="font-bold text-primary-600 bg-primary-50 px-2 py-0.5 rounded">
                        ${financials.peso_actual > 0 ? (Math.round(financials.costo_total / (financials.peso_actual * (financials.saldo_lote || 1)))).toLocaleString() : '0'} COP
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-slate-400 text-sm">Selecciona un lote para analizar costos.</div>
            )}
          </div>
        )}

        {activeTab === 'weighings' && (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 text-xs font-semibold uppercase tracking-wider">
                <th className="px-6 py-4">Fecha</th>
                <th className="px-6 py-4">Lote Porcino</th>
                <th className="px-6 py-4 text-right">Peso Promedio</th>
                <th className="px-6 py-4 text-right">Muestra Pesada</th>
                <th className="px-6 py-4">Observaciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {weighings.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-8 text-slate-400">No hay registros de pesaje.</td>
                </tr>
              ) : (
                weighings.map((w) => (
                  <tr key={w.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-mono text-slate-500 flex items-center gap-1.5"><Calendar size={14} />{w.fecha}</td>
                    <td className="px-6 py-4 font-bold text-slate-800">{w.batch_codigo}</td>
                    <td className="px-6 py-4 text-right font-bold text-primary-600">{w.peso_promedio} kg</td>
                    <td className="px-6 py-4 text-right text-slate-500">{w.cantidad_pesada} animales</td>
                    <td className="px-6 py-4 text-slate-400 italic">"{w.observaciones || 'Pesaje de rutina.'}"</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}

        {activeTab === 'overheads' && (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 text-xs font-semibold uppercase tracking-wider">
                <th className="px-6 py-4">Fecha Registro</th>
                <th className="px-6 py-4">Concepto</th>
                <th className="px-6 py-4 text-right">Monto Indirecto</th>
                <th className="px-6 py-4">Frecuencia</th>
                <th className="px-6 py-4">Notas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {overheads.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-8 text-slate-400">No hay costos indirectos cargados.</td>
                </tr>
              ) : (
                overheads.map((o) => (
                  <tr key={o.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-mono text-slate-500 flex items-center gap-1.5"><Calendar size={14} />{o.fecha}</td>
                    <td className="px-6 py-4 font-bold text-slate-800">{o.concepto.replace('_', ' ')}</td>
                    <td className="px-6 py-4 text-right font-bold text-emerald-700">${o.monto.toLocaleString()} COP</td>
                    <td className="px-6 py-4 text-slate-500">{o.tipo}</td>
                    <td className="px-6 py-4 text-slate-400">{o.observaciones || '--'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Register Weighing Modal */}
      {showWeighingModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden">
            <div className="p-6 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <Scale className="text-primary-600" size={20} />
                Registrar Control de Pesaje
              </h2>
              <button onClick={() => setShowWeighingModal(false)} className="text-slate-400 hover:text-slate-600 text-lg font-bold">&times;</button>
            </div>
            
            <form onSubmit={handleCreateWeighing} className="p-6 space-y-4">
              {error && <div className="bg-red-55 border border-red-200 text-red-700 text-xs rounded-xl p-3">{error}</div>}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Lote Porcino</label>
                <select
                  required
                  value={wgBatchId}
                  onChange={(e) => setWgBatchId(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                >
                  <option value="">Seleccionar...</option>
                  {batches.map(b => (
                    <option key={b.id} value={b.id}>{b.codigo}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Peso Promedio (kg)</label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={wgPeso}
                    onChange={(e) => setWgPeso(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                    placeholder="ej. 45"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Cerdos Pesados (Muestra)</label>
                  <input
                    type="number"
                    required
                    value={wgCant}
                    onChange={(e) => setWgCant(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Fecha del Pesaje</label>
                <input
                  type="date"
                  required
                  value={wgFecha}
                  onChange={(e) => setWgFecha(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Observaciones</label>
                <textarea
                  value={wgNotes}
                  onChange={(e) => setWgNotes(e.target.value)}
                  rows={2}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                  placeholder="Detalles sobre el lote, etc..."
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowWeighingModal(false)} className="px-4 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-500 hover:bg-slate-50">Cancelar</button>
                <button type="submit" className="px-4 py-2.5 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-sm font-semibold">Guardar Pesaje</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Register Overhead Modal */}
      {showOverheadModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden">
            <div className="p-6 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <Coins className="text-primary-600" size={20} />
                Registrar Costo Operativo
              </h2>
              <button onClick={() => setShowOverheadModal(false)} className="text-slate-400 hover:text-slate-600 text-lg font-bold">&times;</button>
            </div>
            
            <form onSubmit={handleCreateOverhead} className="p-6 space-y-4">
              {error && <div className="bg-red-55 border border-red-200 text-red-700 text-xs rounded-xl p-3">{error}</div>}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Concepto del Costo</label>
                <select
                  value={ohConcepto}
                  onChange={(e) => setOhConcepto(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                >
                  <option value="MANO_DE_OBRA">Mano de Obra (Operarios)</option>
                  <option value="SERVICIOS">Servicios Públicos (Agua/Luz)</option>
                  <option value="ARRIENDO">Arriendo de Instalaciones</option>
                  <option value="OTROS">Otros Gastos Operacionales</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Monto ($ COP)</label>
                  <input
                    type="number"
                    required
                    value={ohMonto}
                    onChange={(e) => setOhMonto(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                    placeholder="ej. 500000"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Frecuencia</label>
                  <select
                    value={ohTipo}
                    onChange={(e) => setOhTipo(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                  >
                    <option value="MENSUAL">Mensual</option>
                    <option value="UNICO">Pago Único</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Fecha Registro</label>
                <input
                  type="date"
                  required
                  value={ohFecha}
                  onChange={(e) => setOhFecha(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Observaciones</label>
                <textarea
                  value={ohNotes}
                  onChange={(e) => setOhNotes(e.target.value)}
                  rows={2}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                  placeholder="Detalles del pago..."
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowOverheadModal(false)} className="px-4 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-500 hover:bg-slate-50">Cancelar</button>
                <button type="submit" className="px-4 py-2.5 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-sm font-semibold">Guardar Costo</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Performance;
