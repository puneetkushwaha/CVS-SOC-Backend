import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Shield, Activity, Brain, Play, Zap, Lock, BarChart3, Users, ChevronRight, Terminal, Server, Wifi, LayoutDashboard } from 'lucide-react';
import '../styles/landing.css';
import { useAuth } from '../services/AuthContext';

export default function LandingPage() {
  const navigate = useNavigate();
  const { isAuthenticated, loading } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', { 
      hour12: false, 
      hour: '2-digit', 
      minute: '2-digit', 
      second: '2-digit' 
    });
  };

  const features = [
    {
      icon: <Activity />,
      title: 'Real-Time Threat Detection',
      description: 'Monitor your infrastructure with AI-powered detection that identifies threats in milliseconds.',
      tags: ['ML-Based', 'Zero-Day', 'Behavioral']
    },
    {
      icon: <Brain />,
      title: 'Automated Playbook Response',
      description: 'Execute predefined response workflows automatically when threats are detected.',
      tags: ['Auto-Remediation', 'SOAR', 'Customizable']
    },
    {
      icon: <BarChart3 />,
      title: 'Advanced Analytics',
      description: 'Gain actionable insights with comprehensive dashboards and threat intelligence.',
      tags: ['Visualizations', 'Reporting', 'Trends']
    },
    {
      icon: <Terminal />,
      title: 'Log Explorer',
      description: 'Search and analyze logs across your entire infrastructure in real-time.',
      tags: ['Full-Text', 'Filtering', 'Export']
    },
    {
      icon: <Server />,
      title: 'Compliance Management',
      description: 'Stay compliant with automated checks and detailed audit trails.',
      tags: ['SOC2', 'GDPR', 'HIPAA']
    },
    {
      icon: <Wifi />,
      title: 'Threat Hunting',
      description: 'Proactively search for hidden threats using IOC databases and threat feeds.',
      tags: ['IOC Matching', 'Threat Intel', 'Manual']
    }
  ];

  return (
    <div className="landing-page">
      {/* Navigation */}
      <nav className={`nav ${scrolled ? 'scrolled' : ''}`}>
        <div className="container nav-inner">
          <Link to="/landing" className="nav-brand">
            <div className="nav-logo">CV</div>
            <span className="nav-brand-text">Code<span>Virus</span>Security</span>
          </Link>
          
          <ul className="nav-links">
            <li><a href="#features">Features</a></li>
            <li><a href="#analytics">Analytics</a></li>
            <li><a href="#playbooks">Playbooks</a></li>
            <li><a href="#pricing">Pricing</a></li>
          </ul>

          <div className="nav-actions">
            <div className="nav-status">
              <span className="status-dot"></span>
              System Active
            </div>
            {isAuthenticated ? (
              <button onClick={() => navigate('/')} className="btn btn-primary nav-btn">
                Go to Dashboard
              </button>
            ) : (
              <>
                <Link to="/login" className="btn btn-secondary nav-btn">Sign In</Link>
                <Link to="/register" className="btn btn-primary nav-btn">Get Started</Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero">
        <div className="hero-bg-canvas">
          <div className="hero-grid-overlay"></div>
          <div className="hero-radial hero-radial-1"></div>
          <div className="hero-radial hero-radial-2"></div>
        </div>
        
        <div className="container">
          <div className="hero-content">
            <div className="hero-left">
              <div className="hero-badge">
                <span className="hero-badge-tag">New</span>
                AI-Powered SOC Dashboard v2.0
              </div>
              
              <h1 className="hero-title">
                <span className="line">Next-Gen Security</span>
                <span className="line">Operations Center</span>
                <span className="line accent">Powered by AI</span>
              </h1>
              
              <p className="hero-desc">
                Defend your infrastructure with real-time threat detection, automated playbook response, 
                and intelligent analytics. Join 12,000+ security professionals trusting CodeVirusSecurity.
              </p>
              
              <div className="hero-actions">
                {isAuthenticated ? (
                  <button 
                    className="btn btn-primary" 
                    onClick={() => navigate('/')}
                  >
                    Go to Dashboard
                    <LayoutDashboard size={18} />
                  </button>
                ) : (
                  <>
                    <button 
                      className="btn btn-primary" 
                      onClick={() => navigate('/register')}
                    >
                      Start Free Trial
                      <ChevronRight size={18} />
                    </button>
                    <button className="btn btn-secondary">
                      <Play size={18} />
                      Watch Demo
                    </button>
                  </>
                )}
              </div>
              
              <div className="hero-stats">
                <div className="hero-stat">
                  <div className="hero-stat-value">2.8M<span className="unit">+</span></div>
                  <div className="hero-stat-label">Threats Blocked Daily</div>
                </div>
                <div className="hero-stat">
                  <div className="hero-stat-value">47<span className="unit">ms</span></div>
                  <div className="hero-stat-label">Avg Detection Time</div>
                </div>
                <div className="hero-stat">
                  <div className="hero-stat-value">99.9<span className="unit">%</span></div>
                  <div className="hero-stat-label">Uptime SLA</div>
                </div>
              </div>
            </div>

            <div className="hero-right">
              <div className="hero-dashboard">
                <div className="dashboard-header">
                  <div className="dashboard-dots">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                  <span className="dashboard-title-bar">VIGILANCE COMMAND</span>
                  <span className="dashboard-time">{formatTime(currentTime)}</span>
                </div>
                
                <div className="dashboard-body">
                  <div className="dashboard-metrics">
                    <div className="mini-metric">
                      <div className="mini-metric-label">Active Threats</div>
                      <div className="mini-metric-value red">12</div>
                      <div className="mini-metric-change up">↑ 3 from yesterday</div>
                    </div>
                    <div className="mini-metric">
                      <div className="mini-metric-label">Protected Endpoints</div>
                      <div className="mini-metric-value green">1,847</div>
                      <div className="mini-metric-change up">↑ 24 new</div>
                    </div>
                    <div className="mini-metric">
                      <div className="mini-metric-label">SOC Score</div>
                      <div className="mini-metric-value blue">94/100</div>
                      <div className="mini-metric-change up">↑ Excellent</div>
                    </div>
                  </div>
                  
                  <div className="dashboard-alerts">
                    <div className="alerts-header">
                      <span className="alerts-title">Recent Alerts</span>
                      <span className="alerts-count">12 New</span>
                    </div>
                    <div className="alert-item">
                      <span className="alert-severity critical"></span>
                      <span className="alert-text">C2 beacon detected from 192.168.1.105</span>
                      <span className="alert-time">{formatTime(currentTime)}</span>
                    </div>
                    <div className="alert-item">
                      <span className="alert-severity high"></span>
                      <span className="alert-text">Brute force attempt on admin portal</span>
                      <span className="alert-time">{formatTime(new Date(currentTime.getTime() - 60000))}</span>
                    </div>
                    <div className="alert-item">
                      <span className="alert-severity medium"></span>
                      <span className="alert-text">Anomalous DNS queries detected</span>
                      <span className="alert-time">{formatTime(new Date(currentTime.getTime() - 120000))}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section" id="features">
        <div className="container">
          <div className="features-header">
            <span className="section-label">
              <Zap size={14} />
              Features
            </span>
            <h2 className="section-title">
              Everything You Need for <span className="highlight">Enterprise Security</span>
            </h2>
            <p className="section-desc">
              A comprehensive platform designed to meet the demands of modern security operations centers.
            </p>
          </div>
          
          <div className="features-grid">
            {features.map((feature, index) => (
              <div className="feature-card" key={index}>
                <div className="feature-card-icon">
                  {feature.icon}
                </div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
                <div className="feature-tags">
                  {feature.tags.map((tag, i) => (
                    <span className="feature-tag" key={i}>{tag}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-content">
            <h2 className="cta-title">Ready to Secure Your Infrastructure?</h2>
            <p className="cta-desc">
              Join thousands of security professionals using CodeVirusSecurity to protect their organizations.
              Start your free 14-day trial today.
            </p>
            <div className="hero-actions" style={{ justifyContent: 'center' }}>
              {isAuthenticated ? (
                <button 
                  className="btn btn-primary" 
                  onClick={() => navigate('/')}
                >
                  Go to Dashboard
                  <LayoutDashboard size={18} />
                </button>
              ) : (
                <>
                  <button 
                    className="btn btn-primary" 
                    onClick={() => navigate('/register')}
                  >
                    Start Free Trial
                    <ChevronRight size={18} />
                  </button>
                  <Link to="/login" className="btn btn-secondary">
                    Contact Sales
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <div className="footer-content">
            <div className="footer-brand">
              <Link to="/landing" className="nav-brand">
                <div className="nav-logo">CV</div>
                <span className="nav-brand-text">Code<span>Virus</span>Security</span>
              </Link>
              <p>
                Enterprise-grade security operations platform with AI-powered threat detection and automated response.
              </p>
            </div>
            
            <div className="footer-col">
              <h4>Product</h4>
              <ul>
                <li><a href="#features">Features</a></li>
                <li><a href="#pricing">Pricing</a></li>
                <li><a href="#integrations">Integrations</a></li>
                <li><a href="#changelog">Changelog</a></li>
              </ul>
            </div>
            
            <div className="footer-col">
              <h4>Resources</h4>
              <ul>
                <li><a href="#docs">Documentation</a></li>
                <li><a href="#api">API Reference</a></li>
                <li><a href="#guides">Guides</a></li>
                <li><a href="#blog">Blog</a></li>
              </ul>
            </div>
            
            <div className="footer-col">
              <h4>Company</h4>
              <ul>
                <li><a href="#about">About</a></li>
                <li><a href="#careers">Careers</a></li>
                <li><a href="#contact">Contact</a></li>
                <li><a href="#legal">Legal</a></li>
              </ul>
            </div>
          </div>
          
          <div className="footer-bottom">
            <p>© 2026 CodeVirusSecurity. All rights reserved.</p>
            <p>Built with ❤️ for security professionals</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
