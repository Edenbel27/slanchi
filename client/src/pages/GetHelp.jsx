import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, ChevronRight, Phone, MessageSquare, AlertTriangle,
  BookOpen, Send, X, Scale, HeartHandshake, Sparkles,
} from 'lucide-react';
import api from '../services/api';
import Sidebar from '../components/layout/Sidebar';
import PageLayout from '../components/layout/PageLayout';
import ReadAloudButton from '../components/ui/ReadAloudButton';
import { useLang } from '../context/LanguageContext';
import './GetHelp.css';

const FAQS = [
  {
    q: 'Is Slanchi free to use?',
    a: 'Yes. Slanchi is completely free. Some external support services listed in Get Help may have fees or sliding scales — these are clearly labelled.',
  },
  {
    q: 'How can I stay safe online?',
    a: 'Use the Quick Exit button at the top of the screen anytime. Use strong passwords and keep your devices locked when possible.',
  },
  {
    q: 'Does Slanchi provide emergency response or medical therapy?',
    a: 'No. Slanchi is an educational and support-navigation platform. If you feel unsafe or overwhelmed, reach out now to someone you trust, emergency services, or the nearest health facility.',
  },
  {
    q: 'Can I browse anonymously?',
    a: 'You can browse Learn without creating an account. Protected sections require an account, and HerVoice lets you hide your name publicly using Anonymous or Display Name options (SRS FR-0.5).',
  },
];

const HELPFUL_RESOURCES = [
  {
    icon: '🛡️',
    label: 'Personal Safety Guide for Women & Girls',
    meta: 'Quick Read • Audio Available',
    body: 'Your safety and dignity always matter. Remember: abuse is never your fault. Identify one trusted person, keep important documents accessible, and explore the Safety Toolkit whenever you are ready.',
  },
  {
    icon: '🌸',
    label: 'Mental Health & Grounding Tips',
    meta: 'Quick Read • Audio Available',
    body: 'When fear and silence weigh heavily on the mind, take one slow breath in for 4 seconds, hold for 2, and breathe out for 6. You do not have to carry everything alone. Speaking with a mental health professional or trusted friend can help.',
  },
  {
    icon: '⚖️',
    label: 'Knowing Your Legal Rights & Options',
    meta: 'Quick Read • Audio Available',
    body: 'Limited knowledge of rights should never block you from support. You have the right to seek protection orders, free legal aid consultation, medical care, and confidential guidance before deciding your next step.',
  },
];

