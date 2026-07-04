import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  Plus, 
  HeartPulse, 
  ShieldCheck, 
  Clipboard, 
  AlertOctagon, 
  CheckCircle,
  FileText,
  Calendar,
  UserCheck
} from 'lucide-react';

interface Product {
  id: number;
  nombre: string;
  categoria: string;
  unidad_medida: string;
}

interface Batch {
  id: number;
  codigo: string;
}

interface Treatment {
  id: number;
  batch_id: number | null;
  animal_id: number | null;
  product_id: number;
  dosis: string;
  fecha_inicio: string;
  periodo_retiro_dias: number;
  fecha_vencimiento_retiro: string;
  veterinario_id: number | null;
  estado: string;
  observaciones: string | null;
  product_nombre?: string;
  batch_codigo?: string;
  veterinario_nombre?: string;
}

interface BiosecurityCheck {
  id: number;
  farm_id: number;
  fecha: string;
  responsable_id: number;
  aprobado: boolean;
  observaciones: string | null;
  responsable_nombre?: string;
}

interface VeterinaryVisit {
  id: number;
  farm_id: number;
  fecha: string;
  veterinario_id: number;
  diagnostico: string;
  recomendaciones: string | null;
  veterinario_nombre?: string;
}

const Sanitary: React.FC = () => {
  const { user } = useAuth();
  
  const [activeTab, setActiveTab] = useState<'treatments' | 'biosecurity' | 'visits'>('treatments');
  
  const [treatments, setTreatments] = useState<Treatment[]>([]);
  const [checks, setChecks] = useState<BiosecurityCheck[]>([]);
  const [visits, setVisits] = useState<VeterinaryVisit[]>([]);
  
  const [products, setProducts] = useState<Product[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);

  // Modals
  const [showTxModal, setShowTxModal] = useState(false);
  const [showCheckModal, setShowCheckModal] = useState(false);
  const [showVisitModal, setShowVisitModal] = useState(false);

  // Form states
  const [txBatchId, setTxBatchId] = useState('');
  const [txProdId, setTxProdId] = useState('');
  const [txDosis, setTxDosis] = useState('');
  const [txInicio, setTxInicio] = useState(new Date().toISOString().split('T')[0]);
  const [txRetiro, setTxRetiro] = useState('0');
  const [txNotes, setTxNotes] = useState('');

  const [bioAprobado, setBioAprobado] = useState(true);
  const [bioNotes, setBioNotes] = useState('');

  const [visitFecha, setVisitFecha] = useState(new Date().toISOString().split('T')[0]);
  const [visitDiag, setVisitDiag] = useState('');
  const [visitRec, setVisitRec] = useState('');

  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      const txRes = await api.get('/treatments');
      setTreatments(txRes.data);
      
      const checkRes = await api.get('/biosecurity');
      setChecks(checkRes.data);
      
      const visitRes = await api.get('/visits');
      setVisits(visitRes.data);

      const prodRes = await api.get('/products');
      setProducts(prodRes.data.filter((p: any) => p.categoria === 'MEDICAMENTO' || p.categoria === 'VACUNA'));

      const batchRes = await api.get('/batches');
      setBatches(batchRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateTreatment = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const payload = {
        batch_id: txBatchId ? parseInt(txBatchId) : null,
        product_id: parseInt(txProdId),
        dosis: txDosis,
        fecha_inicio: txInicio,
        periodo_retiro_dias: parseInt(txRetiro),
        observaciones: txNotes
      };
      await api.post('/treatments', payload);
      setShowTxModal(false);
      setTxBatchId('');
      setTxProdId('');
      setTxDosis('');
      setTxRetiro('0');
      setTxNotes('');
      fetchData();
    } catch (err: any) {
      setError(err.message || 'Error al registrar tratamiento');
    }
  };

  const handleCompleteTreatment = async (txId: number) => {
    try {
      await api.patch(`/treatments/${txId}`, { estado: 'COMPLETADO' });
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateBiosecurity = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const payload = {
        aprobado: bioAprobado,
        observaciones: bioNotes
      };
      await api.post('/biosecurity', payload);
      setShowCheckModal(false);
      setBioNotes('');
      fetchData();
    } catch (err: any) {
      setError(err.message || 'Error al registrar bioseguridad');
    }
  };

  const handleCreateVisit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const payload = {
        fecha: visitFecha,
        diagnostico: visitDiag,
        recomendaciones: visitRec
      };
      await api.post('/visits', payload);
      setShowVisitModal(false);
      setVisitDiag('');
      setVisitRec('');
      fetchData();
    } catch (err: any) {
      setError(err.message || 'Error al registrar visita');
    }
  };

  return (
    <div className="space-y-6">
      {/* Title Bar */}
      <div className="bg-white p-6 border border-slate-200 rounded-2xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800">Sanidad y Bioseguridad</h1>
          <p className="text-sm text-slate-500 mt-1">Tratamientos veterinarios, control de periodos de retiro sanitario y visitas de inspección técnica</p>
        </div>
        <div className="flex gap-2">
          {activeTab === 'treatments' && ['ADMIN_COOPERATIVA', 'VETERINARIO', 'PRODUCTOR'].includes(user?.rol || '') && (
            <button
              onClick={() => setShowTxModal(true)}
              className="flex items-center gap-1.5 bg-primary-600 hover:bg-primary-500 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors shadow-lg shadow-primary-950/10"
            >
              <Plus size={16} /> Registrar Tratamiento
            </button>
          )}
          {activeTab === 'biosecurity' && (
            <button
              onClick={() => setShowCheckModal(true)}
              className="flex items-center gap-1.5 bg-primary-600 hover:bg-primary-500 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors shadow-lg shadow-primary-950/10"
            >
              <Plus size={16} /> Evaluar Bioseguridad
            </button>
          )}
          {activeTab === 'visits' && ['ADMIN_COOPERATIVA', 'VETERINARIO'].includes(user?.rol || '') && (
            <button
              onClick={() => setShowVisitModal(true)}
              className="flex items-center gap-1.5 bg-primary-600 hover:bg-primary-500 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors shadow-lg shadow-primary-950/10"
            >
              <Plus size={16} /> Registrar Visita
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-6 text-sm font-medium">
        <button
          onClick={() => setActiveTab('treatments')}
          className={`pb-4 border-b-2 flex items-center gap-2 transition-colors ${
            activeTab === 'treatments' ? 'border-primary-500 text-primary-600 font-bold' : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <HeartPulse size={18} /> Tratamientos Clínicos
        </button>
        <button
          onClick={() => setActiveTab('biosecurity')}
          className={`pb-4 border-b-2 flex items-center gap-2 transition-colors ${
            activeTab === 'biosecurity' ? 'border-primary-500 text-primary-600 font-bold' : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <ShieldCheck size={18} /> Control de Bioseguridad
        </button>
        <button
          onClick={() => setActiveTab('visits')}
          className={`pb-4 border-b-2 flex items-center gap-2 transition-colors ${
            activeTab === 'visits' ? 'border-primary-500 text-primary-600 font-bold' : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Clipboard size={18} /> Visitas Técnicas
        </button>
      </div>

      {/* Panels */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        {activeTab === 'treatments' && (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 text-xs font-semibold uppercase tracking-wider">
                <th className="px-6 py-4">Lote Porcino</th>
                <th className="px-6 py-4">Medicamento / Vacuna</th>
                <th className="px-6 py-4">Dosis</th>
                <th className="px-6 py-4">Periodo Retiro</th>
                <th className="px-6 py-4">Veterinario</th>
                <th className="px-6 py-4">Estado</th>
                <th className="px-6 py-4 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {treatments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-slate-400">No hay tratamientos clínicos registrados.</td>
                </tr>
              ) : (
                treatments.map((t) => {
                  const today = new Date();
                  today.setHours(0,0,0,0);
                  const vencRetiro = new Date(t.fecha_vencimiento_retiro);
                  vencRetiro.setHours(0,0,0,0);
                  const isRetiroActivo = t.estado === 'ACTIVO' && vencRetiro.getTime() >= today.getTime();

                  return (
                    <tr key={t.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 font-bold text-slate-850">{t.batch_codigo}</td>
                      <td className="px-6 py-4 text-slate-700 font-semibold">{t.product_nombre}</td>
                      <td className="px-6 py-4 text-slate-500">{t.dosis}</td>
                      <td className="px-6 py-4">
                        {isRetiroActivo ? (
                          <span className="bg-red-50 border border-red-200 text-red-700 text-xs font-bold px-2.5 py-1 rounded-lg flex items-center gap-1.5 w-fit">
                            <AlertOctagon size={13} />
                            Retiro Activo ({t.periodo_retiro_dias}d)
                          </span>
                        ) : (
                          <span className="text-slate-400 text-xs font-medium">Libre de retiro</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-slate-500">{t.veterinario_nombre}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                          t.estado === 'ACTIVO' ? 'bg-primary-50 text-primary-700' : 'bg-emerald-50 text-emerald-700'
                        }`}>
                          {t.estado}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        {t.estado === 'ACTIVO' && (
                          <button
                            onClick={() => handleCompleteTreatment(t.id)}
                            className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold px-3 py-1.5 rounded-lg transition-colors"
                          >
                            Finalizar
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        )}

        {activeTab === 'biosecurity' && (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 text-xs font-semibold uppercase tracking-wider">
                <th className="px-6 py-4">Fecha Evaluación</th>
                <th className="px-6 py-4">Resultado</th>
                <th className="px-6 py-4">Responsable</th>
                <th className="px-6 py-4">Observaciones del Control</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {checks.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center py-8 text-slate-400">No hay listas de verificación de bioseguridad registradas.</td>
                </tr>
              ) : (
                checks.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-mono text-slate-500 flex items-center gap-1.5"><Calendar size={14} />{c.fecha}</td>
                    <td className="px-6 py-4">
                      {c.aprobado ? (
                        <span className="bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full text-xs font-bold flex items-center gap-1 w-fit"><CheckCircle size={12} /> Aprobado</span>
                      ) : (
                        <span className="bg-red-50 text-red-700 px-2 py-0.5 rounded-full text-xs font-bold flex items-center gap-1 w-fit"><AlertOctagon size={12} /> Requiere Ajustes</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-slate-500 font-semibold">{c.responsable_nombre}</td>
                    <td className="px-6 py-4 text-slate-500">{c.observaciones || 'Inspección conforme.'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}

        {activeTab === 'visits' && (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 text-xs font-semibold uppercase tracking-wider">
                <th className="px-6 py-4">Fecha</th>
                <th className="px-6 py-4">Veterinario Inspector</th>
                <th className="px-6 py-4">Diagnóstico Clínico</th>
                <th className="px-6 py-4">Recomendaciones Clave</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {visits.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center py-8 text-slate-400">No hay visitas de inspección técnica registradas.</td>
                </tr>
              ) : (
                visits.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-mono text-slate-500 flex items-center gap-1.5"><Calendar size={14} />{v.fecha}</td>
                    <td className="px-6 py-4 font-semibold text-slate-800 flex items-center gap-1.5"><UserCheck size={14} className="text-primary-600" />{v.veterinario_nombre}</td>
                    <td className="px-6 py-4 text-slate-700">{v.diagnostico}</td>
                    <td className="px-6 py-4 text-slate-500 italic">"{v.recomendaciones || 'Sin recomendaciones.'}"</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Register Treatment Modal */}
      {showTxModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden">
            <div className="p-6 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <HeartPulse className="text-primary-600" size={20} />
                Registrar Tratamiento Clínico
              </h2>
              <button onClick={() => setShowTxModal(false)} className="text-slate-400 hover:text-slate-600 text-lg font-bold">&times;</button>
            </div>
            
            <form onSubmit={handleCreateTreatment} className="p-6 space-y-4">
              {error && <div className="bg-red-55 border border-red-200 text-red-700 text-xs rounded-xl p-3">{error}</div>}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Seleccionar Lote Porcino</label>
                <select
                  required
                  value={txBatchId}
                  onChange={(e) => setTxBatchId(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                >
                  <option value="">Seleccionar...</option>
                  {batches.map(b => (
                    <option key={b.id} value={b.id}>{b.codigo}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Seleccionar Fármaco / Vacuna</label>
                <select
                  required
                  value={txProdId}
                  onChange={(e) => setTxProdId(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                >
                  <option value="">Seleccionar...</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.nombre}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Dosis Recomendada</label>
                  <input
                    type="text"
                    required
                    value={txDosis}
                    onChange={(e) => setTxDosis(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                    placeholder="ej. 5ml por animal"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Periodo Retiro (Días)</label>
                  <input
                    type="number"
                    required
                    value={txRetiro}
                    onChange={(e) => setTxRetiro(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Fecha Inicio del Tratamiento</label>
                <input
                  type="date"
                  required
                  value={txInicio}
                  onChange={(e) => setTxInicio(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Observaciones Clínicas</label>
                <textarea
                  value={txNotes}
                  onChange={(e) => setTxNotes(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                  placeholder="Detalles del diagnóstico o sintomatología..."
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowTxModal(false)} className="px-4 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-500 hover:bg-slate-50">Cancelar</button>
                <button type="submit" className="px-4 py-2.5 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-sm font-semibold">Guardar Tratamiento</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Biosecurity Checklist Modal */}
      {showCheckModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden">
            <div className="p-6 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <ShieldCheck className="text-primary-600" size={20} />
                Lista de Chequeo de Bioseguridad
              </h2>
              <button onClick={() => setShowCheckModal(false)} className="text-slate-400 hover:text-slate-600 text-lg font-bold">&times;</button>
            </div>
            
            <form onSubmit={handleCreateBiosecurity} className="p-6 space-y-4">
              {error && <div className="bg-red-55 border border-red-200 text-red-700 text-xs rounded-xl p-3">{error}</div>}
              
              <div className="flex items-center gap-2.5 bg-slate-50 p-4 border border-slate-100 rounded-xl">
                <input
                  type="checkbox"
                  id="bioAprobado"
                  checked={bioAprobado}
                  onChange={(e) => setBioAprobado(e.target.checked)}
                  className="rounded text-primary-600 focus:ring-primary-500 h-4.5 w-4.5"
                />
                <label htmlFor="bioAprobado" className="text-xs font-extrabold text-slate-700 uppercase tracking-wider cursor-pointer">
                  ¿La granja cumple con los estándares sanitarios hoy?
                </label>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Observaciones del Control</label>
                <textarea
                  value={bioNotes}
                  onChange={(e) => setBioNotes(e.target.value)}
                  required
                  rows={3.5}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                  placeholder="Detalla si hubo novedades en arcos de desinfección, control de plagas o bitácora de visitas..."
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowCheckModal(false)} className="px-4 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-500 hover:bg-slate-50">Cancelar</button>
                <button type="submit" className="px-4 py-2.5 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-sm font-semibold">Guardar Registro</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Technical Visit Modal */}
      {showVisitModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden">
            <div className="p-6 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <FileText className="text-primary-600" size={20} />
                Registrar Visita de Inspección Técnica
              </h2>
              <button onClick={() => setShowVisitModal(false)} className="text-slate-400 hover:text-slate-600 text-lg font-bold">&times;</button>
            </div>
            
            <form onSubmit={handleCreateVisit} className="p-6 space-y-4">
              {error && <div className="bg-red-55 border border-red-200 text-red-700 text-xs rounded-xl p-3">{error}</div>}
              
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Fecha de la Visita</label>
                <input
                  type="date"
                  required
                  value={visitFecha}
                  onChange={(e) => setVisitFecha(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Diagnóstico / Estado Encontrado</label>
                <textarea
                  value={visitDiag}
                  onChange={(e) => setVisitDiag(e.target.value)}
                  required
                  rows={3}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                  placeholder="Detalla el estado general de los lotes y corrales de la granja..."
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Recomendaciones Clave</label>
                <textarea
                  value={visitRec}
                  onChange={(e) => setVisitRec(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                  placeholder="Acciones correctivas o preventivas a realizar..."
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowVisitModal(false)} className="px-4 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-500 hover:bg-slate-50">Cancelar</button>
                <button type="submit" className="px-4 py-2.5 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-sm font-semibold">Guardar Visita</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sanitary;
