import React from 'react';
import { 
  Scale, 
  Layers, 
  Coins, 
  TrendingUp, 
  HeartPulse, 
  AlertTriangle, 
  Activity, 
  Warehouse, 
  Calendar,
  FileText,
  Eye,
  Edit,
  MoreVertical,
  QrCode,
  LineChart,
  WifiOff,
  Users2,
  Lock,
  Truck
} from 'lucide-react';

const Dashboard: React.FC = () => {

  return (
    <div className="space-y-6">
      {/* Synchronization Bar */}
      <div className="flex justify-end items-center gap-1.5 text-xs text-slate-400 font-semibold">
        <span className="w-2 h-2 bg-emerald-500 rounded-full inline-block animate-pulse"></span>
        Sincronizado
      </div>

      {/* Metrics Row (5 Columns) */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {/* Total animales */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="bg-emerald-50 text-emerald-600 p-3.5 rounded-2xl">
            <Scale size={22} />
          </div>
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Total animales</span>
            <span className="text-2xl font-black text-slate-800 block mt-0.5">1.842</span>
            <span className="text-[10px] font-bold text-emerald-600 block mt-0.5">+8.2% <span className="text-slate-400 font-normal">vs mes anterior</span></span>
          </div>
        </div>

        {/* Lotes activos */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="bg-purple-50 text-purple-600 p-3.5 rounded-2xl">
            <Layers size={22} />
          </div>
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Lotes activos</span>
            <span className="text-2xl font-black text-slate-800 block mt-0.5">24</span>
            <span className="text-[10px] font-bold text-emerald-600 block mt-0.5">+2 <span className="text-slate-400 font-normal">nuevos lotes</span></span>
          </div>
        </div>

        {/* Costo por kg */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="bg-amber-50 text-amber-600 p-3.5 rounded-2xl">
            <Coins size={22} />
          </div>
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Costo por kg</span>
            <span className="text-2xl font-black text-slate-800 block mt-0.5">$4.285</span>
            <span className="text-[10px] font-bold text-emerald-600 block mt-0.5">-3.6% <span className="text-slate-400 font-normal">vs mes anterior</span></span>
          </div>
        </div>

        {/* Ganancia diaria */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="bg-blue-50 text-blue-600 p-3.5 rounded-2xl">
            <TrendingUp size={22} />
          </div>
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Ganancia diaria (prom.)</span>
            <span className="text-2xl font-black text-slate-800 block mt-0.5">680 g</span>
            <span className="text-[10px] font-bold text-emerald-600 block mt-0.5">+9.3% <span className="text-slate-400 font-normal">vs mes anterior</span></span>
          </div>
        </div>

        {/* Mortalidad */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="bg-red-50 text-red-600 p-3.5 rounded-2xl">
            <HeartPulse size={22} />
          </div>
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Mortalidad (mes)</span>
            <span className="text-2xl font-black text-slate-800 block mt-0.5">2,1%</span>
            <span className="text-[10px] font-bold text-emerald-600 block mt-0.5">-0.4% <span className="text-slate-400 font-normal">vs mes anterior</span></span>
          </div>
        </div>
      </div>

      {/* Charts & Alerts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Desempeño de lotes (Line Chart) */}
        <div className="lg:col-span-1 bg-white border border-slate-200 p-5 rounded-2xl shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-extrabold text-slate-800 text-sm">Desempeño de lotes (kg)</h3>
            <select className="border border-slate-200 rounded-lg px-2 py-1 text-xs text-slate-500 font-semibold bg-white">
              <option>Últimos 30 días</option>
            </select>
          </div>
          
          <div className="h-56 relative flex items-end">
            {/* Visual SVG line graph replica */}
            <svg viewBox="0 0 300 150" className="w-full h-full">
              <defs>
                <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.1" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
                </linearGradient>
              </defs>
              {/* Gridlines */}
              <line x1="0" y1="30" x2="300" y2="30" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="0" y1="70" x2="300" y2="70" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="0" y1="110" x2="300" y2="110" stroke="#f1f5f9" strokeWidth="1" />
              
              {/* Area */}
              <path d="M 0 130 Q 75 90 150 70 T 300 20 L 300 150 L 0 150 Z" fill="url(#chartGrad)" />
              
              {/* Lines */}
              {/* Lote 12A (Green) */}
              <path d="M 0 130 Q 75 90 150 70 T 300 20" fill="none" stroke="#10b981" strokeWidth="3" />
              {/* Lote 8B (Blue) */}
              <path d="M 0 140 Q 75 110 150 95 T 300 45" fill="none" stroke="#3b82f6" strokeWidth="2.5" />
              {/* Lote 15C (Purple) */}
              <path d="M 0 145 Q 75 125 150 110 T 300 65" fill="none" stroke="#8b5cf6" strokeWidth="2" strokeDasharray="3" />

              {/* Dots on points */}
              <circle cx="300" cy="20" r="4.5" fill="#10b981" />
              <circle cx="150" cy="70" r="4" fill="#3b82f6" />
            </svg>
          </div>

          <div className="flex justify-center gap-6 text-[10px] font-bold text-slate-500">
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 bg-emerald-500 rounded-full inline-block"></span> Lote 12A</span>
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 bg-blue-500 rounded-full inline-block"></span> Lote 8B</span>
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 bg-purple-500 rounded-full inline-block"></span> Lote 15C</span>
          </div>
        </div>

        {/* Distribución por etapa (Donut Chart) */}
        <div className="lg:col-span-1 bg-white border border-slate-200 p-5 rounded-2xl shadow-sm space-y-4">
          <h3 className="font-extrabold text-slate-800 text-sm">Distribución por etapa</h3>
          
          <div className="flex items-center gap-4">
            <div className="relative w-36 h-36 flex items-center justify-center">
              {/* SVG Donut */}
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="#f1f5f9" strokeWidth="4.2" />
                
                {/* Lechones 18% (emerald) */}
                <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="#10b981" strokeWidth="4.2" strokeDasharray="18 82" strokeDashoffset="0" />
                {/* Levante 27% (blue) */}
                <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="#3b82f6" strokeWidth="4.2" strokeDasharray="27 73" strokeDashoffset="-18" />
                {/* Ceba 45% (orange) */}
                <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="#f97316" strokeWidth="4.2" strokeDasharray="45 55" strokeDashoffset="-45" />
                {/* Reproductores 10% (red) */}
                <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="#ef4444" strokeWidth="4.2" strokeDasharray="10 90" strokeDashoffset="-90" />
              </svg>
              <div className="absolute text-center">
                <span className="text-lg font-black text-slate-800 block">1.842</span>
                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Animales</span>
              </div>
            </div>

            <div className="flex-1 space-y-2 text-xs font-bold text-slate-700">
              <div className="flex justify-between items-center">
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-blue-500 rounded-full inline-block"></span> Lechones</span>
                <span className="text-slate-400">18% <span className="font-normal text-[10px]">(331)</span></span>
              </div>
              <div className="flex justify-between items-center">
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-emerald-500 rounded-full inline-block"></span> Levante</span>
                <span className="text-slate-400">27% <span className="font-normal text-[10px]">(497)</span></span>
              </div>
              <div className="flex justify-between items-center">
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-orange-500 rounded-full inline-block"></span> Ceba</span>
                <span className="text-slate-400">45% <span className="font-normal text-[10px]">(829)</span></span>
              </div>
              <div className="flex justify-between items-center">
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-red-500 rounded-full inline-block"></span> Reproductores</span>
                <span className="text-slate-400">10% <span className="font-normal text-[10px]">(185)</span></span>
              </div>
            </div>
          </div>
        </div>

        {/* Alertas críticas */}
        <div className="lg:col-span-1 bg-white border border-slate-200 p-5 rounded-2xl shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-extrabold text-slate-800 text-sm">Alertas críticas</h3>
            <span className="text-xs text-primary-600 font-bold hover:underline cursor-pointer">Ver todas</span>
          </div>

          <div className="space-y-2.5 text-xs">
            {/* Treatment Alert */}
            <div className="p-3 bg-red-50/50 border border-red-100 rounded-xl flex items-center gap-3">
              <div className="bg-red-100 p-2 rounded-lg text-red-600">
                <AlertTriangle size={16} />
              </div>
              <div>
                <span className="font-bold text-slate-850 block">5 lotes con tratamientos</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">En periodo de retiro activo</span>
              </div>
            </div>

            {/* Weighing Alert */}
            <div className="p-3 bg-orange-50/50 border border-orange-100 rounded-xl flex items-center gap-3">
              <div className="bg-orange-100 p-2 rounded-lg text-orange-600">
                <Activity size={16} />
              </div>
              <div>
                <span className="font-bold text-slate-850 block">2 lotes sin registro de pesaje</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">Más de 7 días sin novedades</span>
              </div>
            </div>

            {/* Inventory Alert */}
            <div className="p-3 bg-amber-50/50 border border-amber-100 rounded-xl flex items-center gap-3">
              <div className="bg-amber-100 p-2 rounded-lg text-amber-600">
                <Warehouse size={16} />
              </div>
              <div>
                <span className="font-bold text-slate-850 block">Inventario bajo</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">Concentrado iniciación 1</span>
              </div>
            </div>

            {/* Document Alert */}
            <div className="p-3 bg-red-50/50 border border-red-100 rounded-xl flex items-center gap-3">
              <div className="bg-red-100 p-2 rounded-lg text-red-600">
                <FileText size={16} />
              </div>
              <div>
                <span className="font-bold text-slate-850 block">Documentos por vencer</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">3 registros próximos a expirar</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions & Short paths */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Acciones rápidas (6 columns grids) */}
        <div className="lg:col-span-2 bg-white border border-slate-200 p-5 rounded-2xl shadow-sm space-y-4">
          <h3 className="font-extrabold text-slate-800 text-sm">Acciones rápidas</h3>
          
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 text-center text-[10px] font-bold text-slate-700">
            {/* Pesaje */}
            <div className="p-3.5 border-2 border-emerald-100 rounded-2xl hover:bg-emerald-50/20 cursor-pointer transition-colors space-y-2">
              <div className="mx-auto w-fit bg-emerald-50 text-emerald-600 p-2.5 rounded-xl">
                <Scale size={20} />
              </div>
              <span>Registrar pesaje</span>
            </div>

            {/* Alimentacion */}
            <div className="p-3.5 border-2 border-amber-100 rounded-2xl hover:bg-amber-50/20 cursor-pointer transition-colors space-y-2">
              <div className="mx-auto w-fit bg-amber-50 text-amber-600 p-2.5 rounded-xl">
                <Warehouse size={20} />
              </div>
              <span>Registrar alimentación</span>
            </div>

            {/* Tratamiento */}
            <div className="p-3.5 border-2 border-blue-100 rounded-2xl hover:bg-blue-50/20 cursor-pointer transition-colors space-y-2">
              <div className="mx-auto w-fit bg-blue-50 text-blue-600 p-2.5 rounded-xl">
                <Activity size={20} />
              </div>
              <span>Nuevo tratamiento</span>
            </div>

            {/* Lote */}
            <div className="p-3.5 border-2 border-purple-100 rounded-2xl hover:bg-purple-50/20 cursor-pointer transition-colors space-y-2">
              <div className="mx-auto w-fit bg-purple-50 text-purple-600 p-2.5 rounded-xl">
                <Layers size={20} />
              </div>
              <span>Crear lote</span>
            </div>

            {/* Movilización */}
            <div className="p-3.5 border-2 border-orange-100 rounded-2xl hover:bg-orange-50/20 cursor-pointer transition-colors space-y-2">
              <div className="mx-auto w-fit bg-orange-50 text-orange-600 p-2.5 rounded-xl">
                <Truck size={20} />
              </div>
              <span>Movilización</span>
            </div>

            {/* Mortalidad */}
            <div className="p-3.5 border-2 border-red-100 rounded-2xl hover:bg-red-50/20 cursor-pointer transition-colors space-y-2">
              <div className="mx-auto w-fit bg-red-50 text-red-600 p-2.5 rounded-xl">
                <HeartPulse size={20} />
              </div>
              <span>Mortalidad</span>
            </div>
          </div>
        </div>

        {/* Atajos list */}
        <div className="lg:col-span-1 bg-white border border-slate-200 p-5 rounded-2xl shadow-sm space-y-4">
          <h3 className="font-extrabold text-slate-800 text-sm">Atajos</h3>
          
          <div className="grid grid-cols-2 gap-3 text-xs font-bold text-slate-700">
            <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl flex items-center gap-2 hover:bg-slate-100/50 cursor-pointer transition-all">
              <Warehouse className="text-primary-600" size={16} />
              <span>Catálogo de insumos</span>
            </div>
            <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl flex items-center gap-2 hover:bg-slate-100/50 cursor-pointer transition-all">
              <HeartPulse className="text-primary-600" size={16} />
              <span>Plan sanitario</span>
            </div>
            <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl flex items-center gap-2 hover:bg-slate-100/50 cursor-pointer transition-all">
              <FileText className="text-primary-600" size={16} />
              <span>Reportes personalizados</span>
            </div>
            <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl flex items-center gap-2 hover:bg-slate-100/50 cursor-pointer transition-all">
              <Calendar className="text-primary-600" size={16} />
              <span>Calendario productivo</span>
            </div>
          </div>
        </div>
      </div>

      {/* Lotes activos (Table) */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex justify-between items-center">
          <h3 className="font-extrabold text-slate-800 text-sm">Lotes activos</h3>
          <span className="text-xs text-primary-600 font-bold hover:underline cursor-pointer">Ver todos</span>
        </div>

        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
              <th className="px-6 py-3.5">Código</th>
              <th className="px-6 py-3.5">Etapa</th>
              <th className="px-6 py-3.5 text-right">Animales</th>
              <th className="px-6 py-3.5 text-right">Peso prom.</th>
              <th className="px-6 py-3.5 text-right">G.D.P. (prom.)</th>
              <th className="px-6 py-3.5 text-right">C.A.</th>
              <th className="px-6 py-3.5 text-right">Costo por kg</th>
              <th className="px-6 py-3.5">Estado</th>
              <th className="px-6 py-3.5 text-center">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs font-semibold text-slate-700">
            {/* Row 12A */}
            <tr className="hover:bg-slate-50/50 transition-colors">
              <td className="px-6 py-4 font-bold text-slate-900">12A</td>
              <td className="px-6 py-4"><span className="bg-orange-50 text-orange-700 px-2 py-0.5 rounded text-[10px] font-bold uppercase">Ceba</span></td>
              <td className="px-6 py-4 text-right text-slate-900">98</td>
              <td className="px-6 py-4 text-right">98.4 kg</td>
              <td className="px-6 py-4 text-right text-emerald-600">720 g</td>
              <td className="px-6 py-4 text-right">2.45</td>
              <td className="px-6 py-4 text-right text-emerald-700">$4.210</td>
              <td className="px-6 py-4"><span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full text-[9px] font-black">Activo</span></td>
              <td className="px-6 py-4 text-center text-slate-400">
                <div className="flex justify-center gap-2">
                  <Eye size={14} className="hover:text-slate-600 cursor-pointer" />
                  <Edit size={14} className="hover:text-slate-600 cursor-pointer" />
                  <MoreVertical size={14} className="hover:text-slate-600 cursor-pointer" />
                </div>
              </td>
            </tr>

            {/* Row 8B */}
            <tr className="hover:bg-slate-50/50 transition-colors">
              <td className="px-6 py-4 font-bold text-slate-900">8B</td>
              <td className="px-6 py-4"><span className="bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded text-[10px] font-bold uppercase">Levante</span></td>
              <td className="px-6 py-4 text-right text-slate-900">76</td>
              <td className="px-6 py-4 text-right">62.1 kg</td>
              <td className="px-6 py-4 text-right text-emerald-600">610 g</td>
              <td className="px-6 py-4 text-right">2.32</td>
              <td className="px-6 py-4 text-right text-emerald-700">$4.120</td>
              <td className="px-6 py-4"><span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full text-[9px] font-black">Activo</span></td>
              <td className="px-6 py-4 text-center text-slate-400">
                <div className="flex justify-center gap-2">
                  <Eye size={14} className="hover:text-slate-600 cursor-pointer" />
                  <Edit size={14} className="hover:text-slate-600 cursor-pointer" />
                  <MoreVertical size={14} className="hover:text-slate-600 cursor-pointer" />
                </div>
              </td>
            </tr>

            {/* Row 15C */}
            <tr className="hover:bg-slate-50/50 transition-colors">
              <td className="px-6 py-4 font-bold text-slate-900">15C</td>
              <td className="px-6 py-4"><span className="bg-orange-50 text-orange-700 px-2 py-0.5 rounded text-[10px] font-bold uppercase">Ceba</span></td>
              <td className="px-6 py-4 text-right text-slate-900">104</td>
              <td className="px-6 py-4 text-right">105.6 kg</td>
              <td className="px-6 py-4 text-right text-emerald-600">690 g</td>
              <td className="px-6 py-4 text-right">2.50</td>
              <td className="px-6 py-4 text-right text-emerald-700">$4.310</td>
              <td className="px-6 py-4"><span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full text-[9px] font-black">Activo</span></td>
              <td className="px-6 py-4 text-center text-slate-400">
                <div className="flex justify-center gap-2">
                  <Eye size={14} className="hover:text-slate-600 cursor-pointer" />
                  <Edit size={14} className="hover:text-slate-600 cursor-pointer" />
                  <MoreVertical size={14} className="hover:text-slate-600 cursor-pointer" />
                </div>
              </td>
            </tr>

            {/* Row 7D */}
            <tr className="hover:bg-slate-50/50 transition-colors">
              <td className="px-6 py-4 font-bold text-slate-900">7D</td>
              <td className="px-6 py-4"><span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded text-[10px] font-bold uppercase">Lechones</span></td>
              <td className="px-6 py-4 text-right text-slate-900">45</td>
              <td className="px-6 py-4 text-right">18.7 kg</td>
              <td className="px-6 py-4 text-right text-emerald-600">350 g</td>
              <td className="px-6 py-4 text-right">1.80</td>
              <td className="px-6 py-4 text-right text-emerald-700">$3.950</td>
              <td className="px-6 py-4"><span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full text-[9px] font-black">Activo</span></td>
              <td className="px-6 py-4 text-center text-slate-400">
                <div className="flex justify-center gap-2">
                  <Eye size={14} className="hover:text-slate-600 cursor-pointer" />
                  <Edit size={14} className="hover:text-slate-600 cursor-pointer" />
                  <MoreVertical size={14} className="hover:text-slate-600 cursor-pointer" />
                </div>
              </td>
            </tr>

            {/* Row 3E */}
            <tr className="hover:bg-slate-50/50 transition-colors">
              <td className="px-6 py-4 font-bold text-slate-900">3E</td>
              <td className="px-6 py-4"><span className="bg-red-50 text-red-700 px-2 py-0.5 rounded text-[10px] font-bold uppercase">Reproductores</span></td>
              <td className="px-6 py-4 text-right text-slate-900">12</td>
              <td className="px-6 py-4 text-right">--</td>
              <td className="px-6 py-4 text-right">--</td>
              <td className="px-6 py-4 text-right">--</td>
              <td className="px-6 py-4 text-right">--</td>
              <td className="px-6 py-4"><span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full text-[9px] font-black">Activo</span></td>
              <td className="px-6 py-4 text-center text-slate-400">
                <div className="flex justify-center gap-2">
                  <Eye size={14} className="hover:text-slate-600 cursor-pointer" />
                  <Edit size={14} className="hover:text-slate-600 cursor-pointer" />
                  <MoreVertical size={14} className="hover:text-slate-600 cursor-pointer" />
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Footer Features Row (5 Columns) */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 pt-4 border-t border-slate-200">
        <div className="bg-slate-50/80 p-4 border border-slate-100 rounded-xl flex items-start gap-3">
          <QrCode className="text-primary-600 mt-0.5" size={18} />
          <div>
            <span className="font-bold text-slate-800 text-xs block">Trazabilidad con QR</span>
            <span className="text-[10px] text-slate-400 block mt-0.5">Identifica origen y recorrido de cada lote</span>
          </div>
        </div>

        <div className="bg-slate-50/80 p-4 border border-slate-100 rounded-xl flex items-start gap-3">
          <LineChart className="text-primary-600 mt-0.5" size={18} />
          <div>
            <span className="font-bold text-slate-800 text-xs block">Reportes inteligentes</span>
            <span className="text-[10px] text-slate-400 block mt-0.5">Indicadores clave en tiempo real</span>
          </div>
        </div>

        <div className="bg-slate-50/80 p-4 border border-slate-100 rounded-xl flex items-start gap-3">
          <WifiOff className="text-primary-600 mt-0.5" size={18} />
          <div>
            <span className="font-bold text-slate-800 text-xs block">Sin conexión</span>
            <span className="text-[10px] text-slate-400 block mt-0.5">Trabaja en campo y sincroniza después</span>
          </div>
        </div>

        <div className="bg-slate-50/80 p-4 border border-slate-100 rounded-xl flex items-start gap-3">
          <Users2 className="text-primary-600 mt-0.5" size={18} />
          <div>
            <span className="font-bold text-slate-800 text-xs block">Multiusuario</span>
            <span className="text-[10px] text-slate-400 block mt-0.5">Roles y permisos por granja y módulo</span>
          </div>
        </div>

        <div className="bg-slate-50/80 p-4 border border-slate-100 rounded-xl flex items-start gap-3">
          <Lock className="text-primary-600 mt-0.5" size={18} />
          <div>
            <span className="font-bold text-slate-800 text-xs block">Seguridad total</span>
            <span className="text-[10px] text-slate-400 block mt-0.5">Tus datos protegidos y respaldados</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
