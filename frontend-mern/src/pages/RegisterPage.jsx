import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Shield, Eye, EyeOff, UserPlus, AlertCircle, Check, Search, Settings, Lock, X, CheckCircle2, AlertTriangle, Loader2 } from 'lucide-react';
import { cn } from '../utils/utils';
import { useAuth } from '../services/AuthContext';

const ROLES = [
  { value: 'analyst', label: 'SOC Analyst', description: 'Monitor & Respond', icon: Search },
  { value: 'engineer', label: 'Engineer', description: 'Build & Configure', icon: Settings },
  { value: 'admin', label: 'Admin', description: 'Full Control', icon: Lock },
];

export default function RegisterPage() {
  const navigate = useNavigate();
  const { signup } = useAuth();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    organization: '',
    password: '',
    confirmPassword: '',
    role: 'analyst',
    agreeTerms: false,
    enableTfa: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const passwordRequirements = [
    { key: 'length', met: formData.password.length >= 8, text: '8+ characters' },
    { key: 'upper', met: /[A-Z]/.test(formData.password), text: 'Uppercase letter' },
    { key: 'lower', met: /[a-z]/.test(formData.password), text: 'Lowercase letter' },
    { key: 'number', met: /[0-9]/.test(formData.password), text: 'Number' },
    { key: 'special', met: /[^A-Za-z0-9]/.test(formData.password), text: 'Special character' },
  ];

  const commonPasswords = ['password', '123456', 'qwerty', 'abc123', 'monkey', 'master', 'dragon', 'admin', 'welcome'];
  const isCommonPassword = commonPasswords.includes(formData.password.toLowerCase());
  
  const passwordStrength = () => {
    const score = passwordRequirements.filter(r => r.met).length + (isCommonPassword ? 0 : 1);
    if (formData.password.length === 0) return { score: 0, label: 'Enter password', class: '' };
    if (score <= 2) return { score, label: 'Weak', class: 'weak' };
    if (score <= 3) return { score, label: 'Fair', class: 'fair' };
    if (score <= 5) return { score, label: 'Good', class: 'good' };
    return { score: 6, label: 'Strong', class: 'strong' };
  };

  const strength = passwordStrength();
  const allRequirementsMet = passwordRequirements.every(req => req.met) && !isCommonPassword && formData.password.length >= 8;
  const passwordsMatch = formData.password === formData.confirmPassword && formData.confirmPassword.length > 0;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.firstName || !formData.lastName || !formData.email || !formData.organization || !formData.password || !formData.confirmPassword) {
      setError('Please fill in all fields');
      return;
    }

    if (!formData.agreeTerms) {
      setError('Please agree to the Terms of Service');
      return;
    }

    if (!allRequirementsMet) {
      setError('Please meet all password requirements');
      return;
    }

    if (!passwordsMatch) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    const fullName = `${formData.firstName} ${formData.lastName}`;
    const result = await signup(formData.email, formData.password, fullName);
    
    if (result.success) {
      setSuccess(true);
      setTimeout(() => navigate('/', { replace: true }), 2000);
    } else {
      setError(result.error);
    }
    
    setLoading(false);
  };

  if (success) {
    return (
      <div className="min-h-screen bg-[#060a14] flex items-center justify-center p-4">
        <div className="text-center">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-emerald-500/10 border-2 border-emerald-500 flex items-center justify-center animate-pulse">
            <CheckCircle2 className="w-10 h-10 text-emerald-500" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Welcome Aboard!</h2>
          <p className="text-slate-400">Your account has been created successfully. Redirecting...</p>
        </div>
      </div>
    );
  }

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
                <UserPlus className="w-5 h-5 text-violet-400" />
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

          <h2 className="text-2xl font-bold text-white mb-2">Create Your Account</h2>
          <p className="text-slate-400 mb-8">
            Set up your SOC Dashboard access. <Link to="/login" className="text-sky-400 hover:underline">Already have an account?</Link>
          </p>

          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
              <p className="text-sm text-red-400">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Role Selection */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-3">Account Role</label>
              <div className="grid grid-cols-3 gap-3">
                {ROLES.map((role) => (
                  <label
                    key={role.value}
                    className={cn(
                      'cursor-pointer rounded-xl p-4 border transition-all text-center',
                      formData.role === role.value
                        ? 'bg-sky-400/10 border-sky-400'
                        : 'bg-slate-900/50 border-slate-800 hover:border-slate-700'
                    )}
                  >
                    <input
                      type="radio"
                      name="role"
                      value={role.value}
                      checked={formData.role === role.value}
                      onChange={handleChange}
                      className="sr-only"
                    />
                    <role.icon className={cn('w-6 h-6 mx-auto mb-2', formData.role === role.value ? 'text-sky-400' : 'text-slate-500')} />
                    <div className="text-sm font-semibold text-white">{role.label}</div>
                    <div className="text-xs text-slate-500 mt-1">{role.description}</div>
                  </label>
                ))}
              </div>
            </div>

            {/* Name Fields */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">First Name</label>
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  placeholder="John"
                  className="w-full px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-sky-400/50 focus:border-sky-400 transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Last Name</label>
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  placeholder="Smith"
                  className="w-full px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-sky-400/50 focus:border-sky-400 transition-all"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Work Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="analyst@organization.com"
                className="w-full px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-sky-400/50 focus:border-sky-400 transition-all"
              />
            </div>

            {/* Organization */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Organization</label>
              <input
                type="text"
                name="organization"
                value={formData.organization}
                onChange={handleChange}
                placeholder="Your company name"
                className="w-full px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-sky-400/50 focus:border-sky-400 transition-all"
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Create a strong password"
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

              {/* Password Strength */}
              {formData.password && (
                <div className="mt-3">
                  <div className="flex gap-1 mb-2">
                    {[1, 2, 3, 4].map((level) => (
                      <div
                        key={level}
                        className={cn(
                          'h-1 flex-1 rounded transition-all',
                          strength.score >= level && {
                            1: 'bg-red-500',
                            2: 'bg-yellow-500',
                            3: 'bg-sky-400',
                            4: 'bg-emerald-500',
                          }[level],
                          !strength.score && 'bg-slate-800'
                        )}
                      />
                    ))}
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className={cn({
                      'text-red-400': strength.class === 'weak',
                      'text-yellow-400': strength.class === 'fair',
                      'text-sky-400': strength.class === 'good',
                      'text-emerald-400': strength.class === 'strong',
                      'text-slate-500': !strength.class,
                    })}>{strength.label}</span>
                  </div>
                </div>
              )}

              {/* Password Requirements */}
              <div className="mt-3 grid grid-cols-2 gap-2">
                {passwordRequirements.map((req) => (
                  <div
                    key={req.key}
                    className={cn(
                      'flex items-center gap-2 text-xs transition-colors',
                      req.met ? 'text-emerald-400' : 'text-slate-600'
                    )}
                  >
                    <div className={cn(
                      'w-4 h-4 rounded flex items-center justify-center',
                      req.met ? 'bg-emerald-400/20' : 'bg-slate-800'
                    )}>
                      {req.met && <Check className="w-3 h-3" />}
                    </div>
                    {req.text}
                  </div>
                ))}
                <div className={cn(
                  'flex items-center gap-2 text-xs transition-colors',
                  !isCommonPassword && formData.password ? 'text-emerald-400' : 'text-slate-600'
                )}>
                  <div className={cn(
                    'w-4 h-4 rounded flex items-center justify-center',
                    !isCommonPassword && formData.password ? 'bg-emerald-400/20' : 'bg-slate-800'
                  )}>
                    {(!isCommonPassword && formData.password) && <Check className="w-3 h-3" />}
                  </div>
                  Not common
                </div>
              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Confirm Password</label>
              <input
                type={showPassword ? 'text' : 'password'}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm your password"
                className={cn(
                  'w-full px-4 py-3 bg-slate-900 border rounded-xl text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-sky-400/50 transition-all font-mono',
                  passwordsMatch && formData.confirmPassword ? 'border-emerald-500' : 'border-slate-800'
                )}
              />
              {formData.confirmPassword && (
                <p className={cn(
                  'mt-2 text-xs flex items-center gap-2',
                  passwordsMatch ? 'text-emerald-400' : 'text-red-400'
                )}>
                  {passwordsMatch ? <CheckCircle2 className="w-3 h-3" /> : <X className="w-3 h-3" />}
                  {passwordsMatch ? 'Passwords match' : 'Passwords do not match'}
                </p>
              )}
            </div>

            {/* Checkboxes */}
            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  name="agreeTerms"
                  checked={formData.agreeTerms}
                  onChange={handleChange}
                  className="w-4 h-4 rounded border-slate-700 bg-slate-900 text-sky-400 focus:ring-sky-400"
                />
                <span className="text-sm text-slate-400">
                  I agree to the <a href="#" className="text-sky-400 hover:underline">Terms of Service</a> and <a href="#" className="text-sky-400 hover:underline">Privacy Policy</a>
                </span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  name="enableTfa"
                  checked={formData.enableTfa}
                  onChange={handleChange}
                  className="w-4 h-4 rounded border-slate-700 bg-slate-900 text-sky-400 focus:ring-sky-400"
                />
                <span className="text-sm text-slate-400">
                  Enable Two-Factor Authentication (Recommended)
                </span>
              </label>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading || !allRequirementsMet || !passwordsMatch}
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
                  <UserPlus className="w-5 h-5" />
                  Create Secure Account
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-slate-500">
            By creating an account, you agree to our{' '}
            <Link to="/terms" className="text-sky-400 hover:underline">Terms of Service</Link>
            {' '}and{' '}
            <Link to="/privacy" className="text-sky-400 hover:underline">Privacy Policy</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
