import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Shield, 
  Bell, 
  Settings, 
  User, 
  Moon, 
  Sun,
  Info,
  LogOut,
  LogIn,
  UserPlus,
  Check,
  Trash2,
  AlertTriangle,
  AlertCircle,
  CheckCircle,
  Info as InfoIcon,
  X,
  ChevronDown
} from 'lucide-react';
import { cn } from '../../utils/utils';
import { Modal } from '../ui/Modal';
import { Dropdown, DropdownItem, DropdownSeparator, DropdownHeader, DropdownFooter } from '../ui/Dropdown';
import { useTheme } from '../../hooks/useTheme';
import { useNotifications } from '../../hooks/useNotifications';
import { useAuth } from '../../services/AuthContext';
import socketService from '../../services/socketService';

export function Header() {
  const navigate = useNavigate();
  const { user: authUser, logout } = useAuth();
  const [time, setTime] = useState(new Date());
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [isInfoModalOpen, setIsInfoModalOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  
  const { theme, toggleTheme } = useTheme();
  const { 
    notifications, 
    unreadCount, 
    markAsRead, 
    markAllAsRead, 
    clearNotifications,
    removeNotification 
  } = useNotifications();

  // Update time every second
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Connect to socket service
  useEffect(() => {
    socketService.connect();
    return () => socketService.disconnect();
  }, []);

  // Close all dropdowns function
  const closeAllDropdowns = useCallback(() => {
    setActiveDropdown(null);
  }, []);

  // Create refs for each dropdown
  const notificationsRef = useRef(null);
  const settingsRef = useRef(null);
  const authRef = useRef(null);

  // Setup outside click handlers
  useEffect(() => {
    const handleClickOutside = (event) => {
      const clickedNotifications = notificationsRef.current && !notificationsRef.current.contains(event.target);
      const clickedSettings = settingsRef.current && !settingsRef.current.contains(event.target);
      const clickedAuth = authRef.current && !authRef.current.contains(event.target);

      if (clickedNotifications || clickedSettings || clickedAuth) {
        setActiveDropdown(null);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setActiveDropdown(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  // Toggle dropdown function
  const toggleDropdown = (name) => {
    setActiveDropdown(prev => prev === name ? null : name);
  };

  // Handle logout
  const handleLogout = () => {
    closeAllDropdowns();
    logout();
    navigate('/login');
  };

  // Format time for display
  const formatTime = (date, timezone) => {
    return date.toLocaleTimeString("en-US", {
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      timeZone: timezone,
    });
  };

  // Get notification icon based on type
  const getNotificationIcon = (type) => {
    const icons = {
      critical: <AlertTriangle className="w-4 h-4 text-destructive" />,
      warning: <AlertCircle className="w-4 h-4 text-amber-500" />,
      success: <CheckCircle className="w-4 h-4 text-emerald-500" />,
      info: <InfoIcon className="w-4 h-4 text-primary" />
    };
    return icons[type] || icons.info;
  };

  // Format notification timestamp
  const formatTimestamp = (timestamp) => {
    const now = new Date();
    const date = new Date(timestamp);
    const diff = now - date;
    
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return date.toLocaleDateString();
  };

  // Reusable header button component
  const HeaderButton = ({ icon: Icon, onClick, hasBadge, badgeCount, id }) => (
    <button
      id={id}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      onMouseDown={(e) => e.stopPropagation()}
      className={cn(
        'relative p-2.5 rounded-xl transition-all duration-200',
        'hover:bg-muted/50 active:scale-95',
        activeDropdown === id && 'bg-muted/50 ring-1 ring-primary/20'
      )}
    >
      <Icon className={cn(
        'w-5 h-5 transition-colors',
        activeDropdown === id ? 'text-primary' : 'text-muted-foreground'
      )} />
      {hasBadge && badgeCount > 0 && (
        <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] flex items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-white px-1 animate-in zoom-in duration-200">
          {badgeCount > 99 ? '99+' : badgeCount}
        </span>
      )}
    </button>
  );

  return (
    <>
      <header className="h-16 border-b border-white/5 bg-background/80 backdrop-blur-xl flex items-center justify-between px-6 sticky top-0 z-40">
        {/* Left Section - Logo and Time */}
        <div className="flex items-center gap-4">

          <div className="flex flex-col text-[10px] font-mono text-muted-foreground">
            <span className="font-semibold">LOCAL: {formatTime(time)}</span>
            <span>UTC: {formatTime(time, "UTC")}</span>
          </div>
        </div>

        {/* Right Section - Actions and Dropdowns */}
        <div className="flex items-center gap-2">
          {/* Global Threat Level */}
          <div className="flex items-center gap-1 bg-muted/30 px-3 py-1.5 rounded-full border border-border/40">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Global Threat Level:</span>
            <span className="px-2 py-0.5 bg-destructive/20 text-destructive text-[10px] font-bold rounded-full animate-pulse">
              CRITICAL
            </span>
          </div>

          <div className="h-8 w-[1px] bg-white/10 mx-2" />

          {/* Notifications Dropdown */}
          <div className="relative" ref={notificationsRef}>
            <HeaderButton 
              id="notifications" 
              icon={Bell} 
              onClick={() => toggleDropdown('notifications')}
              hasBadge={true}
              badgeCount={unreadCount}
            />

            <Dropdown isOpen={activeDropdown === 'notifications'} align="right" width="w-96">
              <DropdownHeader className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-foreground">Notifications</h3>
                  {unreadCount > 0 && (
                    <span className="px-2 py-0.5 bg-primary/20 text-primary text-xs font-bold rounded-full">
                      {unreadCount} new
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  {unreadCount > 0 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        markAllAsRead();
                      }}
                      className="text-xs text-primary hover:text-primary/80 flex items-center gap-1"
                    >
                      <Check className="w-3 h-3" /> Mark all read
                    </button>
                  )}
                  {notifications.length > 0 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        clearNotifications();
                      }}
                      className="text-xs text-destructive hover:text-destructive/80 flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" /> Clear
                    </button>
                  )}
                </div>
              </DropdownHeader>
              
              <div className="max-h-[400px] overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center text-muted-foreground">
                    <Bell className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No notifications</p>
                  </div>
                ) : (
                  notifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={cn(
                        'relative p-4 hover:bg-muted/30 transition-colors border-b border-border/20 last:border-0',
                        !notification.read && 'bg-primary/5'
                      )}
                    >
                      <div className="flex gap-3">
                        <div className="mt-1">
                          {getNotificationIcon(notification.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h4 className={cn(
                                'text-sm font-semibold',
                                !notification.read ? 'text-foreground' : 'text-muted-foreground'
                              )}>
                                {notification.title}
                              </h4>
                              <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                                {notification.message}
                              </p>
                              <span className="text-[10px] text-muted-foreground/60 mt-1 block">
                                {formatTimestamp(notification.timestamp)}
                              </span>
                            </div>
                            {!notification.read && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  markAsRead(notification.id);
                                }}
                                className="p-1 hover:bg-muted rounded transition-colors"
                              >
                                <X className="w-4 h-4 text-muted-foreground" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                      {!notification.read && (
                        <div className="absolute left-2 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-primary" />
                      )}
                    </div>
                  ))
                )}
              </div>
              
              <DropdownFooter className="justify-center">
                <button
                  onClick={() => { 
                    closeAllDropdowns(); 
                    navigate('/alerts'); 
                  }}
                  className="text-xs text-primary hover:text-primary/80 font-semibold"
                >
                  View all notifications
                </button>
              </DropdownFooter>
            </Dropdown>
          </div>

          {/* Settings Dropdown */}
          <div className="relative" ref={settingsRef}>
            <HeaderButton 
              id="settings" 
              icon={Settings} 
              onClick={() => toggleDropdown('settings')}
            />

            <Dropdown isOpen={activeDropdown === 'settings'} align="right" width="w-64">
              <DropdownHeader>
                <h3 className="font-semibold text-foreground">Settings</h3>
              </DropdownHeader>
              

              
              <DropdownSeparator />
              
              <div className="p-2">
                <DropdownItem 
                  icon={Settings}
                  onClick={() => {
                    closeAllDropdowns();
                    navigate('/preferences');
                  }}
                >
                  Preferences
                </DropdownItem>
                <DropdownItem 
                  icon={User}
                  onClick={() => {
                    closeAllDropdowns();
                    navigate('/account-settings');
                  }}
                >
                  Settings
                </DropdownItem>
              </div>
            </Dropdown>
          </div>

          {/* Info Button */}
          <div className="relative">
            <HeaderButton 
              id="info" 
              icon={Info} 
              onClick={() => setIsInfoModalOpen(true)}
            />
          </div>

          <div className="h-8 w-[1px] bg-white/10 mx-2" />

          {/* Auth Dropdown */}
          <div className="relative" ref={authRef}>
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleDropdown('auth');
              }}
              onMouseDown={(e) => e.stopPropagation()}
              className={cn(
                'flex items-center gap-2 px-3 py-2 rounded-xl transition-all duration-200',
                'hover:bg-muted/50 active:scale-95',
                activeDropdown === 'auth' && 'bg-muted/50 ring-1 ring-primary/20'
              )}
            >
              {authUser ? (
                <>
                  <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                    <span className="text-sm font-bold text-primary">
                      {authUser.name?.charAt(0).toUpperCase() || 'U'}
                    </span>
                  </div>
                  <div className="text-left hidden md:block">
                    <p className="text-sm font-semibold text-foreground">{authUser.name || 'User'}</p>
                    <p className="text-[10px] text-muted-foreground truncate max-w-[120px]">{authUser.email}</p>
                  </div>
                  <ChevronDown className={cn(
                    'w-4 h-4 text-muted-foreground transition-transform duration-200',
                    activeDropdown === 'auth' && 'rotate-180'
                  )} />
                </>
              ) : (
                <>
                  <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                    <User className="w-4 h-4 text-muted-foreground" />
                  </div>
                  <span className="text-sm font-medium text-muted-foreground hidden md:block">Sign In</span>
                  <ChevronDown className={cn(
                    'w-4 h-4 text-muted-foreground transition-transform duration-200',
                    activeDropdown === 'auth' && 'rotate-180'
                  )} />
                </>
              )}
            </button>

            <Dropdown isOpen={activeDropdown === 'auth'} align="right" width="w-64">
              {authUser ? (
                <>
                  <DropdownHeader className="flex-col items-start gap-1">
                    <p className="font-semibold text-foreground">{authUser.name || 'User'}</p>
                    <p className="text-xs text-muted-foreground">{authUser.email}</p>
                    <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-500 text-[10px] font-bold rounded-full mt-1">
                      AUTHENTICATED
                    </span>
                  </DropdownHeader>
                  <div className="p-2">
                    <DropdownItem 
                      icon={User}
                      onClick={() => {
                        closeAllDropdowns();
                        navigate('/profile');
                      }}
                    >
                      View Profile
                    </DropdownItem>
                    <DropdownItem 
                      icon={Settings}
                      onClick={() => {
                        closeAllDropdowns();
                        navigate('/account-settings');
                      }}
                    >
                      Settings
                    </DropdownItem>
                  </div>
                  <DropdownSeparator />
                  <div className="p-2">
                    <DropdownItem 
                      icon={LogOut} 
                      onClick={handleLogout}
                      danger
                    >
                      Sign Out
                    </DropdownItem>
                  </div>
                </>
              ) : (
                <>
                  <DropdownHeader>
                    <h3 className="font-semibold text-foreground">Welcome</h3>
                    <p className="text-xs text-muted-foreground">Sign in to access all features</p>
                  </DropdownHeader>
                  <div className="p-2">
                    <DropdownItem 
                      icon={LogIn} 
                      onClick={() => { 
                        closeAllDropdowns(); 
                        navigate('/login'); 
                      }}
                    >
                      Sign In
                    </DropdownItem>
                    <DropdownItem 
                      icon={UserPlus} 
                      onClick={() => { 
                        closeAllDropdowns(); 
                        navigate('/register'); 
                      }}
                    >
                      Create Account
                    </DropdownItem>
                  </div>
                </>
              )}
            </Dropdown>
          </div>
        </div>
      </header>

      {/* Info Modal */}
      <Modal
        isOpen={isInfoModalOpen}
        onClose={() => setIsInfoModalOpen(false)}
        title="About CVS"
        size="md"
      >
        <div className="space-y-6">
          <div className="flex items-center gap-4 p-4 bg-primary/10 rounded-xl border border-primary/20">
            <div className="w-16 h-16 rounded-xl bg-primary/20 flex items-center justify-center">
              <Shield className="w-10 h-10 text-primary" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-foreground">Cyber Vigilance System</h3>
              <p className="text-muted-foreground">Enterprise SOC Dashboard</p>
              <span className="inline-block mt-2 px-3 py-1 bg-primary/20 text-primary text-xs font-bold rounded-full">
                Version 1.0.0
              </span>
            </div>
          </div>

          <div className="space-y-4">
            <p className="text-sm text-muted-foreground leading-relaxed">
              CVS is a production-grade Security Operations Center dashboard designed for 
              real-time threat monitoring, incident management, and automated security responses.
            </p>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-muted/30 rounded-xl">
                <h4 className="text-sm font-semibold text-foreground mb-2">Core Features</h4>
                <ul className="space-y-1.5 text-xs text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                    Real-time threat monitoring
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                    Incident management
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                    AI-powered analytics
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                    Compliance tracking
                  </li>
                </ul>
              </div>

              <div className="p-4 bg-muted/30 rounded-xl">
                <h4 className="text-sm font-semibold text-foreground mb-2">Technology Stack</h4>
                <ul className="space-y-1.5 text-xs text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    React + Vite
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    Node.js + Express
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    MongoDB + Socket.IO
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    TailwindCSS
                  </li>
                </ul>
              </div>
            </div>

            <div className="p-4 bg-destructive/10 rounded-xl border border-destructive/20">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="w-4 h-4 text-destructive" />
                <h4 className="text-sm font-semibold text-destructive">Security Notice</h4>
              </div>
              <p className="text-xs text-muted-foreground">
                This system is intended for authorized security operations only. 
                All activities are monitored and logged. Unauthorized access is strictly prohibited.
              </p>
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
}
