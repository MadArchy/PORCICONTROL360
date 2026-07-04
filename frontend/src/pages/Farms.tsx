import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Plus, Home, MapPin, ClipboardList } from 'lucide-react';

interface Farm {
  id: number;
  nombre: string;
  rspp: string;
  ubicacion: string | null;
  cooperative_id: number | null;
  productor_id: number;
}

interface Corral {
  id: number;
  codigo: string;
  capacidad: number;
  farm_id: number;
}

const Farms: React.FC = () => {
  const { user: currentUser } = useAuth();
  const [farms, setFarms] = useState<Farm[]>([]);
  const [selectedFarm, setSelectedFarm] = useState<Farm | null>(null);
  const [corrals, setCorrals] = useState<Corral[]>([]);

  // Form Modals
  const [showFarmModal, setShowFarmModal] = useState(false);
  const [showCorralModal, setShowCorralModal] = useState(false);

  // Farm Form State
  const [farmNombre, setFarmNombre] = useState('');
  const [farmRspp, setFarmRspp] = useState('');
  const [farmUbicacion, setFarmUbicacion] = useState('');
  const [farmProductorId, setFarmProductorId] = useState('');

  // Corral Form State
  const [corralCodigo, setCorralCodigo] = useState('');
  const [corralCapacidad, setCorralCapacidad] = useState('');

  const [error, setError] = useState<string | null>(null);

  const fetchFarms = async () => {
    try {
      const res = await api.get('/farms');
      setFarms(res.data);
      if (res.data.length > 0 && !selectedFarm) {
        handleSelectFarm(res.data[0]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSelectFarm = async (farm: Farm) => {
    setSelectedFarm(farm);
    try {
      const res = await api.get(`/corrals?farm_id=${farm.id}`);
      setCorrals(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchFarms();
  }, []);

  const handleCreateFarm = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      const payload = {
        nombre: farmNombre,
        rspp: farmRspp,
        ubicacion: farmUbicacion,
        productor_id: farmProductorId ? parseInt(farmProductorId) : (currentUser?.id || 1),
        cooperative_id: 1
      };

      const res = await api.post('/farms', payload);
      setShowFarmModal(false);
      setFarmNombre('');
      setFarmRspp('');
      setFarmUbicacion('');
      setFarmProductorId('');
      fetchFarms();
      handleSelectFarm(res.data);
    } catch (err: any) {
      setError(err.message || 'Error al crear granja');
    }
  };

  const handleCreateCorral = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFarm) return;
    setError(null);

    try {
      const payload = {
        codigo: corralCodigo,
        capacidad: parseInt(corralCapacidad),
        farm_id: selectedFarm.id
      };

      await api.post('/corrals', payload);
      setShowCorralModal(false);
      setCorralCodigo('');
      setCorralCapacidad('');
      handleSelectFarm(selectedFarm);
    } catch (err: any) {
      setError(err.message || 'Error al crear corral');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Left side - Farms List */}
      <div className="lg:col-span-1 space-y-6">
        <div className="bg-white p-6 border border-slate-200 rounded-2xl shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold text-slate-800">Granjas</h2>
            {['ADMIN_COOPERATIVA', 'PRODUCTOR'].includes(currentUser?.rol || '') && (
              <button
                onClick={() => setShowFarmModal(true)}
                className="p-2 bg-primary-50 text-primary-700 hover:bg-primary-100 rounded-xl transition-colors"
              >
                <Plus size={20} />
              </button>
            )}
          </div>

          <div className="space-y-2">
            {farms.map((f) => (
              <button
                key={f.id}
                onClick={() => handleSelectFarm(f)}
                className={`w-full text-left p-4 rounded-xl border transition-all ${
                  selectedFarm?.id === f.id
                    ? 'border-primary-500 bg-primary-50/10 shadow-sm'
                    : 'border-slate-100 hover:bg-slate-50'
                }`}
              >
                <div className="font-bold text-slate-800">{f.nombre}</div>
                <div className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                  <ClipboardList size={12} /> {f.rspp}
                </div>
                {f.ubicacion && (
                  <div className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
                    <MapPin size={12} /> {f.ubicacion}
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right side - Farm Details and Corrals */}
      <div className="lg:col-span-2 space-y-6">
        {selectedFarm ? (
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 space-y-6">
            {/* Header info */}
            <div className="border-b border-slate-100 pb-6 flex justify-between items-start">
              <div>
                <h1 className="text-2xl font-extrabold text-slate-800">{selectedFarm.nombre}</h1>
                <div className="text-sm text-slate-500 mt-1 flex items-center gap-1.5">
                  <MapPin size={16} className="text-primary-600" /> {selectedFarm.ubicacion || 'Sin ubicación registrada'}
                </div>
              </div>
              <div className="text-right">
                <span className="text-xs font-semibold text-slate-400 uppercase block">Registro RSPP</span>
                <span className="text-sm font-mono font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg mt-1 inline-block">
                  {selectedFarm.rspp}
                </span>
              </div>
            </div>

            {/* Corrals Listing */}
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-slate-800">Corrales Registrados</h3>
                {['ADMIN_COOPERATIVA', 'PRODUCTOR'].includes(currentUser?.rol || '') && (
                  <button
                    onClick={() => setShowCorralModal(true)}
                    className="flex items-center gap-1.5 bg-primary-600 hover:bg-primary-500 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition-colors"
                  >
                    <Plus size={14} /> Nuevo Corral
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {corrals.length === 0 ? (
                  <div className="col-span-2 text-center py-8 text-slate-400 text-sm">
                    No hay corrales registrados para esta granja.
                  </div>
                ) : (
                  corrals.map((c) => (
                    <div key={c.id} className="p-4 border border-slate-100 rounded-xl bg-slate-50/50 flex justify-between items-center">
                      <div>
                        <div className="font-bold text-slate-850">{c.codigo}</div>
                        <div className="text-xs text-slate-400 mt-0.5">Capacidad Máxima</div>
                      </div>
                      <div className="text-right">
                        <span className="text-lg font-extrabold text-primary-600">{c.capacidad}</span>
                        <span className="text-xs text-slate-400 block">cerdos</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-12 text-center text-slate-400 text-sm">
            Selecciona una granja para ver sus corrales y detalles.
          </div>
        )}
      </div>

      {/* Farm Create Modal */}
      {showFarmModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden">
            <div className="p-6 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <Home className="text-primary-600" size={20} />
                Registrar Nueva Granja
              </h2>
              <button onClick={() => setShowFarmModal(false)} className="text-slate-400 hover:text-slate-600 text-lg font-bold">&times;</button>
            </div>
            <form onSubmit={handleCreateFarm} className="p-6 space-y-4">
              {error && <div className="bg-red-55 border border-red-200 text-red-700 text-xs rounded-xl p-3">{error}</div>}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Nombre de la Granja</label>
                <input
                  type="text"
                  required
                  value={farmNombre}
                  onChange={(e) => setFarmNombre(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                  placeholder="ej. Granja Las Mercedes"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Registro Sanitario (RSPP)</label>
                <input
                  type="text"
                  required
                  value={farmRspp}
                  onChange={(e) => setFarmRspp(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                  placeholder="ej. RSPP-43210"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Ubicación</label>
                <input
                  type="text"
                  required
                  value={farmUbicacion}
                  onChange={(e) => setFarmUbicacion(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                  placeholder="ej. Chinácota, N.S."
                />
              </div>
              {currentUser?.rol === 'ADMIN_COOPERATIVA' && (
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">ID del Productor Responsable</label>
                  <input
                    type="number"
                    required
                    value={farmProductorId}
                    onChange={(e) => setFarmProductorId(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                    placeholder="ej. 2"
                  />
                </div>
              )}
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowFarmModal(false)} className="px-4 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-500 hover:bg-slate-50">Cancelar</button>
                <button type="submit" className="px-4 py-2.5 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-sm font-semibold">Guardar Granja</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Corral Create Modal */}
      {showCorralModal && selectedFarm && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden">
            <div className="p-6 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <ClipboardList className="text-primary-600" size={20} />
                Agregar Corral a {selectedFarm.nombre}
              </h2>
              <button onClick={() => setShowCorralModal(false)} className="text-slate-400 hover:text-slate-600 text-lg font-bold">&times;</button>
            </div>
            <form onSubmit={handleCreateCorral} className="p-6 space-y-4">
              {error && <div className="bg-red-55 border border-red-200 text-red-700 text-xs rounded-xl p-3">{error}</div>}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Código o Identificador del Corral</label>
                <input
                  type="text"
                  required
                  value={corralCodigo}
                  onChange={(e) => setCorralCodigo(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                  placeholder="ej. Corral Levante C-1"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Capacidad Máxima (Cerdos)</label>
                <input
                  type="number"
                  required
                  value={corralCapacidad}
                  onChange={(e) => setCorralCapacidad(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                  placeholder="ej. 50"
                />
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowCorralModal(false)} className="px-4 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-500 hover:bg-slate-50">Cancelar</button>
                <button type="submit" className="px-4 py-2.5 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-sm font-semibold">Guardar Corral</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Farms;
