import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Zap, ChevronRight, Lock, Code2, Server, Eye, FileSpreadsheet, UploadCloud, Activity, Bot, CheckCircle2, Settings } from 'lucide-react';

function LandingPage() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', position: 'relative', overflowX: 'hidden' }}>
      <div className="hero-glow"></div>

      {/* Navigation */}
      <nav style={{ padding: '24px 48px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 10, borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <img src="/sih-logo-transparent.png" alt="Smart India Hackathon" style={{ height: '45px', objectFit: 'contain' }} />
          <span style={{ fontSize: '1.25rem', fontWeight: '800', letterSpacing: '-0.5px' }}>Code <span className="gradient-text">Reapers</span></span>
        </div>

        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <a href="#how-it-works" style={{ color: 'var(--text-secondary)', fontWeight: '500', transition: 'color 0.2s', padding: '8px 16px', textDecoration: 'none' }} onMouseOver={(e) => e.target.style.color = 'var(--text-primary)'} onMouseOut={(e) => e.target.style.color = 'var(--text-secondary)'}>How it Works</a>
          <a href="#features" style={{ color: 'var(--text-secondary)', fontWeight: '500', transition: 'color 0.2s', padding: '8px 16px', textDecoration: 'none' }} onMouseOver={(e) => e.target.style.color = 'var(--text-primary)'} onMouseOut={(e) => e.target.style.color = 'var(--text-secondary)'}>Features</a>
          <a href="#b2b-integration" style={{ color: 'var(--text-secondary)', fontWeight: '500', transition: 'color 0.2s', padding: '8px 16px', textDecoration: 'none' }} onMouseOver={(e) => e.target.style.color = 'var(--text-primary)'} onMouseOut={(e) => e.target.style.color = 'var(--text-secondary)'}>Future Scope</a>
          <Link to="/login" style={{ color: 'var(--text-secondary)', fontWeight: '500', transition: 'color 0.2s', padding: '8px 16px', marginLeft: '12px' }} onMouseOver={(e) => e.target.style.color = 'var(--text-primary)'} onMouseOut={(e) => e.target.style.color = 'var(--text-secondary)'}>
            Sign In
          </Link>
          <Link to="/signup" className="btn-secondary" style={{ padding: '8px 20px', fontSize: '0.9rem' }}>
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 10 }}>
        <section style={{ padding: '100px 24px', textAlign: 'center', maxWidth: '1000px' }}>
          <div className="animate-fade-in glass-panel" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 16px', borderRadius: '100px', marginBottom: '40px', color: 'var(--text-secondary)', fontSize: '0.875rem', fontWeight: '500' }}>
            <ShieldCheck size={16} color="var(--text-primary)" />
            <span>Code Reapers SIH Hackathon Project</span>
          </div>

          <h1 className="animate-fade-in delay-100" style={{ fontSize: '5rem', fontWeight: '800', lineHeight: '1.05', letterSpacing: '-2.5px', marginBottom: '24px' }}>
            Automate Product Label <br /><span className="gradient-text">Compliance Audits</span>
          </h1>

          <p className="animate-fade-in delay-200" style={{ color: 'var(--text-secondary)', fontSize: '1.25rem', maxWidth: '700px', margin: '0 auto 48px auto', lineHeight: '1.6' }}>
            Instantly extract and validate MRP, Net Quantity, and Customer Care details using advanced multimodal AI to ensure 100% regulatory compliance.
          </p>

          <div className="animate-fade-in delay-300" style={{ display: 'flex', gap: '20px', justifyContent: 'center' }}>
            <Link to="/signup" className="btn-primary" style={{ padding: '16px 32px', fontSize: '1.1rem' }}>
              Start Scanning <ChevronRight size={18} />
            </Link>
            <Link to="/login" className="btn-secondary" style={{ padding: '16px 32px', fontSize: '1.1rem' }}>
              View Dashboard
            </Link>
          </div>
        </section>

        {/* Dynamic Metric Bar */}
        <div className="animate-fade-in glass-panel" style={{ width: '100%', maxWidth: '1200px', padding: '40px 60px', display: 'flex', justifyContent: 'space-around', alignItems: 'center', background: 'var(--bg-secondary)', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.05)', marginTop: '40px' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', fontWeight: '800', color: '#10b981' }}>99%</div>
            <div style={{ color: 'var(--text-secondary)', fontWeight: '500' }}>OCR Accuracy</div>
          </div>
          <div style={{ width: '1px', height: '60px', background: 'var(--border-color)' }}></div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', fontWeight: '800', color: '#10b981' }}>&lt; 2s</div>
            <div style={{ color: 'var(--text-secondary)', fontWeight: '500' }}>Processing Time</div>
          </div>
          <div style={{ width: '1px', height: '60px', background: 'var(--border-color)' }}></div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', fontWeight: '800', color: '#06b6d4' }}>6+</div>
            <div style={{ color: 'var(--text-secondary)', fontWeight: '500' }}>Mandatory Fields Checked</div>
          </div>
        </div>

        {/* How It Works Section */}
        <section id="how-it-works" style={{ width: '100%', padding: '120px 24px', background: 'var(--bg-secondary)', marginTop: '100px' }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <div style={{ textAlign: 'center', marginBottom: '80px' }}>
              <h2 style={{ fontSize: '3rem', fontWeight: '800', marginBottom: '16px' }}>How It Works</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '1.2rem', maxWidth: '600px', margin: '0 auto' }}>A seamless pipeline from physical packaging to verified digital compliance report.</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px' }}>
              {[
                { icon: <UploadCloud size={32} color="#10b981" />, title: "1. Upload", desc: "User uploads a photo of the packaged commodity label using any device." },
                { icon: <Bot size={32} color="#06b6d4" />, title: "2. AI Extraction", desc: "Mistral Pixtral engine analyzes the image structure and extracts embedded text." },
                { icon: <Server size={32} color="#10b981" />, title: "3. Rule Engine", desc: "Dynamic RegEx engine validates the extracted data against Government Metrology rules." },
                { icon: <FileSpreadsheet size={32} color="#10b981" />, title: "4. Report Gen", desc: "System auto-generates downloadable PDF compliance certificates." }
              ].map((step, idx) => (
                <div key={idx} style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '32px', position: 'relative' }}>
                  <div style={{ background: 'var(--border-color)', width: '64px', height: '64px', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '24px' }}>
                    {step.icon}
                  </div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '12px' }}>{step.title}</h3>
                  <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6' }}>{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features Showcase */}
        <section id="features" style={{ width: '100%', padding: '120px 24px' }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '80px', alignItems: 'center' }}>
            <div>
              <h2 style={{ fontSize: '3rem', fontWeight: '800', marginBottom: '24px', lineHeight: '1.1' }}>Powerful <span style={{ color: '#06b6d4' }}>Admin Capabilities</span></h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', marginBottom: '32px', lineHeight: '1.6' }}>The Code Reapers platform isn't just a scanner. It's a complete ecosystem management tool built for administrators and regulatory bodies.</p>

              <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {[
                  { title: 'Dynamic Rule Engine', desc: 'Add or modify RegEx compliance rules directly from the UI without rewriting code.' },
                  { title: 'Dispute Resolution', desc: 'Users can flag false-negatives. Admins can view the original image and manually override results.' },
                  { title: 'Access Control', desc: 'Suspend or promote users seamlessly through the integrated RBAC dashboard.' }
                ].map((f, i) => (
                  <li key={i} style={{ display: 'flex', gap: '16px' }}>
                    <div style={{ marginTop: '4px' }}><CheckCircle2 size={24} color="#10b981" /></div>
                    <div>
                      <h4 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '4px' }}>{f.title}</h4>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.5' }}>{f.desc}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <div style={{ position: 'relative' }}>
              <div style={{ position: 'absolute', inset: '-20px', background: 'radial-gradient(circle at center, rgba(139, 92, 246, 0.2) 0%, transparent 70%)', zIndex: 0 }}></div>
              <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '24px', padding: '32px', position: 'relative', zIndex: 1, boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px' }}>
                  <Settings color="#06b6d4" />
                  <h3 style={{ fontSize: '1.2rem', fontWeight: '600' }}>Admin Console Preview</h3>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ background: 'var(--bg-secondary)', padding: '16px', borderRadius: '8px', display: 'flex', justifyContent: 'space-between' }}>
                    <span>Total Global Scans</span>
                    <span style={{ fontWeight: 'bold' }}>1,248</span>
                  </div>
                  <div style={{ background: 'var(--bg-secondary)', padding: '16px', borderRadius: '8px', display: 'flex', justifyContent: 'space-between' }}>
                    <span>Pending Disputes</span>
                    <span style={{ fontWeight: 'bold', color: '#06b6d4' }}>14</span>
                  </div>
                  <div style={{ background: 'var(--bg-secondary)', padding: '16px', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', borderLeft: '4px solid #10b981' }}>
                    <span>Rule: MRP Check</span>
                    <span style={{ color: '#10b981' }}>ACTIVE</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Future Scope: B2B E-commerce Section */}
        <section id="b2b-integration" style={{ width: '100%', padding: '100px 24px', background: 'rgba(59, 130, 246, 0.05)', position: 'relative' }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto', textAlign: 'center' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(59, 130, 246, 0.1)', padding: '6px 16px', borderRadius: '100px', marginBottom: '24px', color: '#10b981', fontSize: '0.875rem', fontWeight: '600', border: '1px solid rgba(59, 130, 246, 0.3)' }}>
              <Code2 size={16} />
              <span>Future Scope</span>
            </div>
            <h2 style={{ fontSize: '3rem', fontWeight: '800', marginBottom: '24px' }}>B2B <span style={{ color: '#10b981' }}>E-Commerce Integration</span></h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.15rem', maxWidth: '700px', margin: '0 auto 48px auto', lineHeight: '1.6' }}>
              Designed to connect directly with Amazon, Flipkart, and other major marketplaces. Bulk scan product listings to instantly perform seller-side compliance checks. A powerful tool for both government regulators and e-commerce platforms.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px', marginTop: '40px' }}>
              <div style={{ background: 'var(--bg-secondary)', padding: '32px', borderRadius: '16px', border: '1px solid var(--border-color)', textAlign: 'left' }}>
                <Activity size={32} color="#06b6d4" style={{ marginBottom: '16px' }} />
                <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '12px' }}>Bulk Image Scanning</h3>
                <p style={{ color: 'var(--text-secondary)' }}>Process thousands of listing images concurrently via API to check for mandatory labelling.</p>
              </div>
              <div style={{ background: 'var(--bg-secondary)', padding: '32px', borderRadius: '16px', border: '1px solid var(--border-color)', textAlign: 'left' }}>
                <Eye size={32} color="#10b981" style={{ marginBottom: '16px' }} />
                <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '12px' }}>Seller Side Compliance</h3>
                <p style={{ color: 'var(--text-secondary)' }}>Automated audits on the seller endpoints to ensure no unverified products enter the catalog.</p>
              </div>
              <div style={{ background: 'var(--bg-secondary)', padding: '32px', borderRadius: '16px', border: '1px solid var(--border-color)', textAlign: 'left' }}>
                <Lock size={32} color="#10b981" style={{ marginBottom: '16px' }} />
                <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '12px' }}>Gov & Marketplace Sync</h3>
                <p style={{ color: 'var(--text-secondary)' }}>Joint intelligence allowing regulatory authorities and platforms to continuously monitor real-time dashboards.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Future Scope: Multi-Language Section */}
        <section id="multi-language" style={{ width: '100%', padding: '100px 24px', background: 'rgba(139, 92, 246, 0.05)', position: 'relative' }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto', textAlign: 'center' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(139, 92, 246, 0.1)', padding: '6px 16px', borderRadius: '100px', marginBottom: '24px', color: '#06b6d4', fontSize: '0.875rem', fontWeight: '600', border: '1px solid rgba(139, 92, 246, 0.3)' }}>
              <Zap size={16} />
              <span>Key Differentiator</span>
            </div>
            <h2 style={{ fontSize: '3rem', fontWeight: '800', marginBottom: '24px' }}>Indic <span style={{ color: '#06b6d4' }}>Multi-Language Support</span></h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.15rem', maxWidth: '700px', margin: '0 auto 48px auto', lineHeight: '1.6' }}>
              Indian product packaging is inherently multilingual. Our roadmap includes upgrading the extraction engine to natively process English alongside Hindi, Tamil, Telugu, and other regional languages—ensuring 100% compliance regardless of the locale.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px', marginTop: '40px' }}>
              <div style={{ background: 'var(--bg-secondary)', padding: '32px', borderRadius: '16px', border: '1px solid var(--border-color)', textAlign: 'left' }}>
                <Bot size={32} color="#06b6d4" style={{ marginBottom: '16px' }} />
                <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '12px' }}>Polyglot Extraction</h3>
                <p style={{ color: 'var(--text-secondary)' }}>Extracting overlapping multilingual text (e.g., Hindi instructions alongside English ingredient lists).</p>
              </div>
              <div style={{ background: 'var(--bg-secondary)', padding: '32px', borderRadius: '16px', border: '1px solid var(--border-color)', textAlign: 'left' }}>
                <ShieldCheck size={32} color="#10b981" style={{ marginBottom: '16px' }} />
                <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '12px' }}>Regional Rule Engine</h3>
                <p style={{ color: 'var(--text-secondary)' }}>State-specific compliance rules automatically applied based on textual language detection.</p>
              </div>
              <div style={{ background: 'var(--bg-secondary)', padding: '32px', borderRadius: '16px', border: '1px solid var(--border-color)', textAlign: 'left' }}>
                <FileSpreadsheet size={32} color="#10b981" style={{ marginBottom: '16px' }} />
                <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '12px' }}>Localized Reporting</h3>
                <p style={{ color: 'var(--text-secondary)' }}>Generate PDF compliance certificates natively in the language of the manufacturer or state authority.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Future Scope: Barcode & QR Section */}
        <section id="barcode-integration" style={{ width: '100%', padding: '100px 24px', background: 'rgba(16, 185, 129, 0.05)', position: 'relative' }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto', textAlign: 'center' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(16, 185, 129, 0.1)', padding: '6px 16px', borderRadius: '100px', marginBottom: '24px', color: '#10b981', fontSize: '0.875rem', fontWeight: '600', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
              <Code2 size={16} />
              <span>Smart Identification</span>
            </div>
            <h2 style={{ fontSize: '3rem', fontWeight: '800', marginBottom: '24px' }}>Global Barcode & <span style={{ color: '#10b981' }}>QR Integration</span></h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.15rem', maxWidth: '700px', margin: '0 auto 48px auto', lineHeight: '1.6' }}>
              Eliminate redundant scans and build an immutable national product registry. By integrating global barcode data, the platform instantly identifies if a commodity has already been audited, building a centralized trusted catalog.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px', marginTop: '40px' }}>
              <div style={{ background: 'var(--bg-secondary)', padding: '32px', borderRadius: '16px', border: '1px solid var(--border-color)', textAlign: 'left' }}>
                <Activity size={32} color="#10b981" style={{ marginBottom: '16px' }} />
                <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '12px' }}>Deduplication Engine</h3>
                <p style={{ color: 'var(--text-secondary)' }}>Failsafe duplicate detection. Instantly pull up history if a barcode has already been scanned in the past.</p>
              </div>
              <div style={{ background: 'var(--bg-secondary)', padding: '32px', borderRadius: '16px', border: '1px solid var(--border-color)', textAlign: 'left' }}>
                <Server size={32} color="#06b6d4" style={{ marginBottom: '16px' }} />
                <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '12px' }}>Centralized Database</h3>
                <p style={{ color: 'var(--text-secondary)' }}>Organically build a massive government registry mapping every barcode to its compliance track record.</p>
              </div>
              <div style={{ background: 'var(--bg-secondary)', padding: '32px', borderRadius: '16px', border: '1px solid var(--border-color)', textAlign: 'left' }}>
                <ShieldCheck size={32} color="#10b981" style={{ marginBottom: '16px' }} />
                <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '12px' }}>Instant Verification</h3>
                <p style={{ color: 'var(--text-secondary)' }}>Consumers scan a QR code on products to instantly view the official compliance/safety certificate on their phones.</p>
              </div>
            </div>
          </div>
        </section>

      </main>

      {/* Footer */}
      <footer style={{ padding: '40px 24px', borderTop: '1px solid var(--border-color)', textAlign: 'center', background: 'rgba(0,0,0,0.5)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '16px' }}>
          <span style={{ fontSize: '1.1rem', fontWeight: '700' }}>Code Reapers</span>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Built for the Smart India Hackathon.</p>
      </footer>
    </div>
  );
}

export default LandingPage;
