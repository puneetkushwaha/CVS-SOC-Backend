import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Shield, Eye, EyeOff, LogIn, AlertCircle, X, CheckCircle2, Loader2 } from 'lucide-react';
import { cn } from '../utils/utils';
import { useAuth } from '../services/AuthContext';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  
  const from = location.state?.from || '/';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [rememberMe, setRememberMe] = useState(true);

  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const canSubmit = email && password && isValidEmail;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!email || !password) {
      setError('Please fill in all fields');
      setLoading(false);
      return;
    }

    const result = await login(email, password);
    
    if (result.success) {
      navigate(from, { replace: true });
    } else {
      setError(result.error);
    }
    
    setLoading(false);
  };

  const handleBypassLogin = async () => {
    setLoading(true);
    setError('');
    
    // Create mock admin user data
    const adminUser = {
      _id: 'admin-bypass-user',
      name: 'Admin User',
      email: 'admin@soc-dashboard.local',
      role: 'admin',
      permissions: ['read', 'write', 'delete', 'admin'],
      isBypass: true
    };
    
    // Store in localStorage to simulate authenticated session
    localStorage.setItem('token', 'bypass-admin-token');
    localStorage.setItem('user', JSON.stringify(adminUser));
    
    // Update auth context state
    await login('admin@soc-dashboard.local', 'bypass-admin-access');
    
    navigate(from, { replace: true });
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#060a14] flex">
      {/* Left Brand Panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-[#0b1120] flex-col justify-center p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-0 left-0 w-96 h-96 bg-sky-400 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2 animate-pulse" />
          <div className="absolute bottom-0 right-0 w-80 h-80 bg-violet-500 rounded-full blur-3xl translate-x-1/2 translate-y-1/2 animate-pulse" style={{ animationDelay: '1s' }} />
        </div>
        
        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-12">
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-sky-400 to-violet-500 flex items-center justify-center text-white font-bold text-xl">
              CV
            </div>
            <span className="text-2xl font-bold text-white">Code<span className="text-sky-400">Virus</span>Security</span>
          </div>
          
          <h1 className="text-4xl font-bold text-white mb-6 leading-tight">
            Defend Your<br />
            Infrastructure With<br />
            <span className="bg-gradient-to-r from-sky-400 to-violet-500 bg-clip-text text-transparent">
              AI-Powered SOC
            </span>
          </h1>
          
          <p className="text-slate-400 text-lg mb-12 max-w-md">
            Enterprise-grade security operations platform with real-time threat detection, automated playbooks, and intelligent analysis.
          </p>
          
          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="bg-slate-900/50 backdrop-blur border border-slate-800 rounded-xl p-5">
              <div className="w-10 h-10 rounded-lg bg-sky-400/10 flex items-center justify-center mb-3">
                <Shield className="w-5 h-5 text-sky-400" />
              </div>
              <div className="text-2xl font-bold text-white font-mono">2.8M+</div>
              <div className="text-sm text-slate-500">Threats Blocked Daily</div>
            </div>
            <div className="bg-slate-900/50 backdrop-blur border border-slate-800 rounded-xl p-5">
              <div className="w-10 h-10 rounded-lg bg-emerald-400/10 flex items-center justify-center mb-3">
                <AlertCircle className="w-5 h-5 text-emerald-400" />
              </div>
              <div className="text-2xl font-bold text-white font-mono">47ms</div>
              <div className="text-sm text-slate-500">Avg Detection Time</div>
            </div>
            <div className="bg-slate-900/50 backdrop-blur border border-slate-800 rounded-xl p-5">
              <div className="w-10 h-10 rounded-lg bg-violet-400/10 flex items-center justify-center mb-3">
                <LogIn className="w-5 h-5 text-violet-400" />
              </div>
              <div className="text-2xl font-bold text-white font-mono">12,000+</div>
              <div className="text-sm text-slate-500">SOC Analysts Trust Us</div>
            </div>
            <div className="bg-slate-900/50 backdrop-blur border border-slate-800 rounded-xl p-5">
              <div className="w-10 h-10 rounded-lg bg-cyan-400/10 flex items-center justify-center mb-3">
                <Loader2 className="w-5 h-5 text-cyan-400" />
              </div>
              <div className="text-2xl font-bold text-white font-mono">99.99%</div>
              <div className="text-sm text-slate-500">Platform Uptime</div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-[#060a14]">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-sky-400 to-violet-500 flex items-center justify-center text-white font-bold">
              CV
            </div>
            <span className="text-lg font-bold text-white">Code<span className="text-sky-400">Virus</span>Security</span>
          </div>

          <div className="flex items-center gap-2 justify-end mb-6">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-sm text-emerald-400 font-medium">256-bit Encrypted</span>
          </div>

          <h2 className="text-2xl font-bold text-white mb-2">Welcome Back</h2>
          <p className="text-slate-400 mb-8">
            Enter your credentials to access the SOC Dashboard. <Link to="/register" className="text-sky-400 hover:underline">Create account</Link>
          </p>

          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
              <p className="text-sm text-red-400">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="analyst@organization.com"
                className={cn(
                  'w-full px-4 py-3 bg-slate-900 border rounded-xl text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-sky-400/50 transition-all',
                  email && (isValidEmail ? 'border-emerald-500' : 'border-red-500')
                )}
              />
              {email && (
                <p className={cn(
                  'mt-2 text-xs flex items-center gap-2',
                  isValidEmail ? 'text-emerald-400' : 'text-red-400'
                )}>
                  {isValidEmail ? <CheckCircle2 className="w-3 h-3" /> : <X className="w-3 h-3" />}
                  {isValidEmail ? 'Valid email' : 'Please enter a valid email'}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-slate-300">Password</label>
                <Link to="/forgot-password" className="text-sm text-sky-400 hover:underline">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-sky-400/50 focus:border-sky-400 transition-all pr-12 font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Remember Me */}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-700 bg-slate-900 text-sky-400 focus:ring-sky-400"
                />
                <span className="text-sm text-slate-400">Remember this device</span>
              </label>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading || !canSubmit}
              className={cn(
                'w-full py-3 px-4 bg-gradient-to-r from-sky-400 to-violet-500 text-white rounded-xl font-semibold transition-all duration-200',
                'hover:shadow-lg hover:shadow-sky-400/25 active:scale-[0.98]',
                'disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2'
              )}
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <LogIn className="w-5 h-5" />
                  Sign In to Dashboard
                </>
              )}
            </button>
          </form>

          {/* Bypass Admin Login */}
          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-800"></div>
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-[#060a14] px-4 text-slate-500">Developer Access</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleBypassLogin}
              disabled={loading}
              className={cn(
                'mt-4 w-full py-3 px-4 bg-slate-900 border border-slate-800 text-slate-300 rounded-xl font-medium transition-all duration-200',
                'hover:bg-slate-800 hover:border-sky-400/50 hover:text-sky-400 active:scale-[0.98]',
                'disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2'
              )}
            >
              <Shield className="w-5 h-5" />
              Bypass Authentication (Admin)
            </button>

            <p className="mt-3 text-xs text-center text-slate-600">
              ⚠️ Warning: Grants full admin access without credentials. Use for testing only.
            </p>
          </div>

          {/* Security Info */}
          <div className="mt-8 flex items-center justify-center gap-6 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-emerald-400" />
              SOC2 Certified
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              GDPR Compliant
            </div>
            <div className="flex items-center gap-2">
              <LogIn className="w-4 h-4 text-emerald-400" />
              End-to-End Encrypted
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-slate-500">
            By signing in, you agree to our{' '}
            <Link to="/terms" className="text-sky-400 hover:underline">Terms of Service</Link>
            {' '}and{' '}
            <Link to="/privacy" className="text-sky-400 hover:underline">Privacy Policy</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
