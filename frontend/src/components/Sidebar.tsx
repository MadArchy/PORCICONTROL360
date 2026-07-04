import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  Users, 
  LogOut, 
  Layers,
  Tag,
  Warehouse,
  HeartPulse,
  Scale,
  QrCode,
  ChevronRight,
  TrendingUp,
  Settings,
  ShieldCheck,
  Compass
} from 'lucide-react';

interface SidebarProps {
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ onLogout }) => {
  useAuth();

  // Navigation Items mapped to match the layout exactly
  const getNavItems = () => {
    return [
      { to: '/dashboard', label: 'Inicio', icon: <LayoutDashboard size={18} /> },
      { to: '/users', label: 'Granjas y productores', icon: <Users size={18} /> },
      { to: '/batches', label: 'Animales y lotes', icon: <Layers size={18} /> },
      { to: '/animals', label: 'Reproducción', icon: <Tag size={18} /> },
      { to: '/inventory', label: 'Alimentación e inventarios', icon: <Warehouse size={18} /> },
      { to: '/sanitary', label: 'Sanidad y bioseguridad', icon: <HeartPulse size={18} /> },
      { to: '/performance', label: 'Pesajes y desempeño', icon: <Scale size={18} /> },
      { to: '/cooperative', label: 'Costos y rentabilidad', icon: <TrendingUp size={18} /> },
      { to: '/cooperative', label: 'Cooperativa y compras', icon: <Compass size={18} /> },
      { to: '/qr', label: 'Movilización y transporte', icon: <QrCode size={18} /> },
      { to: '/performance', label: 'Reportes e indicadores', icon: <ShieldCheck size={18} /> },
      { to: '/farms', label: 'Configuración', icon: <Settings size={18} /> }
    ];
  };

  return (
    <aside className="w-64 bg-[#031424] text-slate-300 flex flex-col h-screen border-r border-slate-900 overflow-y-auto">
      {/* Brand Header */}
      <div className="p-5 flex items-center justify-center border-b border-slate-900/60">
        <img 
          src={`${import.meta.env.BASE_URL}logo.svg`} 
          alt="PorciControl 360" 
          className="w-full h-auto max-h-12 object-contain" 
        />
      </div>

      {/* Navigation */}
      <nav className="px-3 py-4 space-y-1">
        {getNavItems().map((item, idx) => (
          <NavLink
            key={idx}
            to={item.to}
            className={({ isActive }) => 
              `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                isActive 
                  ? 'bg-[#008f51] text-white shadow-lg shadow-[#008f51]/15' 
                  : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'
              }`
            }
          >
            <div className="flex items-center gap-3">
              {item.icon}
              <span>{item.label}</span>
            </div>
            <ChevronRight size={12} className="opacity-40" />
          </NavLink>
        ))}
      </nav>

      {/* Recent Activity Section inside Sidebar */}
      <div className="px-5 py-4 border-t border-slate-900/60 space-y-3">
        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Actividad reciente</h4>
        
        <div className="space-y-3 text-[10px] font-semibold">
          {/* Act 1 */}
          <div className="space-y-0.5">
            <div className="text-slate-200 font-bold">Pesaje registrado</div>
            <div className="text-slate-400 text-[9px]">Lote 12A - 98.4 kg</div>
            <div className="text-slate-500 text-[8px] font-medium">Hoy, 08:15 a. m.</div>
          </div>

          {/* Act 2 */}
          <div className="space-y-0.5">
            <div className="text-slate-200 font-bold">Tratamiento aplicado</div>
            <div className="text-slate-400 text-[9px]">Lote 8B - Enrofloxacina</div>
            <div className="text-slate-500 text-[8px] font-medium">Ayer, 04:42 p. m.</div>
          </div>

          {/* Act 3 */}
          <div className="space-y-0.5">
            <div className="text-slate-200 font-bold">Alimentación registrada</div>
            <div className="text-slate-400 text-[9px]">Lote 12A - 45 kg</div>
            <div className="text-slate-500 text-[8px] font-medium">Ayer, 09:10 a. m.</div>
          </div>
        </div>

        <button className="text-[#008f51] hover:underline text-[9px] font-bold block pt-1">
          Ver todas
        </button>
      </div>

      {/* Footer Profile & Logout */}
      <div className="p-4 border-t border-slate-900/60 mt-auto bg-slate-950/20">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 bg-primary-700/20 rounded-full flex items-center justify-center text-primary-500 font-bold text-xs">
            CP
          </div>
          <div className="truncate flex-1">
            <span className="text-[10px] font-black text-slate-200 block truncate">Cooperativa Porcícola</span>
            <span className="text-[9px] text-slate-500 block truncate">Norte de Santander</span>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-[10px] font-bold text-red-400 hover:bg-red-950/20 hover:text-red-300 transition-colors"
        >
          <LogOut size={14} />
          Cerrar Sesión
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
