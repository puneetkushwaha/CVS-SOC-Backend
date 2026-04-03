import { useState, useEffect, useCallback } from 'react';
import { AlertTriangle, X, ShieldAlert, Server, Clock, Zap } from 'lucide-react';

import { cn } from '../../utils/utils';

const severityConfig = {
  CRITICAL: {
    bg: 'bg-destructive/20',
    border: 'border-destructive/50',
    icon: 'text-destructive',
    badge: 'bg-destructive text-white',
    pulse: true
  },
  HIGH: {
    bg: 'bg-orange-500/20',
    border: 'border-orange-500/50',
    icon: 'text-orange-500',
    badge: 'bg-orange-500 text-white',
    pulse: true
  },
  MEDIUM: {
    bg: 'bg-amber-500/20',
    border: 'border-amber-500/50',
    icon: 'text-amber-500',
    badge: 'bg-amber-500 text-white',
    pulse: false
  },
  LOW: {
    bg: 'bg-blue-500/20',
    border: 'border-blue-500/50',
    icon: 'text-blue-500',
    badge: 'bg-blue-500 text-white',
    pulse: false
  }
};

export function AlertToast({
  alert,
  isVisible,
  onDismiss,
  onViewPlaybook,
  autoDismissDelay = 30000
}) {
  const [isExiting, setIsExiting] = useState(false);

  const handleDismiss = useCallback(() => {
    setIsExiting(true);
    setTimeout(() => {
      onDismiss();
      setIsExiting(false);
    }, 300);
  }, [onDismiss]);

  const handleViewPlaybook = useCallback(() => {
    setIsExiting(true);
    setTimeout(() => {
      onViewPlaybook(alert);
      setIsExiting(false);
    }, 300);
  }, [onViewPlaybook, alert]);

  useEffect(() => {
    if (isVisible && autoDismissDelay > 0) {
      const timer = setTimeout(() => {
        handleDismiss();
      }, autoDismissDelay);
      return () => clearTimeout(timer);
    }
  }, [isVisible, autoDismissDelay]);

  if (!alert || !isVisible) return null;

  const config = severityConfig[alert.severity] || severityConfig.MEDIUM;

  return (
    <div
      className={cn(
        'fixed top-20 right-6 z-50 w-[400px] transition-all duration-300 ease-out',
        isExiting
          ? 'opacity-0 translate-x-10 scale-95'
          : 'opacity-100 translate-x-0 scale-100'
      )}
    >
      <div
        className={cn(
          'relative overflow-hidden rounded-xl border backdrop-blur-xl',
          config.bg,
          config.border,
          config.pulse && 'animate-pulse'
        )}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none" />

        <div className="p-4">
          <div className="flex items-start gap-3">
            <div className={cn(
              'flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center',
              config.bg,
              'border',
              config.border
            )}>
              <ShieldAlert className={cn('w-5 h-5', config.icon)} />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-bold text-foreground text-sm">
                  Critical Alert Detected
                </h3>
                <button
                  onClick={handleDismiss}
                  className="flex-shrink-0 p-1 rounded-lg hover:bg-white/10 transition-colors"
                >
                  <X className="w-4 h-4 text-muted-foreground" />
                </button>
              </div>

              <span className={cn(
                'inline-flex items-center px-2 py-0.5 rounded-md text-xs font-bold mt-1',
                config.badge
              )}>
                {alert.severity}
              </span>
            </div>
          </div>

          <div className="mt-4 space-y-2">
            <div className="flex items-center gap-2 text-sm">
              <Zap className="w-3.5 h-3.5 text-primary" />
              <span className="text-muted-foreground">Type:</span>
              <span className="font-semibold text-foreground">{alert.type}</span>
            </div>

            <div className="flex items-center gap-2 text-sm">
              <Server className="w-3.5 h-3.5 text-primary" />
              <span className="text-muted-foreground">Source IP:</span>
              <span className="font-mono text-foreground">{alert.sourceIp}</span>
            </div>

            <div className="flex items-center gap-2 text-sm">
              <Clock className="w-3.5 h-3.5 text-primary" />
              <span className="text-muted-foreground">Time:</span>
              <span className="text-foreground">{alert.timestamp}</span>
            </div>
          </div>

          <div className="mt-4 flex gap-2">
            <button
              onClick={handleViewPlaybook}
              className={cn(
                'flex-1 py-2 px-4 rounded-lg font-semibold text-sm transition-all duration-200',
                'bg-primary hover:bg-primary/90 text-white',
                'hover:shadow-lg hover:shadow-primary/25',
                'active:scale-[0.98]'
              )}
            >
              View Playbook

            </button>
            <button
              onClick={handleDismiss}
              className="py-2 px-4 rounded-lg font-medium text-sm transition-all duration-200 bg-white/10 hover:bg-white/20 text-muted-foreground hover:text-foreground"
            >
              Dismiss
            </button>
          </div>
        </div>

        <div className={cn(
          'absolute bottom-0 left-0 right-0 h-1',
          config.icon === 'text-destructive' ? 'bg-destructive' :
            config.icon === 'text-orange-500' ? 'bg-orange-500' :
              config.icon === 'text-amber-500' ? 'bg-amber-500' : 'bg-blue-500'
        )}>
          <div
            className={cn(
              'h-full bg-white/50 animate-[shrink_15s_linear_forwards]',
              config.icon === 'text-destructive' ? 'bg-destructive/50' :
                config.icon === 'text-orange-500' ? 'bg-orange-500/50' :
                  config.icon === 'text-amber-500' ? 'bg-amber-500/50' : 'bg-blue-500/50'
            )}
            style={{
              animation: `shrink ${autoDismissDelay}ms linear forwards`
            }}
          />
        </div>
      </div>

      <style>{`
        @keyframes shrink {
          from { width: 100%; }
          to { width: 0%; }
        }
      `}</style>
    </div>
  );
}
