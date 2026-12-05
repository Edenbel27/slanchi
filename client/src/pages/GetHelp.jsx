import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, ChevronRight, Phone, MessageSquare, AlertTriangle,
  BookOpen, Send, X, Scale, HeartHandshake, Sparkles, MapPin, Wallet,
  CalendarDays, Search, ShieldCheck,
} from 'lucide-react';
import api from '../services/api';
import Sidebar from '../components/layout/Sidebar';
import PageLayout from '../components/layout/PageLayout';
import ReadAloudButton from '../components/ui/ReadAloudButton';
import { useLang } from '../context/LanguageContext';
import publicAsset from '../utils/publicAsset';
import './GetHelp.css';

const FAQ_KEYS = [
  { qKey: 'ghFaq1Q', aKey: 'ghFaq1A' },
  { qKey: 'ghFaq2Q', aKey: 'ghFaq2A' },
  { qKey: 'ghFaq3Q', aKey: 'ghFaq3A' },
  { qKey: 'ghFaq4Q', aKey: 'ghFaq4A' },
];

const HELPFUL_RESOURCE_KEYS = [
  { icon: '🛡️', labelKey: 'ghRes1Title', metaKey: 'ghResMeta', bodyKey: 'ghRes1Body' },
  { icon: '🌸', labelKey: 'ghRes2Title', metaKey: 'ghResMeta', bodyKey: 'ghRes2Body' },
  { icon: '⚖️', labelKey: 'ghRes3Title', metaKey: 'ghResMeta', bodyKey: 'ghRes3Body' },
];

