import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  QrCode, 
  Clock,
  Printer,
  Camera,
  ArrowRightLeft
} from 'lucide-react';

interface Corral {
  id: number;
  codigo: string;
  capacidad: number;
}

interface Batch {
  id: number;
  codigo: string;
  fase_actual: string;
  saldo_actual: number;
  corral_id: number;
}

interface QrLog {
  id: number;
  token_leido: string;
  tipo_entidad: string;
  fecha_hora: string;
  responsable_nombre?: string;
}

const QrManager: React.FC = () => {
  useAuth();
  
  const [activeTab, setActiveTab] = useState<'generate' | 'scan'>('scan');
  
  const [corrals, setCorrals] = useState<Corral[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [qrLogs, setQrLogs] = useState<QrLog[]>([]);

  // Scanning simulation states
  const [scannedBatch, setScannedBatch] = useState<Batch | null>(null);
  const [scannedCorral, setScannedCorral] = useState<Corral | null>(null);
  
  // Quick action states
  const [qtyToMove, setQtyToMove] = useState('');
  const [avgWeight, setAvgWeight] = useState('');
  const [notes, setNotes] = useState('');

  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const fetchData = async () => {
    try {
      const cRes = await api.get('/corrals?farm_id=1'); // active farm
      setCorrals(cRes.data);

      const bRes = await api.get('/batches?farm_id=1');
      setBatches(bRes.data);

      const logRes = await api.get('/qr-logs');
      setQrLogs(logRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleScanBatch = async (batchIdStr: string) => {
    if (!batchIdStr) return;
    setMessage(null);
    const batchId = parseInt(batchIdStr);
    const batch = batches.find(b => b.id === batchId);
    if (!batch) return;

    try {
      await api.post('/qr-logs', { token_leido: batch.codigo, tipo_entidad: 'LOTE' });
      setScannedBatch(batch);
      setScannedCorral(null);
      fetchData();
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Error al escanear lote' });
    }
  };

  const handleScanCorral = async (corralIdStr: string) => {
    if (!corralIdStr) return;
    setMessage(null);
    const corralId = parseInt(corralIdStr);
    const corral = corrals.find(c => c.id === corralId);
    if (!corral) return;

    try {
      await api.post('/qr-logs', { token_leido: corral.codigo, tipo_entidad: 'CORRAL' });
      setScannedCorral(corral);
      if (scannedBatch) {
        setQtyToMove(scannedBatch.saldo_actual.toString());
      }
      fetchData();
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Error al escanear corral' });
    }
  };

  const handleQuickTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scannedBatch || !scannedCorral) return;
    setMessage(null);

    try {
      const payload = {
        tipo: 'TRASLADO',
        cantidad: parseInt(qtyToMove),
        peso_promedio: avgWeight ? parseFloat(avgWeight) : null,
        corral_origen_id: scannedBatch.corral_id,
        corral_destino_id: scannedCorral.id,
        motivo: 'Traslado rápido vía escaneo QR',
        observaciones: notes
      };

      await api.post(`/lot-movements?batch_id=${scannedBatch.id}`, payload);
      setMessage({ type: 'success', text: `¡Traslado exitoso! Lote ${scannedBatch.codigo} movilizado al corral ${scannedCorral.codigo}.` });
      
      // Reset scanner
      setScannedBatch(null);
      setScannedCorral(null);
      setQtyToMove('');
      setAvgWeight('');
      setNotes('');
      fetchData();
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Error al completar el traslado' });
    }
  };

  return (
    <div className="space-y-6">
      {/* Title Bar */}
      <div className="bg-white p-6 border border-slate-200 rounded-2xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800">Escáner QR y Movilización</h1>
          <p className="text-sm text-slate-500 mt-1">Generación de etiquetas físicas para corrales y simulación de lecturas móviles para traslados rápidos</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-6 text-sm font-medium">
        <button
          onClick={() => setActiveTab('scan')}
          className={`pb-4 border-b-2 flex items-center gap-2 transition-colors ${
            activeTab === 'scan' ? 'border-primary-500 text-primary-600 font-bold' : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Camera size={18} /> Escáner Virtual (Cámara)
        </button>
        <button
          onClick={() => setActiveTab('generate')}
          className={`pb-4 border-b-2 flex items-center gap-2 transition-colors ${
            activeTab === 'generate' ? 'border-primary-500 text-primary-600 font-bold' : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Printer size={18} /> Generador de Tarjetas QR
        </button>
      </div>

      {/* Panel scan */}
      {activeTab === 'scan' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Virtual camera box */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-slate-900 aspect-square rounded-2xl relative border-4 border-slate-950 overflow-hidden flex flex-col justify-center items-center shadow-xl">
              {/* Scan target line animation */}
              <div className="absolute left-0 right-0 h-1 bg-primary-500/80 shadow-[0_0_8px_rgba(59,130,246,0.8)] animate-bounce z-10 top-1/2"></div>
              
              <QrCode size={96} className="text-slate-700 animate-pulse" />
              <span className="text-[10px] uppercase font-bold text-slate-500 mt-4 tracking-widest bg-slate-950 px-3 py-1 rounded-full">
                Buscando código QR...
              </span>
            </div>

            {/* Virtual Scan controls */}
            <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm space-y-4">
              <h3 className="font-bold text-slate-800 text-sm">Simulador de Lectura (Cámara)</h3>
              
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-2">Simular Lectura de Lote</label>
                <select
                  onChange={(e) => handleScanBatch(e.target.value)}
                  value={scannedBatch?.id || ''}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50 text-slate-700"
                >
                  <option value="">Apunta a un Lote...</option>
                  {batches.map(b => (
                    <option key={b.id} value={b.id}>{b.codigo} ({b.fase_actual})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-2">Simular Lectura de Corral</label>
                <select
                  onChange={(e) => handleScanCorral(e.target.value)}
                  value={scannedCorral?.id || ''}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl text-xs bg-slate-50 text-slate-700"
                >
                  <option value="">Apunta a un Corral...</option>
                  {corrals.map(c => (
                    <option key={c.id} value={c.id}>{c.codigo}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Ficha técnica or Action sheet */}
          <div className="lg:col-span-2 space-y-6">
            {message && (
              <div className={`p-4 rounded-xl border text-xs font-semibold ${
                message.type === 'success' ? 'bg-emerald-50 border-emerald-250 text-emerald-800' : 'bg-red-50 border-red-250 text-red-800'
              }`}>
                {message.text}
              </div>
            )}

            {scannedBatch && !scannedCorral && (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
                <div className="border-b border-slate-100 pb-4">
                  <span className="bg-primary-50 text-primary-700 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">Lector QR: Ficha de Lote</span>
                  <h2 className="text-xl font-extrabold text-slate-800 mt-2">{scannedBatch.codigo}</h2>
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div className="bg-slate-50 p-4 rounded-xl">
                    <span className="text-slate-400 font-medium">Ubicación Actual</span>
                    <span className="text-sm font-bold text-slate-800 block mt-1">Corral {corrals.find(c => c.id === scannedBatch.corral_id)?.codigo || scannedBatch.corral_id}</span>
                  </div>
                  <div className="bg-slate-50/50 p-4 rounded-xl">
                    <span className="text-slate-400 font-medium">Etapa Productiva</span>
                    <span className="text-sm font-bold text-slate-800 block mt-1">{scannedBatch.fase_actual}</span>
                  </div>
                </div>

                <p className="text-xs text-slate-400">
                  💡 *Escanea un corral de destino en la cámara virtual para iniciar la movilización rápida de este lote.*
                </p>
              </div>
            )}

            {scannedBatch && scannedCorral && (
              <form onSubmit={handleQuickTransfer} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
                <div className="border-b border-slate-100 pb-4 flex items-center justify-between">
                  <div>
                    <span className="bg-primary-50 text-primary-700 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase">Trazabilidad Móvil</span>
                    <h2 className="text-lg font-bold text-slate-800 mt-2 flex items-center gap-1.5">
                      Trasladar {scannedBatch.codigo} &rarr; Corral {scannedCorral.codigo}
                    </h2>
                  </div>
                  <ArrowRightLeft className="text-primary-600 animate-pulse" size={24} />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Cantidad a Trasladar</label>
                    <input
                      type="number"
                      required
                      value={qtyToMove}
                      onChange={(e) => setQtyToMove(e.target.value)}
                      className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
                      placeholder={`Máx: ${scannedBatch.saldo_actual}`}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Peso Promedio (kg)</label>
                    <input
                      type="number"
                      value={avgWeight}
                      onChange={(e) => setAvgWeight(e.target.value)}
                      className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
                      placeholder="Opcional"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Observaciones</label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={2.5}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-primary-500"
                    placeholder="Notas rápidas de movilización..."
                  />
                </div>

                <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() => { setScannedBatch(null); setScannedCorral(null); }}
                    className="px-4 py-2.5 border border-slate-200 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-50"
                  >
                    Cancelar
                  </button>
                  <button type="submit" className="px-4 py-2.5 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-xs font-bold">
                    Confirmar Traslado Rápido
                  </button>
                </div>
              </form>
            )}

            {!scannedBatch && !scannedCorral && (
              <div className="bg-slate-50 border border-slate-150 border-dashed p-12 text-center text-slate-400 text-xs rounded-2xl flex flex-col items-center justify-center">
                <Camera size={36} className="text-slate-300 mb-2" />
                Selecciona o "escanear" un lote en la cámara para consultar su estado o moverlo de corral.
              </div>
            )}

            {/* Read Log history */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
              <h3 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-1.5">
                <Clock size={16} className="text-primary-600" />
                Lecturas del Día
              </h3>
              <div className="space-y-2.5 max-h-[160px] overflow-y-auto pr-1">
                {qrLogs.map((l) => (
                  <div key={l.id} className="p-3 bg-slate-50 border border-slate-100 rounded-xl flex justify-between items-center text-xs">
                    <div>
                      <span className="font-bold text-slate-800">{l.token_leido}</span>
                      <span className="text-[10px] bg-primary-100 text-primary-800 font-bold px-1.5 py-0.5 rounded ml-2">{l.tipo_entidad}</span>
                    </div>
                    <span className="text-slate-400">{l.fecha_hora}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Panel generate */}
      {activeTab === 'generate' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Corrals cards list */}
          {corrals.map((c) => (
            <div key={c.id} className="bg-white border-2 border-slate-200 p-6 rounded-2xl text-center space-y-4 relative shadow-sm border-dashed">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <div className="text-left">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Tarjetas QR Corral</span>
                  <h4 className="font-black text-slate-850 text-base">{c.codigo}</h4>
                </div>
                <Printer size={16} className="text-slate-300 cursor-pointer hover:text-slate-500" />
              </div>

              {/* Renders image QR code using public api */}
              <div className="mx-auto border border-slate-150 p-2.5 rounded-xl w-fit bg-white">
                <img 
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=130x130&data=CORRAL:${c.id}`} 
                  alt={`QR Corral ${c.codigo}`} 
                  className="w-32 h-32"
                />
              </div>

              <div className="text-[10px] text-slate-400">
                Capacidad Máxima: {c.capacidad} cerdos
              </div>
            </div>
          ))}

          {/* Batches cards list */}
          {batches.map((b) => (
            <div key={b.id} className="bg-white border-2 border-slate-200 p-6 rounded-2xl text-center space-y-4 relative shadow-sm border-dashed">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <div className="text-left">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Tarjetas QR Lote</span>
                  <h4 className="font-black text-slate-850 text-base">{b.codigo}</h4>
                </div>
                <Printer size={16} className="text-slate-300 cursor-pointer hover:text-slate-500" />
              </div>

              <div className="mx-auto border border-slate-150 p-2.5 rounded-xl w-fit bg-white">
                <img 
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=130x130&data=LOTE:${b.id}`} 
                  alt={`QR Lote ${b.codigo}`} 
                  className="w-32 h-32"
                />
              </div>

              <div className="text-[10px] text-slate-400 flex justify-between px-2">
                <span>Fase: {b.fase_actual}</span>
                <span>Saldo: {b.saldo_actual}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default QrManager;
