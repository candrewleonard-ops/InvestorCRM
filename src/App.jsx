import { useState } from 'react';
import Inbox from './pages/Inbox';
import Investors from './pages/Investors';
import ContactPage from './pages/ContactPage';
import EmailTemplates from './pages/EmailTemplates';
import EmailCampaigns from './pages/EmailCampaigns';
import DebtSchedule from './pages/DebtSchedule';

function App() {
  const [page, setPage] = useState('inbox');
  const [selectedInvestor, setSelectedInvestor] = useState(null);

  const nav = (p) => { setPage(p); setSelectedInvestor(null); };

  const renderPage = () => {
    if (selectedInvestor) {
      return <ContactPage investorId={selectedInvestor} onBack={() => setSelectedInvestor(null)} />;
    }
    switch (page) {
      case 'inbox': return <Inbox />;
      case 'investors': return <Investors onSelectInvestor={(id) => setSelectedInvestor(id)} />;
      case 'templates': return <EmailTemplates />;
      case 'campaigns': return <EmailCampaigns />;
      case 'debt': return <DebtSchedule />;
      default: return <Inbox />;
    }
  };

  return (
    <>
      {/* ── Sidebar ─────────────────────── */}
      <nav className="sidebar">
        <div className="sidebar-logo">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
            <circle cx="12" cy="7" r="4"/>
          </svg>
          InvestorCRM
        </div>
        <div className="sidebar-nav">
          <div className="sidebar-section">
            <div className="sidebar-section-label">Main</div>
            <div className={`nav-item ${page === 'inbox' && !selectedInvestor ? 'active' : ''}`} onClick={() => nav('inbox')}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/>
                <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>
              </svg>
              Inbox
            </div>
            <div className={`nav-item ${page === 'investors' && !selectedInvestor ? 'active' : ''}`} onClick={() => nav('investors')}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                <circle cx="9" cy="7" r="4"/>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
              </svg>
              Investors
            </div>
          </div>

          <div className="sidebar-section">
            <div className="sidebar-section-label">Email</div>
            <div className={`nav-item ${page === 'templates' ? 'active' : ''}`} onClick={() => nav('templates')}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                <polyline points="22,6 12,13 2,6"/>
              </svg>
              Email Templates
            </div>
            <div className={`nav-item ${page === 'campaigns' ? 'active' : ''}`} onClick={() => nav('campaigns')}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="22" y1="2" x2="11" y2="13"/>
                <polygon points="22 2 15 22 11 13 2 9 22 2"/>
              </svg>
              Email Campaigns
            </div>
          </div>

          <div className="sidebar-section">
            <div className="sidebar-section-label">Finance</div>
            <div className={`nav-item ${page === 'debt' ? 'active' : ''}`} onClick={() => nav('debt')}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="1" x2="12" y2="23"/>
                <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
              </svg>
              Debt Schedule
            </div>
          </div>
        </div>
      </nav>

      {/* ── Main ────────────────────────── */}
      <div className="main">
        {renderPage()}
      </div>
    </>
  );
}

export default App;