export default function GetHelp() {
  const { t, lang } = useLang();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [directoryError, setDirectoryError] = useState(false);
  const [directoryRefresh, setDirectoryRefresh] = useState(0);
  const [filterType, setFilterType] = useState('all');
  const [freeOnly, setFreeOnly] = useState(false);
  const [serviceSearch, setServiceSearch] = useState('');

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
    setDirectoryError(false);
    api.get('/get-help/services', {
      params: { type: filterType, free: freeOnly ? 'true' : undefined },
    })
      .then(res => setServices(res.data.data.services || []))
      .catch(error => {
        console.error('Unable to load support directory:', error);
        setDirectoryError(true);
        setServices([]);
      })
      .finally(() => setLoading(false));
  }, [filterType, freeOnly, lang, directoryRefresh]);

  const visibleServices = services.filter(service => {
    const query = serviceSearch.trim().toLocaleLowerCase();
    if (!query) return true;
    return [
      service.name,
      service.description,
      service.contactMethod,
      service.coverage,
      service.cost,
      t(`svcType_${service.type}`),
    ].join(' ').toLocaleLowerCase().includes(query);
  });

  function openSupportModal(mode) {
    setSupportModalMode(mode);
    setChatInput('');
    setChatHistory([
      {
        role: 'assistant',
        text: mode === 'legal' ? t('ghLegalWelcome') : t('ghCounselorWelcome'),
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
        { role: 'assistant', text: t('ghChatFallback') },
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
          subtitle={t('ghSidebarSub')}
          links={SIDEBAR_LINKS}
          onSelect={scrollToSection}
          bottomNote={t('ghSidebarNote')}
        />
      }
    >
      <div className="hero-banner gh-hero">
        <div className="hero-content">
          <h1 className="hero-title">{t('ghTitle')}</h1>
          <p className="hero-subtitle">{t('ghTagline')}</p>
          <p className="hero-desc">{t('ghDesc')}</p>
          <div className="hero-actions">
            <button type="button" className="btn-primary" onClick={() => scrollToSection('services')}>
              {t('browseServices')} <ArrowRight size={16} />
            </button>
            <ReadAloudButton text={`${t('ghTitle')}. ${t('ghDesc')}`} />
          </div>
        </div>
        <div className="gh-professional-portraits" role="group" aria-label="Professional portraits">
          <img src={publicAsset('/images/get-help-professional-1.jpg')} alt="Portrait of a woman professional in a dark jacket" />
          <img src={publicAsset('/images/get-help-professional-2.jpg')} alt="Portrait of a smiling woman professional" />
        </div>
      </div>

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

      <section id="gh-sec-services" className="gh-directory" aria-labelledby="gh-directory-title">
        <div className="gh-directory-heading">
          <div className="gh-directory-copy">
            <span className="gh-directory-eyebrow">{t('ghDirectoryEyebrow')}</span>
            <h2 id="gh-directory-title">{t('ghDirectoryHeading')}</h2>
            <p>{t('ghDirectoryIntro')}</p>
          </div>
          <div className="gh-directory-count">
            <ShieldCheck size={18} />
            <span>{t('ghDirectoryStatus')}</span>
          </div>
        </div>

        <div className="gh-directory-tools">
          <div className="gh-dir-filters" role="group" aria-label={t('ghFilterByType')}>
            {[
              { v: 'all', label: t('filterAll') },
              { v: 'hotline', label: t('filterHotline') },
              { v: 'shelter', label: t('filterShelter') },
              { v: 'legal', label: t('filterLegal') },
              { v: 'counselling', label: t('filterTherapy') },
            ].map(f => (
              <button
                key={f.v}
                type="button"
                className={`gh-filter-chip ${filterType === f.v ? 'active' : ''}`}
                aria-pressed={filterType === f.v}
                onClick={() => setFilterType(f.v)}
              >
                {f.label}
              </button>
            ))}
            <button
              type="button"
              className={`gh-filter-chip ${freeOnly ? 'active' : ''}`}
              aria-pressed={freeOnly}
              onClick={() => setFreeOnly(x => !x)}
            >
              {t('filterFreeOnly')}
            </button>
          </div>
          <label className="gh-search">
            <Search size={17} aria-hidden="true" />
            <input
              type="search"
              aria-label={t('ghSearchLabel')}
              value={serviceSearch}
              onChange={event => setServiceSearch(event.target.value)}
              placeholder={t('ghSearchPlaceholder')}
            />
          </label>
        </div>

        <div className="synthetic-banner">
          {t('ghTransparencyNotice')}
        </div>

        {loading ? (
          <div className="gh-directory-state"><div className="spinner" /></div>
        ) : directoryError ? (
          <div className="gh-directory-state" role="alert">
            <p>{t('ghDirectoryError')}</p>
            <button type="button" className="btn-secondary" onClick={() => setDirectoryRefresh(current => current + 1)}>
              {t('ghTryAgain')}
            </button>
          </div>
        ) : visibleServices.length === 0 ? (
          <div className="gh-directory-state">
            <p>{t('ghNoServices')}</p>
          </div>
        ) : (
          <div className="gh-services-grid">
            {visibleServices.map(svc => (
              <div key={svc.serviceId} className="card gh-service-card">
                <div className="gh-service-header">
                  <div>
                    <div className="gh-service-name">{svc.name}</div>
                    <span className="badge badge-purple">{t(`svcType_${svc.type}`)}</span>
                  </div>
                  {svc.isSample ? (
                    <span className="badge badge-sample">{t('sampleUnverified')}</span>
                  ) : (
                    <span className={`badge ${svc.verificationStatus === 'verified' ? 'badge-green' : 'badge-sample'}`}>{svc.verificationStatus === 'verified' ? t('verified') : t('unverifiedOnly')}</span>
                  )}
                </div>
                <p className="gh-service-desc">{svc.description}</p>
                <div className="gh-service-meta">
                  <span><MessageSquare size={14} /> {t('ghContactLabel')}: {svc.contactMethod}</span>
                  <span><MapPin size={14} /> {t('ghCoverageLabel')}: {svc.coverage}</span>
                  <span><Wallet size={14} /> {t('ghCostLabel')}: {svc.cost}</span>
                  {svc.operatingHours && <span>🕐 {svc.operatingHours}</span>}
                  <span><CalendarDays size={14} /> {t('lastCheckedLabel')} {svc.lastChecked || t('notYetVerified')}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <div id="gh-sec-talk" className="gh-three-col">
        <div className="card gh-section">
          <div className="section-title gh-section-title"><MessageSquare size={18} /> {t('talkToSomeone')}</div>
          <p className="gh-section-desc">{t('talkDesc')}</p>
          <img
            src={publicAsset('/images/gh-talk-counselor.jpg')}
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
              <div className="gh-emerg-call-number">{t('emergencyHelp')}</div>
              <div className="gh-emerg-call-label">{t('emergencyDesc')}</div>
            </div>
          </div>
        </div>
      </div>

      {/* FAQs + Helpful Resources + Contact Us */}
      <div className="gh-bottom-row">
        <div id="gh-sec-faqs" className="card gh-section">
          <div className="section-title gh-section-title" style={{ marginBottom: 6 }}>❓ {t('faqsTitle')}</div>
          <p className="gh-section-desc">{t('faqsDesc')}</p>
          {FAQ_KEYS.map((faq, i) => (
            <div key={i} className="gh-faq-item">
              <button type="button" className="gh-faq-q" onClick={() => setOpenFaq(openFaq === i ? null : i)}>
                <span className="gh-faq-icon">💜</span>
                <span style={{ flex: 1 }}>{t(faq.qKey)}</span>
                <ChevronRight size={15} className={`gh-faq-chevron ${openFaq === i ? 'open' : ''}`} />
              </button>
              {openFaq === i && <p className="gh-faq-a">{t(faq.aKey)}</p>}
            </div>
          ))}
        </div>

        <div id="gh-sec-resources" className="card gh-section">
          <div className="section-title gh-section-title" style={{ marginBottom: 6 }}><BookOpen size={18} /> {t('helpfulResources')}</div>
          <p className="gh-section-desc">{t('helpfulDesc')}</p>
          {HELPFUL_RESOURCE_KEYS.map(r => (
            <button key={r.labelKey} type="button" className="gh-resource-row" onClick={() => setSelectedResource(r)}>
              <span className="gh-resource-icon">{r.icon}</span>
              <div style={{ flex: 1 }}>
                <div className="gh-resource-label">{t(r.labelKey)}</div>
                <div className="gh-resource-meta">{t(r.metaKey)}</div>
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
                {t('sendAnother')}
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

      {/* Mental Health Counselor / Legal Consultant Interactive Prototype Modal */}
      {supportModalMode && (
        <div className="modal-overlay" onClick={() => setSupportModalMode(null)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>
                {supportModalMode === 'legal' ? t('ghLegalModalTitle') : t('ghCounselorModalTitle')}
              </h2>
              <button className="modal-close" onClick={() => setSupportModalMode(null)}><X size={18} /></button>
            </div>

            <div className="synthetic-banner">
              <Sparkles size={15} />
              <span>
                {supportModalMode === 'legal' ? t('ghLegalBanner') : t('ghCounselorBanner')}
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
              {chatLoading && <div className="gh-chat-bubble assistant">{t('thinkingGently')}</div>}
            </div>

            <div className="gh-chat-presets">
              {(supportModalMode === 'legal'
                ? [t('legalPreset1'), t('legalPreset2')]
                : [t('counselorPreset1'), t('counselorPreset2')]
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
                placeholder={supportModalMode === 'legal' ? t('legalInputPlaceholder') : t('counselorInputPlaceholder')}
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
              />
              <button type="submit" className="btn-primary" disabled={chatLoading || !chatInput.trim()}>
                {t('sendBtn')}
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
              <h2>{selectedResource.icon} {t(selectedResource.labelKey)}</h2>
              <button className="modal-close" onClick={() => setSelectedResource(null)}><X size={18} /></button>
            </div>
            <div style={{ marginBottom: 14 }}>
              <ReadAloudButton text={`${t(selectedResource.labelKey)}. ${t(selectedResource.bodyKey)}`} />
            </div>
            <p style={{ fontSize: 15, color: 'var(--gray-700)', lineHeight: 1.75 }}>{t(selectedResource.bodyKey)}</p>
          </div>
        </div>
      )}
    </PageLayout>
  );
}