export default function GetHelp() {
  const { t, lang } = useLang();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('all');
  const [freeOnly, setFreeOnly] = useState(false);

  const [openFaq, setOpenFaq] = useState(null);
  const [contactForm, setContactForm] = useState({ name: '', message: '' });
  const [contactSent, setContactSent] = useState(false);
  const [selectedResource, setSelectedResource] = useState(null);

  // Interactive Prototype Modals for Mental Health Therapy & Legal Consultant (Pitch Script 2:15 & 2:27)
  const [supportModalMode, setSupportModalMode] = useState(null); // 'counselor' | 'legal' | null
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState([]);
  const [chatLoading, setChatLoading] = useState(false);

  const SIDEBAR_LINKS = [
    { key: 'talk', label: t('talkToSomeone'), icon: '💬' },
    { key: 'services', label: t('findSupport'), icon: '💜' },
    { key: 'emergency', label: t('emergencyHelp'), icon: '🚨' },
    { key: 'faqs', label: t('faqsTitle'), icon: '❓' },
    { key: 'resources', label: t('helpfulResources'), icon: '📚' },
  ];

  useEffect(() => {
    setLoading(true);
    api.get('/get-help/services', {
      params: { type: filterType, free: freeOnly ? 'true' : undefined },
    })
      .then(res => setServices(res.data.data.services || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [filterType, freeOnly, lang]);

  function openSupportModal(mode) {
    setSupportModalMode(mode);
    setChatInput('');
    setChatHistory([
      {
        role: 'assistant',
        text:
          mode === 'legal'
            ? 'Welcome. You do not have to guess your legal options alone. Share a brief prototype question (for example: "What is a protection order?" or "Can I talk to a lawyer for free?") to explore general options.'
            : 'Welcome. Take a gentle breath — you are heard here. In a calm, non-judgmental space, share how you are feeling (prototype demo) to experience supportive listening and grounding.',
      },
    ]);
  }

  async function handleSupportChatSubmit(e, presetText) {
    e?.preventDefault();
    const message = (presetText ?? chatInput).trim();
    if (!message || !supportModalMode) return;

    setChatHistory(prev => [...prev, { role: 'user', text: message }]);
    if (!presetText) setChatInput('');
    setChatLoading(true);
    try {
      const res = await api.post('/get-help/support-chat', {
        mode: supportModalMode,
        message,
        lang,
      });
      setChatHistory(prev => [
        ...prev,
        { role: 'assistant', text: res.data.data.reply, disclaimer: res.data.data.disclaimer },
      ]);
    } catch {
      setChatHistory(prev => [
        ...prev,
        { role: 'assistant', text: 'We could not connect right now. Please reach out to a trusted person or local support line.' },
      ]);
    } finally {
      setChatLoading(false);
    }
  }

  async function handleContactSubmit(e) {
    e.preventDefault();
    try {
      await api.post('/get-help/contact', contactForm);
      setContactSent(true);
      setContactForm({ name: '', message: '' });
    } catch {}
  }

  function scrollToSection(key) {
    document.getElementById(`gh-sec-${key}`)?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <PageLayout
      sidebar={
        <Sidebar
          title={t('ghTitle')}
          subtitle="You're not alone."
          links={SIDEBAR_LINKS}
          onSelect={scrollToSection}
          bottomNote="You matter. Help is always here. 💜"
        />
      }
    >
      {/* Hero matching photo_19 */}
      <div className="hero-banner gh-hero">
        <div className="hero-content">
          <h1 className="hero-title">{t('ghTitle')}</h1>
          <p className="hero-subtitle">{t('ghTagline')}</p>
          <p className="hero-desc">{t('ghDesc')}</p>
          <div className="hero-actions">
            <button type="button" className="btn-primary" onClick={() => openSupportModal('counselor')}>
              {t('youAreEnough')}
            </button>
            <ReadAloudButton text={`${t('ghTitle')}. ${t('ghDesc')}`} />
          </div>
        </div>
        <span className="hero-handwritten-tag">Reach out. You're not alone ♥</span>
        <img
          src="/images/gh-hero-woman.jpg"
          alt="Woman smiling, hugging herself warmly"
          className="hero-banner-photo"
        />
      </div>

      {/* Emergency notice */}
      <div className="gh-emergency-banner">
        <AlertTriangle size={20} style={{ flexShrink: 0 }} />
        <span>{t('emergencyBanner')}</span>
      </div>

      {/* Quick nav pills */}
      <div className="gh-quick-nav">
        <button type="button" className="gh-quick-pill" onClick={() => openSupportModal('counselor')}>
          <HeartHandshake size={16} /> <span>{t('chatWithCounselor')}</span>
        </button>
        <button type="button" className="gh-quick-pill" onClick={() => openSupportModal('legal')}>
          <Scale size={16} /> <span>{t('askExpert')}</span>
        </button>
        <button type="button" className="gh-quick-pill" onClick={() => scrollToSection('services')}>
          <span>🔍</span> <span>{t('findSupport')}</span>
        </button>
        <button type="button" className="gh-quick-pill" onClick={() => scrollToSection('emergency')}>
          <AlertTriangle size={16} /> <span>{t('emergencyHelp')}</span>
        </button>
      </div>

      {/* Talk to Someone + Find Support Services + Emergency Help (matching photo_19) */}
      <div id="gh-sec-talk" className="gh-three-col">
        <div className="card gh-section">
          <div className="section-title gh-section-title"><MessageSquare size={18} /> {t('talkToSomeone')}</div>
          <p className="gh-section-desc">{t('talkDesc')}</p>
          <img
            src="/images/gh-talk-counselor.jpg"
            alt="Mental health counselor listening warmly"
            className="gh-section-img"
          />
          <button type="button" className="gh-option-row" onClick={() => openSupportModal('counselor')}>
            <span className="gh-option-icon">🧠</span>
            <div style={{ flex: 1 }}>
              <div className="gh-option-label">{t('chatWithCounselor')}</div>
              <div className="gh-option-desc">{t('chatDesc')}</div>
            </div>
            <ChevronRight size={15} color="var(--gray-400)" />
          </button>

          <Link to="/hervoice" className="gh-option-row">
            <span className="gh-option-icon">👥</span>
            <div style={{ flex: 1 }}>
              <div className="gh-option-label">{t('joinTheCommunity')}</div>
              <div className="gh-option-desc">{t('joinDesc')}</div>
            </div>
            <ChevronRight size={15} color="var(--gray-400)" />
          </Link>

          <button type="button" className="gh-option-row" onClick={() => openSupportModal('legal')}>
            <span className="gh-option-icon">⚖️</span>
            <div style={{ flex: 1 }}>
              <div className="gh-option-label">{t('askExpert')}</div>
              <div className="gh-option-desc">{t('askDesc')}</div>
            </div>
            <ChevronRight size={15} color="var(--gray-400)" />
          </button>
        </div>

        <div className="card gh-section">
          <div className="section-title gh-section-title"><Phone size={18} /> {t('findSupport')}</div>
          <p className="gh-section-desc">{t('findSupportDesc')}</p>
          <div className="gh-hands-heart" aria-hidden="true">🤲💗</div>
          <button type="button" className="gh-option-row" onClick={() => { setFilterType('counselling'); scrollToSection('services'); }}>
            <span className="gh-option-icon">💜</span>
            <div style={{ flex: 1 }}>
              <div className="gh-option-label">{t('mentalHealthSupport')}</div>
              <div className="gh-option-desc">{t('counselingTherapy')}</div>
            </div>
            <ChevronRight size={15} color="var(--gray-400)" />
          </button>
          <button type="button" className="gh-option-row" onClick={() => { setFilterType('shelter'); scrollToSection('services'); }}>
            <span className="gh-option-icon">🏠</span>
            <div style={{ flex: 1 }}>
              <div className="gh-option-label">{t('womensHelpCenters')}</div>
              <div className="gh-option-desc">{t('safeSpaces')}</div>
            </div>
            <ChevronRight size={15} color="var(--gray-400)" />
          </button>
          <button type="button" className="gh-option-row" onClick={() => { setFilterType('legal'); scrollToSection('services'); }}>
            <span className="gh-option-icon">⚖️</span>
            <div style={{ flex: 1 }}>
              <div className="gh-option-label">{t('youthSupport')}</div>
              <div className="gh-option-desc">{t('forGirls')}</div>
            </div>
            <ChevronRight size={15} color="var(--gray-400)" />
          </button>
          <div className="gh-view-more">
            <button type="button" className="btn-secondary" style={{ width: '100%' }} onClick={() => { setFilterType('all'); scrollToSection('services'); }}>
              {t('viewMoreServices')} <ArrowRight size={14} />
            </button>
          </div>
        </div>

        <div id="gh-sec-emergency" className="card gh-section gh-emergency-section">
          <div className="section-title gh-section-title"><AlertTriangle size={18} /> {t('emergencyHelp')}</div>
          <p className="gh-section-desc">{t('emergencyDesc')}</p>
          <div className="gh-emerg-call">
            <Phone size={26} color="var(--purple-600)" />
            <div>
              <div className="gh-emerg-call-number">{t('callEmergency')}</div>
              <div className="gh-emerg-call-label">{t('immediateDanger')}</div>
            </div>
          </div>
          <div className="gh-emerg-items">
            <div className="gh-emerg-item">
              <Phone size={16} />
              <div>
                <div className="gh-emerg-item-label">{t('localHelpline')}</div>
                <div className="gh-emerg-item-number">+251 111 123456</div>
              </div>
            </div>
            <div className="gh-emerg-item">
              <MessageSquare size={16} />
              <div>
                <div className="gh-emerg-item-label">{t('emergencyChat')}</div>
                <div className="gh-emerg-item-number">{t('support247')}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Support Services Directory (SRS FR-6.1, FR-6.2, NFR-6.1) */}
      <div id="gh-sec-services" style={{ marginBottom: 24 }}>
        <div className="section-header">
          <div className="section-title"><Phone size={18} /> {t('findSupport')}</div>
          <div className="gh-dir-filters">
            {[
              { v: 'all', label: 'All' },
              { v: 'hotline', label: 'Hotline' },
              { v: 'shelter', label: 'Shelter' },
              { v: 'legal', label: 'Legal' },
              { v: 'counselling', label: 'Therapy' },
            ].map(f => (
              <button
                key={f.v}
                type="button"
                className={`gh-filter-chip ${filterType === f.v ? 'active' : ''}`}
                onClick={() => setFilterType(f.v)}
              >
                {f.label}
              </button>
            ))}
            <button
              type="button"
              className={`gh-filter-chip ${freeOnly ? 'active' : ''}`}
              onClick={() => setFreeOnly(x => !x)}
            >
              Free Only
            </button>
          </div>
        </div>

        <div className="synthetic-banner">
          ⚠️ Transparency Notice (SRS NFR-6.1): Directory entries below are clearly labelled Sample / Unverified for hackathon demonstration.
        </div>

        {loading ? (
          <div className="spinner" />
        ) : (
          <div className="gh-services-grid">
            {services.map(svc => (
              <div key={svc.serviceId} className="card gh-service-card">
                <div className="gh-service-header">
                  <div>
                    <div className="gh-service-name">{svc.name}</div>
                    <span className="badge badge-purple">{svc.type}</span>
                  </div>
                  {svc.isSample ? (
                    <span className="badge badge-sample">{t('sampleUnverified')}</span>
                  ) : (
                    <span className="badge badge-green">{t('verified')}</span>
                  )}
                </div>
                <p className="gh-service-desc">{svc.description}</p>
                <div className="gh-service-meta">
                  <span>📞 {svc.contactMethod}</span>
                  <span>📍 {svc.coverage}</span>
                  <span>💰 {svc.cost}</span>
                  {svc.operatingHours && <span>🕐 {svc.operatingHours}</span>}
                  <span>🗓️ Last checked: {svc.lastChecked || 'Not yet verified'}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* FAQs + Helpful Resources + Contact Us */}
      <div className="gh-bottom-row">
        <div id="gh-sec-faqs" className="card gh-section">
          <div className="section-title gh-section-title" style={{ marginBottom: 6 }}>❓ {t('faqsTitle')}</div>
          <p className="gh-section-desc">{t('faqsDesc')}</p>
          {FAQS.map((faq, i) => (
            <div key={i} className="gh-faq-item">
              <button type="button" className="gh-faq-q" onClick={() => setOpenFaq(openFaq === i ? null : i)}>
                <span className="gh-faq-icon">💜</span>
                <span style={{ flex: 1 }}>{faq.q}</span>
                <ChevronRight size={15} className={`gh-faq-chevron ${openFaq === i ? 'open' : ''}`} />
              </button>
              {openFaq === i && <p className="gh-faq-a">{faq.a}</p>}
            </div>
          ))}
        </div>

        <div id="gh-sec-resources" className="card gh-section">
          <div className="section-title gh-section-title" style={{ marginBottom: 6 }}><BookOpen size={18} /> {t('helpfulResources')}</div>
          <p className="gh-section-desc">{t('helpfulDesc')}</p>
          {HELPFUL_RESOURCES.map(r => (
            <button key={r.label} type="button" className="gh-resource-row" onClick={() => setSelectedResource(r)}>
              <span className="gh-resource-icon">{r.icon}</span>
              <div style={{ flex: 1 }}>
                <div className="gh-resource-label">{r.label}</div>
                <div className="gh-resource-meta">{r.meta}</div>
              </div>
              <ChevronRight size={15} color="var(--gray-400)" />
            </button>
          ))}
        </div>

        <div className="card gh-section">
          <div className="section-title gh-section-title" style={{ marginBottom: 6 }}><Send size={18} /> {t('contactUs')}</div>
          <p className="gh-section-desc">{t('contactDesc')}</p>
          {contactSent ? (
            <div className="gh-contact-success">
              <div style={{ fontSize: 36 }}>💜</div>
              <p>{t('messageReceived')}</p>
              <button type="button" className="btn-secondary" style={{ marginTop: 12 }} onClick={() => setContactSent(false)}>
                Send Another
              </button>
            </div>
          ) : (
            <form onSubmit={handleContactSubmit} className="gh-contact-form">
              <div className="form-group">
                <input
                  placeholder={t('yourName')}
                  value={contactForm.name}
                  onChange={e => setContactForm(f => ({ ...f, name: e.target.value }))}
                />
              </div>
              <div className="form-group">
                <textarea
                  rows={3}
                  placeholder={t('yourMessage')}
                  value={contactForm.message}
                  onChange={e => setContactForm(f => ({ ...f, message: e.target.value }))}
                  required
                />
              </div>
              <button type="submit" className="btn-primary" style={{ width: '100%' }}>
                {t('sendMessage')} <ArrowRight size={15} />
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Closing Hope Banner (Pitch Script 3:03 — "And one morning, she smiles. A true smile.") */}
      <div className="card gh-hope-banner">
        <img src="/images/pc-mother-child.jpg" alt="Mother smiling with child" className="gh-hope-img" />
        <div className="gh-hope-copy">
          <h3 className="font-editorial">{t('joinUsTitle')}</h3>
          <p>{t('joinUsDesc')}</p>
        </div>
      </div>

      {/* Mental Health Counselor / Legal Consultant Interactive Prototype Modal */}
      {supportModalMode && (
        <div className="modal-overlay" onClick={() => setSupportModalMode(null)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>
                {supportModalMode === 'legal' ? '⚖️ Legal Consultant Preview' : '🧠 Mental Health Support Preview'}
              </h2>
              <button className="modal-close" onClick={() => setSupportModalMode(null)}><X size={18} /></button>
            </div>

            <div className="synthetic-banner">
              <Sparkles size={15} />
              <span>
                {supportModalMode === 'legal'
                  ? 'Prototype Demo — General legal rights information only, not formal legal advice.'
                  : 'Prototype Demo — Supportive reflection only, not medical therapy or emergency care.'}
              </span>
            </div>

            <div className="gh-chat-window">
              {chatHistory.map((msg, i) => (
                <div key={i} className={`gh-chat-bubble ${msg.role}`}>
                  <p>{msg.text}</p>
                  {msg.role === 'assistant' && (
                    <div style={{ marginTop: 6 }}>
                      <ReadAloudButton compact text={msg.text} />
                    </div>
                  )}
                </div>
              ))}
              {chatLoading && <div className="gh-chat-bubble assistant">Thinking gently…</div>}
            </div>

            <div className="gh-chat-presets">
              {(supportModalMode === 'legal'
                ? ['What are my legal options?', 'How do protection orders work?']
                : ['I feel overwhelmed and alone', 'Help me calm down and breathe']
              ).map(preset => (
                <button
                  key={preset}
                  type="button"
                  className="gh-preset-chip"
                  onClick={() => handleSupportChatSubmit(null, preset)}
                  disabled={chatLoading}
                >
                  {preset}
                </button>
              ))}
            </div>

            <form onSubmit={handleSupportChatSubmit} style={{ display: 'flex', gap: 8, marginTop: 10 }}>
              <input
                placeholder={supportModalMode === 'legal' ? 'Ask about legal rights & options…' : 'Share what is on your mind…'}
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
              />
              <button type="submit" className="btn-primary" disabled={chatLoading || !chatInput.trim()}>
                Send
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Helpful Resource Reader Modal */}
      {selectedResource && (
        <div className="modal-overlay" onClick={() => setSelectedResource(null)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{selectedResource.icon} {selectedResource.label}</h2>
              <button className="modal-close" onClick={() => setSelectedResource(null)}><X size={18} /></button>
            </div>
            <div style={{ marginBottom: 14 }}>
              <ReadAloudButton text={`${selectedResource.label}. ${selectedResource.body}`} />
            </div>
            <p style={{ fontSize: 15, color: 'var(--gray-700)', lineHeight: 1.75 }}>{selectedResource.body}</p>
          </div>
        </div>
      )}
    </PageLayout>
  );
}
