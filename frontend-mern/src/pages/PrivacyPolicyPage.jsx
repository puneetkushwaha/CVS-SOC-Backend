import { Link } from 'react-router-dom';
import { Shield, Lock, FileText, ChevronLeft } from 'lucide-react';
import { Header } from '../components/layout/Header';
import { Sidebar } from '../components/layout/Sidebar';
import { useAuth } from '../services/AuthContext';

export default function PrivacyPolicyPage() {
  const { isAuthenticated } = useAuth();
  
  const content = (
    <div className="max-w-[800px] mx-auto py-12 px-6">
      {!isAuthenticated && (
        <Link to="/login" className="inline-flex items-center gap-2 text-primary hover:text-primary/80 font-medium mb-8 transition-colors">
          <ChevronLeft className="w-4 h-4" />
          Back to Login
        </Link>
      )}

      <div className="text-center mb-12">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 mb-6">
          <Shield className="w-10 h-10 text-primary" />
        </div>
        <h1 className="text-4xl font-bold text-foreground tracking-tight mb-4">Privacy Policy</h1>
        <p className="text-muted-foreground text-lg">Last updated: April 4, 2026</p>
      </div>

      <div className="space-y-8 text-foreground/90">
        <section className="bg-card rounded-2xl p-8 border border-border/50 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <Lock className="w-6 h-6 text-primary" />
            <h2 className="text-2xl font-semibold">1. Data Collection & Usage</h2>
          </div>
          <p className="leading-relaxed mb-4 text-muted-foreground">
            Cyber Vigilance System (CVS) respects your privacy and is committed to protecting the organizational and personal data you entrust to us.
            Our platform only collects data necessary for the operation of the Security Operations Center (SOC) dashboard.
          </p>
          <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
            <li>User profile information (Name, Email, Job Title).</li>
            <li>System access logs and session information.</li>
            <li>Security event data ingested from integrated SIEM solutions.</li>
          </ul>
        </section>

        <section className="bg-card rounded-2xl p-8 border border-border/50 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <FileText className="w-6 h-6 text-primary" />
            <h2 className="text-2xl font-semibold">2. Information Security</h2>
          </div>
          <p className="leading-relaxed text-muted-foreground mb-4">
            We implement strict security measures to ensure that your data is protected against unauthorized access, alteration, disclosure, or destruction.
            Authentication data is hashed using industry-standard cryptography, and all communications are encrypted via SSL/TLS.
          </p>
          <p className="leading-relaxed text-muted-foreground">
            Administrative access strictly requires authorization and roles are validated at the API level for every request.
          </p>
        </section>

        <section className="bg-card rounded-2xl p-8 border border-border/50 shadow-sm">
          <h2 className="text-2xl font-semibold mb-6">3. Data Retention</h2>
          <p className="leading-relaxed text-muted-foreground">
            Account data and SIEM logs are retained according to your organizational policies configured in the Settings.
            Users must coordinate with administrators to permanently delete records. A user can independently delete their personal account credential data via settings.
          </p>
        </section>

        <section className="bg-card rounded-2xl p-8 border border-border/50 shadow-sm">
          <h2 className="text-2xl font-semibold mb-6">4. Third-Party Integrations</h2>
          <p className="leading-relaxed text-muted-foreground">
            CVS integrates directly with Splunk and other Webhook mechanisms. Data transmitted to these third parties falls under the privacy commitments of those respective services. We do not sell or lease SOC data to analytical vendors.
          </p>
        </section>

        <div className="text-center pt-8 border-t border-border">
          <p className="text-muted-foreground">
            For questions or concerns, please contact your System Administrator.
          </p>
        </div>
      </div>
    </div>
  );

  if (isAuthenticated) {
    return (
      <div className="flex h-screen bg-background text-foreground overflow-hidden">
        <Sidebar />
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <Header />
          <main className="flex-1 overflow-y-auto w-full scrollbar-hide">
            {content}
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {content}
    </div>
  );
}
