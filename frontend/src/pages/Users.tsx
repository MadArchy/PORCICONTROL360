import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Plus, UserPlus, Shield, CheckCircle, AlertTriangle } from 'lucide-react';

interface User {
  id: number;
  email: string;
  nombre: string;
  rol: string;
  cooperative_id: number | null;
  farm_id: number | null;
  activo: boolean;
}

interface Cooperative {
  id: number;
  nombre: string;
  nit: string;
}

interface Farm {
  id: number;
  nombre: string;
}

const Users: React.FC = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [cooperatives, setCooperatives] = useState<Cooperative[]>([]);
  const [farms, setFarms] = useState<Farm[]>([]);

  // Form states
  const [showModal, setShowModal] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nombre, setNombre] = useState('');
  const [rol, setRol] = useState('PRODUCTOR');
  const [coopId, setCoopId] = useState('');
  const [farmId, setFarmId] = useState('');
  const [error, setError] = useState<string | null>(null);

  const fetchInitialData = async () => {
    try {
      const usersRes = await api.get('/users');
      setUsers(usersRes.data);

      if (currentUser?.rol === 'ADMIN_COOPERATIVA') {
        const coopsRes = await api.get('/cooperatives');
        setCooperatives(coopsRes.data);
        const farmsRes = await api.get('/farms');
        setFarms(farmsRes.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      const payload = {
        email,
        password,
        nombre,
        rol,
        cooperative_id: coopId ? parseInt(coopId) : null,
        farm_id: farmId ? parseInt(farmId) : null,
        activo: true
      };

      await api.post('/users', payload);
      setShowModal(false);
      // Reset form
      setEmail('');
      setPassword('');
      setNombre('');
      setRol('PRODUCTOR');
      setCoopId('');
      setFarmId('');
      fetchInitialData();
    } catch (err: any) {
      setError(err.message || 'Error al crear usuario.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Title Bar */}
      <div className="flex justify-between items-center bg-white p-6 border border-slate-200 rounded-2xl shadow-sm">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800">Control de Usuarios</h1>
          <p className="text-sm text-slate-500 mt-1">
            {currentUser?.rol === 'ADMIN_COOPERATIVA' 
              ? 'Administra todos los perfiles de la cooperativa y productores' 
              : 'Ver perfiles asignados a tus granjas'}
          </p>
        </div>
        
        {currentUser?.rol === 'ADMIN_COOPERATIVA' && (
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 bg-primary-600 hover:bg-primary-500 text-white px-4 py-3 rounded-xl text-sm font-semibold transition-colors shadow-lg shadow-primary-950/10"
          >
            <Plus size={18} />
            Crear Usuario
          </button>
        )}
      </div>

      {/* Users Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 text-xs font-semibold uppercase tracking-wider">
              <th className="px-6 py-4">Nombre</th>
              <th className="px-6 py-4">Correo Electrónico</th>
              <th className="px-6 py-4">Rol</th>
              <th className="px-6 py-4">Estado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-slate-50/50 transition-colors">
                <td className="px-6 py-4 font-semibold text-slate-850">{u.nombre}</td>
                <td className="px-6 py-4 text-slate-500">{u.email}</td>
                <td className="px-6 py-4">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-primary-50 text-primary-700">
                    <Shield size={12} />
                    {u.rol.replace('_', ' ')}
                  </span>
                </td>
                <td className="px-6 py-4">
                  {u.activo ? (
                    <span className="text-emerald-600 font-semibold text-xs flex items-center gap-1">
                      <CheckCircle size={14} /> Activo
                    </span>
                  ) : (
                    <span className="text-red-500 font-semibold text-xs flex items-center gap-1">
                      <AlertTriangle size={14} /> Inactivo
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Create User Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-6 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <UserPlus className="text-primary-600" size={20} />
                Registrar Nuevo Usuario
              </h2>
              <button 
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
              >
                &times;
              </button>
            </div>
            
            <form onSubmit={handleCreateUser} className="p-6 space-y-4">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl p-3">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Nombre Completo</label>
                <input
                  type="text"
                  required
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                  placeholder="ej. Carlos Santana"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Correo Electrónico</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                  placeholder="ej. carlos@porcicontrol.com"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Contraseña</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                  placeholder="Mínimo 6 caracteres"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Rol del Sistema</label>
                  <select
                    value={rol}
                    onChange={(e) => setRol(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                  >
                    <option value="ADMIN_COOPERATIVA">Admin Cooperativa</option>
                    <option value="PRODUCTOR">Productor</option>
                    <option value="OPERARIO">Operario</option>
                    <option value="VETERINARIO">Veterinario</option>
                    <option value="BODEGA">Encargado Bodega</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Cooperativa</label>
                  <select
                    value={coopId}
                    onChange={(e) => setCoopId(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                  >
                    <option value="">Ninguna</option>
                    {cooperatives.map(c => (
                      <option key={c.id} value={c.id}>{c.nombre}</option>
                    ))}
                  </select>
                </div>
              </div>

              {(rol === 'OPERARIO' || rol === 'VETERINARIO' || rol === 'BODEGA') && (
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Granja Asignada</label>
                  <select
                    value={farmId}
                    onChange={(e) => setFarmId(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:border-primary-500 text-sm"
                  >
                    <option value="">Seleccionar granja...</option>
                    {farms.map(f => (
                      <option key={f.id} value={f.id}>{f.nombre}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-500 hover:bg-slate-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2.5 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-sm font-semibold transition-colors"
                >
                  Crear Usuario
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Users;
