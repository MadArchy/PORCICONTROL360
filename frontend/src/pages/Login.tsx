import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, AlertCircle, Sparkles } from 'lucide-react';

const Login: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Error al iniciar sesión. Verifica tus credenciales.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = (roleEmail: string, rolePass: string) => {
    setEmail(roleEmail);
    setPassword(rolePass);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4 py-12 relative overflow-hidden">
      {/* Background gradients */}
      <div className="absolute top-0 -left-4 w-96 h-96 bg-primary-600/10 rounded-full blur-3xl"></div>
      <div className="absolute bottom-0 -right-4 w-96 h-96 bg-emerald-600/10 rounded-full blur-3xl"></div>

      <div className="max-w-md w-full space-y-8 z-10">
        <div className="bg-slate-900/80 backdrop-blur-md border border-slate-800 p-8 rounded-2xl shadow-2xl space-y-6">
          <div className="text-center">
            <div className="inline-flex p-3 rounded-xl bg-primary-950 border border-primary-800/30 text-primary-400 mb-3">
              <Sparkles size={32} />
            </div>
            <h2 className="text-2xl font-extrabold text-white">PorciControl 360</h2>
            <p className="text-sm text-slate-400 mt-1">Plataforma Inteligente de Gestión Porcina</p>
          </div>

          {error && (
            <div className="bg-red-950/40 border border-red-900/50 rounded-xl p-4 flex gap-3 text-red-300 text-sm">
              <AlertCircle size={20} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Correo Electrónico</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <Mail size={18} />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-10 pr-3 py-3 border border-slate-850 rounded-xl bg-slate-950 text-white placeholder-slate-500 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 text-sm"
                  placeholder="ejemplo@porcicontrol.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Contraseña</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <Lock size={18} />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-3 py-3 border border-slate-850 rounded-xl bg-slate-950 text-white placeholder-slate-500 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 text-sm"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 border border-transparent rounded-xl text-sm font-semibold text-white bg-primary-600 hover:bg-primary-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors shadow-lg shadow-primary-950/40 mt-6"
            >
              {loading ? 'Iniciando sesión...' : 'Entrar al Sistema'}
            </button>
          </form>

          {/* Test Accounts Panel */}
          <div className="pt-6 border-t border-slate-800">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Cuentas de Demostración</h3>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                onClick={() => handleQuickLogin('admin@porcicontrol.com', 'admin123')}
                className="p-2 border border-slate-800 rounded-lg text-slate-300 hover:bg-slate-800 text-left transition-colors"
              >
                <div className="font-semibold text-primary-400">Admin Cooperativa</div>
                <div className="text-[10px] text-slate-500">admin123</div>
              </button>
              <button
                onClick={() => handleQuickLogin('productor@porcicontrol.com', 'productor123')}
                className="p-2 border border-slate-800 rounded-lg text-slate-300 hover:bg-slate-800 text-left transition-colors"
              >
                <div className="font-semibold text-primary-400">Productor</div>
                <div className="text-[10px] text-slate-500">productor123</div>
              </button>
              <button
                onClick={() => handleQuickLogin('operario@porcicontrol.com', 'operario123')}
                className="p-2 border border-slate-800 rounded-lg text-slate-300 hover:bg-slate-800 text-left transition-colors"
              >
                <div className="font-semibold text-primary-400">Operario</div>
                <div className="text-[10px] text-slate-500">operario123</div>
              </button>
              <button
                onClick={() => handleQuickLogin('veterinario@porcicontrol.com', 'veterinario123')}
                className="p-2 border border-slate-800 rounded-lg text-slate-300 hover:bg-slate-800 text-left transition-colors"
              >
                <div className="font-semibold text-primary-400">Veterinario</div>
                <div className="text-[10px] text-slate-500">veterinario123</div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
