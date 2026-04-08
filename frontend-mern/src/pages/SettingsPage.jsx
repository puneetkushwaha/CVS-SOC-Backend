import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../services/AuthContext';
import { Header } from "../components/layout/Header";
import { Sidebar } from "../components/layout/Sidebar";
import { 
  Settings, 
  Save, 
  User, 
  Lock, 
  LogOut, 
  Eye, 
  EyeOff, 
  CheckCircle, 
  AlertCircle,
  Mail,
  Briefcase,
  MapPin,
  Phone,
  Camera,
  Globe,
  Bell,
  Shield,
  Zap
} from 'lucide-react';
import { cn } from '../utils/utils';

export default function SettingsPage() {
  const { user, logout, changePassword, updateProfile, deleteAccount } = useAuth();
  const navigate = useNavigate();
  
  const [activeTab, setActiveTab] = useState('profile');
  
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    jobTitle: user?.jobTitle || '',
    department: user?.department || '',
    location: user?.location || '',
    phone: user?.phone || '',
    bio: user?.bio || '',
    avatar: user?.avatar || ''
  });
  
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileMessage, setProfileMessage] = useState({ type: '', text: '' });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showPasswords, setShowPasswords] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.name || '',
        email: user.email || '',
        jobTitle: user.jobTitle || '',
        department: user.department || '',
        location: user.location || '',
        phone: user.phone || '',
        bio: user.bio || '',
        avatar: user.avatar || ''
      });
    }
  }, [user]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileLoading(true);
    setProfileMessage({ type: '', text: '' });

    const result = await updateProfile(profileData);
    
    if (result.success) {
      setProfileMessage({ type: 'success', text: 'Profile updated successfully' });
    } else {
      setProfileMessage({ type: 'error', text: result.error });
    }
    
    setProfileLoading(false);
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordLoading(true);
    setPasswordMessage({ type: '', text: '' });

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordMessage({ type: 'error', text: 'Passwords do not match' });
      setPasswordLoading(false);
      return;
    }

    if (passwordData.newPassword.length < 6) {
      setPasswordMessage({ type: 'error', text: 'Password must be at least 6 characters' });
      setPasswordLoading(false);
      return;
    }

    const result = await changePassword(passwordData.currentPassword, passwordData.newPassword);
    
    if (result.success) {
      setPasswordMessage({ type: 'success', text: 'Password changed successfully' });
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    } else {
      setPasswordMessage({ type: 'error', text: result.error });
    }
    
    setPasswordLoading(false);
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'security', label: 'Security', icon: Shield },
  ];

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden selection:bg-primary/30 selection:text-primary">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto p-6 scrollbar-hide">
          <div className="max-w-[1200px] mx-auto space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <h1 className="text-3xl font-extrabold tracking-tight text-white mb-2 flex items-center gap-3">
                  <Settings className="w-8 h-8 text-primary" />
                  SETTINGS & ACCOUNT
                </h1>
                <p className="text-muted-foreground">Manage your profile, security settings, and personal preferences.</p>
              </div>
              <div className="flex bg-black/20 p-1 rounded-xl border border-white/5 backdrop-blur-sm">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200",
                      activeTab === tab.id 
                        ? "bg-primary text-white shadow-lg shadow-primary/20" 
                        : "text-muted-foreground hover:text-white hover:bg-white/5"
                    )}
                  >
                    <tab.icon className="w-4 h-4" />
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {activeTab === 'profile' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                {/* Avatar & Summary Card */}
                <div className="lg:col-span-1 space-y-6">
                  <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-xl flex flex-col items-center text-center">
                    <div className="relative group/avatar mb-4">
                      <div className="w-32 h-32 rounded-full bg-primary/20 border-2 border-white/10 flex items-center justify-center overflow-hidden">
                        {profileData.avatar ? (
                          <img src={profileData.avatar} alt="Avatar" className="w-full h-full object-cover" />
                        ) : (
                          <User className="w-16 h-16 text-primary" />
                        )}
                      </div>
                      <button className="absolute bottom-0 right-0 p-2 bg-primary rounded-full border-4 border-[#0a0a0a] text-white hover:scale-110 transition-transform">
                        <Camera className="w-4 h-4" />
                      </button>
                    </div>
                    <h3 className="text-xl font-bold text-white">{profileData.name || 'User'}</h3>
                    <p className="text-sm text-muted-foreground mb-4">{profileData.jobTitle || 'Security Professional'}</p>
                    <div className="w-full pt-4 border-t border-white/5 flex flex-col gap-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground uppercase font-bold tracking-widest">Account Status</span>
                        <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-500 rounded-full font-bold">ACTIVE</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground uppercase font-bold tracking-widest">Access Level</span>
                        <span className="px-2 py-0.5 bg-primary/20 text-primary rounded-full font-bold uppercase">{user?.role}</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-destructive/5 border border-destructive/20 rounded-2xl p-6">
                     <h4 className="text-sm font-bold text-destructive mb-2 flex items-center gap-2">
                       <Zap className="w-4 h-4" />
                       Danger Zone
                     </h4>
                     <p className="text-xs text-muted-foreground mb-4">Once you delete your account, there is no going back. Please be certain.</p>
                     <button
                       onClick={async () => {
                         if (window.confirm("Are you ABSOLUTELY sure you want to delete your account? This action cannot be undone.")) {
                           const res = await deleteAccount();
                           if (res.success) navigate('/login');
                         }
                       }}
                       className="w-full py-2 bg-destructive/10 hover:bg-destructive/20 text-destructive border border-destructive/30 rounded-lg text-xs font-bold transition-all">
                       Delete Account
                     </button>
                  </div>
                </div>

                {/* Profile Form */}
                <div className="lg:col-span-2">
                  <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-xl">
                    <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                      <User className="w-5 h-5 text-primary" />
                      Public Profile
                    </h3>
                    
                    <form onSubmit={handleProfileSubmit} className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Full Name</label>
                          <div className="relative">
                            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <input
                              type="text"
                              value={profileData.name}
                              onChange={(e) => setProfileData({...profileData, name: e.target.value})}
                              className="w-full bg-white/5 rounded-xl border border-white/10 pl-10 pr-4 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                              placeholder="Your full name"
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Email Address</label>
                          <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <input
                              type="email"
                              value={profileData.email}
                              disabled
                              className="w-full bg-white/5 rounded-xl border border-white/10 pl-10 pr-4 py-2.5 text-muted-foreground text-sm cursor-not-allowed opacity-70"
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Job Title</label>
                          <div className="relative">
                            <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <input
                              type="text"
                              value={profileData.jobTitle}
                              onChange={(e) => setProfileData({...profileData, jobTitle: e.target.value})}
                              className="w-full bg-white/5 rounded-xl border border-white/10 pl-10 pr-4 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                              placeholder="e.g. Senior Security Analyst"
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Department</label>
                          <div className="relative">
                            <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <input
                              type="text"
                              value={profileData.department}
                              onChange={(e) => setProfileData({...profileData, department: e.target.value})}
                              className="w-full bg-white/5 rounded-xl border border-white/10 pl-10 pr-4 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                              placeholder="e.g. Threat Intelligence"
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Location</label>
                          <div className="relative">
                            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <input
                              type="text"
                              value={profileData.location}
                              onChange={(e) => setProfileData({...profileData, location: e.target.value})}
                              className="w-full bg-white/5 rounded-xl border border-white/10 pl-10 pr-4 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                              placeholder="e.g. New York, NY"
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Phone Number</label>
                          <div className="relative">
                            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <input
                              type="tel"
                              value={profileData.phone}
                              onChange={(e) => setProfileData({...profileData, phone: e.target.value})}
                              className="w-full bg-white/5 rounded-xl border border-white/10 pl-10 pr-4 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                              placeholder="+1 (555) 000-0000"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Bio / Summary</label>
                        <textarea
                          value={profileData.bio}
                          onChange={(e) => setProfileData({...profileData, bio: e.target.value})}
                          rows={4}
                          className="w-full bg-white/5 rounded-xl border border-white/10 p-4 text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all resize-none"
                          placeholder="Tell us about your security expertise..."
                        />
                      </div>

                      {profileMessage.text && (
                        <div className={cn(
                          'p-4 rounded-xl text-sm flex items-center gap-3 animate-in fade-in zoom-in duration-300',
                          profileMessage.type === 'success' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-destructive/10 text-destructive border border-destructive/20'
                        )}>
                          {profileMessage.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                          {profileMessage.text}
                        </div>
                      )}
                      
                      <div className="flex justify-end pr-1">
                        <button
                          type="submit"
                          disabled={profileLoading}
                          className="px-8 py-3 bg-primary hover:bg-primary/80 text-white font-bold rounded-xl text-sm transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-3 disabled:opacity-50 active:scale-95"
                        >
                          {profileLoading ? (
                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          ) : (
                            <>
                              <Save className="w-5 h-5" /> SAVE CHANGES
                            </>
                          )}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'security' && (
              <div className="max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-xl">
                  <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
                    <Lock className="w-5 h-5 text-primary" />
                    Security Settings
                  </h3>
                  
                  <form onSubmit={handlePasswordSubmit} className="space-y-6">
                    <div className="space-y-2">
                       <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Current Password</label>
                       <div className="relative">
                         <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                         <input
                           type={showPasswords ? 'text' : 'password'}
                           value={passwordData.currentPassword}
                           onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                           className="w-full bg-white/5 rounded-xl border border-white/10 pl-10 pr-4 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                           required
                         />
                       </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">New Password</label>
                        <input
                          type={showPasswords ? 'text' : 'password'}
                          value={passwordData.newPassword}
                          onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                          className="w-full bg-white/5 rounded-xl border border-white/10 px-4 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Confirm Password</label>
                        <input
                          type={showPasswords ? 'text' : 'password'}
                          value={passwordData.confirmPassword}
                          onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                          className="w-full bg-white/5 rounded-xl border border-white/10 px-4 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                          required
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowPasswords(!showPasswords)}
                      className="text-xs text-muted-foreground hover:text-white flex items-center gap-2 transition-colors"
                    >
                      {showPasswords ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      {showPasswords ? 'Hide Secret Characters' : 'Show Secret Characters'}
                    </button>

                    {passwordMessage.text && (
                      <div className={cn(
                        'p-4 rounded-xl text-sm flex items-center gap-3',
                        passwordMessage.type === 'success' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-destructive/10 text-destructive border border-destructive/20'
                      )}>
                        {passwordMessage.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                        {passwordMessage.text}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={passwordLoading}
                      className="w-full py-3 bg-gradient-to-r from-primary to-blue-600 hover:from-primary/80 hover:to-blue-600/80 text-white font-bold rounded-xl text-sm transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-3 disabled:opacity-50"
                    >
                      {passwordLoading ? (
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <>
                          <Zap className="w-5 h-5" /> UPDATE ACCESS CREDENTIALS
                        </>
                      )}
                    </button>
                  </form>

                  <div className="mt-8 pt-8 border-t border-white/5">
                    <h4 className="text-sm font-bold text-white mb-4">Account Logout</h4>
                    <p className="text-xs text-muted-foreground mb-4">Logout from this device or all active sessions.</p>
                    <button
                      onClick={logout}
                      className="flex items-center gap-2 px-4 py-2 bg-destructive/10 hover:bg-destructive/20 text-destructive border border-destructive/20 rounded-lg text-xs font-bold transition-all"
                    >
                      <LogOut className="w-4 h-4" />
                      TERMINATE CURRENT SESSION
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Removed Coming Soon Tabs */}
          </div>
        </main>
      </div>
    </div>
  );
}