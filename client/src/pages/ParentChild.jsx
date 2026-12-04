import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight, X, CheckCircle } from 'lucide-react';
import api from '../services/api';
import Sidebar from '../components/layout/Sidebar';
import PageLayout from '../components/layout/PageLayout';
import ReadAloudButton from '../components/ui/ReadAloudButton';
import { useLang } from '../context/LanguageContext';
import './ParentChild.css';

const GROWTH_STAGES = [
  { labelKey: 'earlyChildhood', sub: '(3–8 years)', emoji: '👧', tip: 'Teach body part names clearly and practise "Your body belongs to you."' },
  { labelKey: 'preteen', sub: '(9–12 years)', emoji: '👩‍🦱', tip: 'Discuss safe vs unsafe secrets, peer pressure, and trusted adults.' },
  { labelKey: 'teenage', sub: '(13–18 years)', emoji: '👩', tip: 'Talk openly about healthy relationships, consent, and digital boundaries.' },
  { labelKey: 'youngAdult', sub: '(18+)', emoji: '🧑', tip: 'Support independence, mutual respect, and help-seeking confidence.' },
];

export default function ParentChild() {
  const { t, lang } = useLang();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeAudience, setActiveAudience] = useState('all');
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [selectedStage, setSelectedStage] = useState(null);
  const [showQaModal, setShowQaModal] = useState(false);
  const [qaInput, setQaInput] = useState('');
  const [qaResponse, setQaResponse] = useState(null);
  const [qaLoading, setQaLoading] = useState(false);

  const SIDEBAR_LINKS = [
    { key: 'tips', label: t('parentingTips'), icon: '💬' },
    { key: 'stages', label: t('growthStages'), icon: '🌱' },
    { key: 'boundaries', label: t('settingBoundaries'), icon: '🛡️' },
    { key: 'lessons', label: t('allArticles'), icon: '💜' },
    { key: 'activities', label: t('familyActivities'), icon: '📅' },
  ];

  const AUDIENCE_TABS = [
    { labelKey: 'allTopics', value: 'all', icon: '✨' },
    { labelKey: 'forParents', value: 'caregiver', icon: '👨‍👩‍👧' },
    { labelKey: 'forDaughters', value: 'child', icon: '👧' },
    { labelKey: 'forBoys', value: 'boys', icon: '👦' },
    { labelKey: 'familyGuide', value: 'family', icon: '📖' },
  ];

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.get('/parent-child/topics/pc_topic_child/articles'),
      api.get('/parent-child/topics/pc_topic_caregiver/articles'),
    ])
      .then(([childRes, careRes]) => {
        setArticles([...(careRes.data.data.articles || []), ...(childRes.data.data.articles || [])]);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [lang]);

  async function openArticle(articleId) {
    try {
      const res = await api.get(`/parent-child/articles/${articleId}`);
      setSelectedArticle(res.data.data);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {}
  }

  async function handleQaSubmit(e) {
    e.preventDefault();
    if (!qaInput.trim()) return;
    setQaLoading(true);
    try {
      const res = await api.post('/parent-child/questions', { question: qaInput });
      setQaResponse(res.data.data);
      setQaInput('');
    } catch {}
    finally { setQaLoading(false); }
  }

  const filteredArticles = articles.filter(a => {
    if (activeAudience === 'all' || activeAudience === 'family') return true;
    if (activeAudience === 'boys') return a.audience === 'child';
    return a.audience === activeAudience;
  });

  function handleSidebarSelect(key) {
    setSelectedArticle(null);
    setTimeout(() => {
      document.getElementById(`pc-sec-${key}`)?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  }

  return (
    <PageLayout
      sidebar={
        <Sidebar
          title={t('pcTitle')}
          subtitle="Grow. Communicate. Support."
          links={SIDEBAR_LINKS}
          onSelect={handleSidebarSelect}
          bottomNote="A supportive parent makes a stronger, happier child. 💜"
        />
      }
    >
      {/* Hero matching photo_9 */}
      <div className="hero-banner pc-hero">
        <div className="hero-content">
          <h1 className="hero-title">{t('pcTitle')}</h1>
          <p className="hero-subtitle">{t('pcTagline')}</p>
          <p className="hero-desc">{t('pcDesc')}</p>
          <div className="hero-actions">
            <button type="button" className="btn-primary" onClick={() => openArticle('pc_006')}>
              Mother & Daughter Lesson <ArrowRight size={16} />
            </button>
            <ReadAloudButton text={`${t('pcTitle')}. ${t('pcDesc')}`} />
          </div>
        </div>
        <span className="hero-handwritten-tag">Talk. Support. Grow together ♥</span>
        <img
          src="/images/pc-hero.jpg"
          alt="Smiling mother hugging children"
          className="hero-banner-photo"
        />
      </div>

      {/* Audience tabs */}
      <div className="pc-tabs">
        {AUDIENCE_TABS.map(tab => (
          <button
            key={tab.labelKey}
            type="button"
            className={`pc-tab ${activeAudience === tab.value ? 'active' : ''}`}
            onClick={() => { setActiveAudience(tab.value); setSelectedArticle(null); }}
          >
            <span>{tab.icon}</span>
            <span>{t(tab.labelKey)}</span>
          </button>
        ))}
      </div>

      {/* Article Detail View */}
      {selectedArticle ? (
        <div className="card pc-article-detail">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
            <button type="button" className="back-link" style={{ marginBottom: 0 }} onClick={() => setSelectedArticle(null)}>
              ← {t('back')}
            </button>
            <ReadAloudButton
              text={`${selectedArticle.title}. ${selectedArticle.body}. ${(selectedArticle.keyMessages || []).join('. ')}`}
            />
          </div>

          <h2 className="pc-article-title">{selectedArticle.title}</h2>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
            <span className={`badge ${selectedArticle.audience === 'child' ? 'badge-pink' : 'badge-purple'}`}>
              {selectedArticle.audience === 'child' ? t('forDaughters') : t('forParents')}
            </span>
            {selectedArticle.ageGroup && <span className="badge badge-green">{selectedArticle.ageGroup}</span>}
          </div>

          <p className="pc-article-body">{selectedArticle.body}</p>

          {selectedArticle.keyMessages?.length > 0 && (
            <div className="pc-key-messages">
              <h3>{t('keyMessages')}</h3>
              {selectedArticle.keyMessages.map((msg, i) => (
                <div key={i} className="pc-key-msg">
                  <CheckCircle size={16} color="var(--purple-600)" style={{ flexShrink: 0 }} />
                  <span>{msg}</span>
                </div>
              ))}
            </div>
          )}

          <div className="disclaimer-box">
            Non-graphic, child-safe guidance. Children are never to blame for abuse (SRS NFR-4.1).
          </div>
        </div>
      ) : (
        <>
          {/* Highlighted Mother & Daughter Conversation Banner (Pitch Script 2:51) */}
          <div className="card pc-featured-story">
            <img src="/images/pc-mother-child.jpg" alt="Mother smiling with child" className="pc-featured-img" />
            <div className="pc-featured-copy">
              <span className="badge badge-pink" style={{ marginBottom: 6 }}>Featured Guided Lesson</span>
              <h3>"What you saw is not normal. Your body is yours, and you can always tell me."</h3>
              <p>Read or listen together with your daughter to open a safe, loving conversation without blame.</p>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 10 }}>
                <button type="button" className="btn-primary" onClick={() => openArticle('pc_006')}>
                  Open Lesson <ArrowRight size={15} />
                </button>
                <ReadAloudButton compact text="What you saw is not normal. Your body is yours, and you can always tell me." />
              </div>
            </div>
          </div>

          {/* Parenting Tips + Growth Stages (matching photo_9) */}
          <div className="pc-two-col">
            <div id="pc-sec-tips" className="card pc-section-card">
              <div className="section-header">
                <div className="section-title">📚 {t('parentingTips')}</div>
                <button type="button" className="btn-ghost" onClick={() => openArticle('pc_004')}>
                  {t('viewAll')} <ArrowRight size={13} />
                </button>
              </div>
              <p className="pc-section-desc">Simple and practical tips to help you raise confident, safe, and heard children.</p>
              <div className="pc-article-thumb" onClick={() => openArticle('pc_004')}>
                <img src="/images/pc-mother-son.jpg" alt="Mother talking with child" />
                <div className="pc-article-thumb-info">
                  <strong>How to Talk to Your Child About Feelings</strong>
                  <p>Open conversations build trust and confidence.</p>
                  <div className="pc-article-meta">⏱ 5 min read · Communication</div>
                </div>
                <button type="button" className="pc-article-arrow" aria-label="Open article">
                  <ArrowRight size={15} />
                </button>
              </div>
            </div>

            <div id="pc-sec-stages" className="card pc-section-card">
              <div className="section-header">
                <div className="section-title">🌱 {t('growthStages')}</div>
              </div>
              <p className="pc-section-desc">Tap any stage to see age-appropriate boundary tips.</p>
              <div className="pc-stages-grid">
                {GROWTH_STAGES.map(s => (
                  <button
                    key={s.labelKey}
                    type="button"
                    className={`pc-stage-card ${selectedStage?.labelKey === s.labelKey ? 'active' : ''}`}
                    onClick={() => setSelectedStage(s)}
                  >
                    <div className="pc-stage-emoji">{s.emoji}</div>
                    <div className="pc-stage-label">{t(s.labelKey)}</div>
                    <div className="pc-stage-sub">{s.sub}</div>
                  </button>
                ))}
              </div>
              {selectedStage && (
                <div className="disclaimer-box" style={{ marginTop: 10 }}>
                  <strong>{t(selectedStage.labelKey)} {selectedStage.sub}:</strong> {selectedStage.tip}
                </div>
              )}
            </div>
          </div>

          {/* Family Guide + Setting Boundaries (matching photo_9) */}
          <div className="pc-two-col">
            <div className="card pc-section-card">
              <div className="section-header">
                <div className="section-title">📖 {t('familyGuide')}</div>
                <button type="button" className="btn-ghost" onClick={() => openArticle('pc_005')}>
                  {t('viewAll')} <ArrowRight size={13} />
                </button>
              </div>
              <p className="pc-section-desc">Guides for every family, every stage.</p>
              <div className="pc-family-guide">
                <img src="/images/pc-father-kids.jpg" alt="Smiling father with children" />
                <div className="pc-checklist">
                  {['Healthy Communication', 'Listening Without Blame', 'Family Safety'].map(item => (
                    <div key={item} className="pc-check-item">✅ {item}</div>
                  ))}
                </div>
              </div>
            </div>

            <div id="pc-sec-boundaries" className="card pc-section-card">
              <div className="section-header">
                <div className="section-title">🛡️ {t('settingBoundaries')}</div>
                <button type="button" className="btn-ghost" onClick={() => openArticle('pc_001')}>
                  {t('viewAll')} <ArrowRight size={13} />
                </button>
              </div>
              <p className="pc-section-desc">Teach respect, body autonomy, and safe vs unsafe secrets.</p>
              <div className="pc-boundary-list">
                {[
                  { label: t('physicalBoundaries'), id: 'pc_001' },
                  { label: t('digitalBoundaries'), id: 'pc_002' },
                  { label: t('emotionalBoundaries'), id: 'pc_003' },
                ].map(b => (
                  <button key={b.id} type="button" className="pc-boundary-item" onClick={() => openArticle(b.id)}>
                    <span>✅ {b.label}</span>
                    <ChevronRight size={15} color="var(--purple-600)" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Filtered Articles List */}
          <div id="pc-sec-lessons" style={{ marginBottom: 20 }}>
            <div className="section-header">
              <div className="section-title">📖 {t('allArticles')}</div>
            </div>
            {loading ? <div className="spinner" /> : (
              <div className="pc-articles-list">
                {filteredArticles.map(article => (
                  <button key={article.articleId} type="button" className="card pc-article-row" onClick={() => openArticle(article.articleId)}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                      <span className={`badge ${article.audience === 'child' ? 'badge-pink' : 'badge-purple'}`}>
                        {article.audience === 'child' ? t('forDaughters') : t('forParents')}
                      </span>
                      <span className="pc-article-row-title">{article.title}</span>
                    </div>
                    <ChevronRight size={16} color="var(--purple-600)" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Family Activities + Q&A + Need Support (matching photo_9) */}
          <div id="pc-sec-activities" className="pc-three-col">
            <div className="card pc-section-card">
              <div className="section-title" style={{ fontSize: 16, marginBottom: 6 }}>📅 {t('familyActivities')}</div>
              <p className="pc-section-desc">Warm, everyday moments that help children feel safe opening up.</p>
              <img
                src="/images/pc-family-park.jpg"
                alt="Family walking in park"
                style={{ borderRadius: 'var(--radius-sm)', width: '100%', height: 110, objectFit: 'cover', marginTop: 'auto' }}
              />
            </div>

            <div className="card pc-section-card">
              <div className="section-title" style={{ fontSize: 16, marginBottom: 6 }}>❓ {t('qaForParents')}</div>
              <p className="pc-section-desc">Ask a parenting or child-safety question and see supportive guidance.</p>
              <button
                type="button"
                className="btn-primary"
                style={{ marginTop: 'auto', width: '100%' }}
                onClick={() => setShowQaModal(true)}
              >
                {t('askQuestion')} <ArrowRight size={14} />
              </button>
            </div>

            <div className="card pc-section-card" style={{ background: 'linear-gradient(135deg, var(--purple-50), var(--pink-100))', textAlign: 'center' }}>
              <div style={{ fontSize: 32, marginBottom: 6 }}>🎧</div>
              <strong style={{ fontSize: 16, color: 'var(--purple-900)' }}>{t('needSupport')}</strong>
              <p className="pc-section-desc">Our team & sample directory are here for you.</p>
              <Link to="/get-help" className="btn-primary" style={{ marginTop: 'auto', width: '100%' }}>
                {t('getHelp')} <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </>
      )}

      {/* Q&A Modal */}
      {showQaModal && (
        <div className="modal-overlay" onClick={() => setShowQaModal(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{t('qaForParents')}</h2>
              <button className="modal-close" onClick={() => setShowQaModal(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleQaSubmit}>
              <div className="form-group">
                <label className="form-label">Your question</label>
                <textarea
                  rows={3}
                  placeholder="How do I start a calm conversation about body boundaries?"
                  value={qaInput}
                  onChange={e => setQaInput(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn-primary" style={{ width: '100%' }} disabled={qaLoading}>
                {qaLoading ? '…' : 'Get Guidance'}
              </button>
            </form>
            {qaResponse && (
              <div className="disclaimer-box" style={{ marginTop: 16 }}>
                <strong>Guidance:</strong>
                <p style={{ marginTop: 6 }}>{qaResponse.answer}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </PageLayout>
  );
}
