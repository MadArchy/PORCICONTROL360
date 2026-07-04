import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Plus, Sparkles, Calendar, Tag, Compass, CheckCircle } from 'lucide-react';

interface Animal {
  id: number;
  codigo: string;
  lote_id: number | null;
  granja_id: number;
  sexo: string;
  raza: string | null;
  es_reproductor: boolean;
  estado: string;
  fecha_ingreso: string;
}

interface AnimalMovement {
  id: number;
  animal_id: number;
  tipo: string;
  corral_origen_id: number | null;
  corral_destino_id: number | null;
  lote_origen_id: number | null;
  lote_destino_id: number | null;
  fecha: string;
  motivo: string | null;
  observaciones: string | null;
}

const Animals: React.FC = () => {
  useAuth();
  
  const [farms, setFarms] = useState<any[]>([]);
  const [selectedFarmId, setSelectedFarmId] = useState<string>('');
  
  const [animals, setAnimals] = useState<Animal[]>([]);
  const [selectedAnimal, setSelectedAnimal] = useState<Animal | null>(null);
  const [movements, setMovements] = useState<AnimalMovement[]>([]);

  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Form states
  const [codigo, setCodigo] = useState('');
  const [sexo, setSexo] = useState('HEMBRA');
  const [raza, setRaza] = useState('');
  const [esReproductor, setEsReproductor] = useState(true);
  const [fechaIngreso, setFechaIngreso] = useState(new Date().toISOString().split('T')[0]);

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

  const fetchAnimals = async (farmId: number) => {
    try {
      const res = await api.get(`/animals?farm_id=${farmId}`);
      setAnimals(res.data);
      if (res.data.length > 0) {
        handleSelectAnimal(res.data[0]);
      } else {
        setSelectedAnimal(null);
        setMovements([]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSelectAnimal = async (animal: Animal) => {
    setSelectedAnimal(animal);
    try {
      const res = await api.get(`/animal-movements?animal_id=${animal.id}`);
      setMovements(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchFarms();
  }, []);

  useEffect(() => {
    if (selectedFarmId) {
      fetchAnimals(parseInt(selectedFarmId));
    }
  }, [selectedFarmId]);

  const handleCreateAnimal = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      const payload = {
        codigo,
        granja_id: parseInt(selectedFarmId),
        sexo,
        raza,
        es_reproductor: esReproductor,
        fecha_ingreso: fechaIngreso
      };

      const res = await api.post('/animals', payload);
      setShowCreateModal(false);
      setCodigo('');
      setRaza('');
      
      fetchAnimals(parseInt(selectedFarmId));
      handleSelectAnimal(res.data);
    } catch (err: any) {
      setError(err.message || 'Error al crear animal');
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Selector Selector */}
      <div className="bg-white p-6 border border-slate-200 rounded-2xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800">Animales de Alto Valor</h1>
          <p className="text-sm text-slate-500 mt-1">Gestión individualizada y trazabilidad para reproductoras y verracos clave</p>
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
        {/* Left list panel */}
        <div className="lg:col-span-1 bg-white p-6 border border-slate-200 rounded-2xl shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold text-slate-800">Reproductores</h2>
            <button
              onClick={() => setShowCreateModal(true)}
              className="p-2 bg-primary-50 text-primary-700 hover:bg-primary-100 rounded-xl transition-colors"
            >
              <Plus size={20} />
            </button>
          </div>

          <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
            {animals.length === 0 ? (
              <div className="text-center py-8 text-slate-400 text-sm">No hay animales registrados.</div>
            ) : (
              animals.map((a) => (
                <button
                  key={a.id}
                  onClick={() => handleSelectAnimal(a)}
                  className={`w-full text-left p-4 rounded-xl border transition-all ${
                    selectedAnimal?.id === a.id
                      ? 'border-primary-500 bg-primary-50/10 shadow-sm'
                      : 'border-slate-100 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <div className="font-bold text-slate-800 flex items-center gap-1.5">
                      <Tag size={14} className="text-primary-600" />
                      {a.codigo}
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      a.sexo === 'HEMBRA' ? 'bg-pink-100 text-pink-850' : 'bg-blue-100 text-blue-850'
                    }`}>
                      {a.sexo}
                    </span>
                  </div>
                  <div className="mt-2 text-xs text-slate-400 flex justify-between items-center">
                    <span>Raza: {a.raza || 'Indefinida'}</span>
                    <span className="text-emerald-600 font-bold">Activo</span>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Right Detail panel */}
        <div className="lg:col-span-2 space-y-6">
          {selectedAnimal ? (
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 space-y-6">
              {/* Header */}
              <div className="border-b border-slate-100 pb-6">
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-2xl font-extrabold text-slate-800 flex items-center gap-2">
                      <Tag className="text-primary-600" size={24} />
                      {selectedAnimal.codigo}
                    </h2>
                    <p className="text-sm text-slate-500 mt-1 flex items-center gap-1.5">
                      <Calendar size={14} /> Fecha Ingreso: {selectedAnimal.fecha_ingreso}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
                    <CheckCircle size={12} />
                    {selectedAnimal.estado}
                  </span>
                </div>
              </div>

              {/* Attributes card */}
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-slate-50 p-4 rounded-xl text-center">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Sexo</span>
                  <span className="text-base font-bold text-slate-850 mt-1 block">{selectedAnimal.sexo}</span>
                </div>
                <div className="bg-slate-50 p-4 rounded-xl text-center">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Raza</span>
                  <span className="text-base font-bold text-slate-850 mt-1 block">{selectedAnimal.raza || 'Indefinida'}</span>
                </div>
                <div className="bg-slate-50 p-4 rounded-xl text-center">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Tipo</span>
                  <span className="text-base font-bold text-primary-600 mt-1 block">
                    {selectedAnimal.es_reproductor ? 'Reproductor F1' : 'Comercial'}
                  </span>
                </div>
              </div>

              {/* Animal movement / history logs */}
              <div>
                <h3 className="text-base font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <Compass size={18} className="text-primary-600" />
                  Historial de Ubicaciones
                </h3>
                
                <div className="relative border-l-2 border-slate-100 pl-4 space-y-6 ml-2">
                  {movements.map((m) => (
                    <div key={m.id} className="relative">
                      <div className="absolute -left-[23px] top-1.5 p-1 rounded-full border-2 border-white text-white bg-primary-600">
                        <Sparkles size={10} />
                      </div>
                      <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-100">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-bold uppercase tracking-wide text-slate-700">{m.tipo.replace('_', ' ')}</span>
                          <span className="text-xs text-slate-400">{m.fecha}</span>
                        </div>
                        {m.observaciones && <p className="text-xs text-slate-500 mt-1 bg-white p-2 border border-slate-100 rounded-lg">{m.observaciones}</p>}
                        {m.motivo && <span className="text-xs text-slate-400 block mt-1">Causa: {m.motivo}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-12 text-center text-slate-400 text-sm">
              Selecciona un animal para ver sus registros.
            </div>
          )}
        </div>
      </div>

      {/* Animal Register Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden">
            <div className="p-6 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <Tag className="text-primary-600" size={20} />
                Registrar Reproductor
              </h2>
              <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-slate-600 text-lg font-bold">&times;</button>
            </div>
            
            <form onSubmit={handleCreateAnimal} className="p-6 space-y-4">
              {error && <div className="bg-red-55 border border-red-200 text-red-700 text-xs rounded-xl p-3">{error}</div>}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Tatuaje / Chapeta del Animal</label>
                <input
                  type="text"
                  required
                  value={codigo}
                  onChange={(e) => setCodigo(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                  placeholder="ej. MA-F1-105"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Sexo</label>
                  <select
                    value={sexo}
                    onChange={(e) => setSexo(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                  >
                    <option value="HEMBRA">Hembra</option>
                    <option value="MACHO">Macho</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Raza</label>
                  <input
                    type="text"
                    value={raza}
                    onChange={(e) => setRaza(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                    placeholder="ej. Landrace / Duroc"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="esReproductor"
                  checked={esReproductor}
                  onChange={(e) => setEsReproductor(e.target.checked)}
                  className="rounded text-primary-600 focus:ring-primary-500"
                />
                <label htmlFor="esReproductor" className="text-xs font-bold text-slate-500 uppercase tracking-wider cursor-pointer">Es reproductor activo</label>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Fecha de Ingreso</label>
                <input
                  type="date"
                  required
                  value={fechaIngreso}
                  onChange={(e) => setFechaIngreso(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowCreateModal(false)} className="px-4 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-500 hover:bg-slate-50">Cancelar</button>
                <button type="submit" className="px-4 py-2.5 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-sm font-semibold">Guardar Animal</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Animals;
