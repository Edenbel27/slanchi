import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle, X } from 'lucide-react';
import api from '../services/api';
import PageLayout from '../components/layout/PageLayout';
import ReadAloudButton from '../components/ui/ReadAloudButton';
import { useLang } from '../context/LanguageContext';
import publicAsset from '../utils/publicAsset';
import './ParentChild.css';

const GUIDE_CARDS = [
  { articleId: 'pc_001', descriptionKey: 'pcGuideBodyDesc', icon: '🫶', tone: 'body' },
  { articleId: 'pc_002', descriptionKey: 'pcGuideSecretsDesc', icon: '✨', tone: 'secrets' },
  { articleId: 'pc_003', descriptionKey: 'pcGuideTrustedDesc', icon: '👥', tone: 'trusted' },
  { articleId: 'pc_004', descriptionKey: 'pcGuideConversationDesc', icon: '💬', tone: 'talk' },
];
const FEATURE_ARTICLE_ID = 'pc_005';
const RESPONSE_STEP_KEYS = [
  'pcResponseListen',
  'pcResponseReassure',
  'pcResponseAvoid',
  'pcResponseSupport',
];
const PRACTICE_PHRASE_KEYS = ['pcPhraseStop', 'pcPhraseSecret', 'pcPhraseHelp'];

export default function ParentChild() {
  const { t, lang } = useLang();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [articlesError, setArticlesError] = useState(false);
  const [articleError, setArticleError] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [showQaModal, setShowQaModal] = useState(false);
  const [qaInput, setQaInput] = useState('');
  const [qaResponse, setQaResponse] = useState(null);
  const [qaLoading, setQaLoading] = useState(false);
  const [qaError, setQaError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setArticlesError(false);
    Promise.all([
      api.get('/parent-child/topics/pc_topic_child/articles'),
      api.get('/parent-child/topics/pc_topic_caregiver/articles'),
    ])
      .then(([childRes, caregiverRes]) => {
        if (!cancelled) {
          setArticles([
            ...(caregiverRes.data.data.articles || []),
            ...(childRes.data.data.articles || []),
          ]);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setArticles([]);
          setArticlesError(true);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [lang]);

  async function openArticle(articleId) {
    setArticleError(false);
    try {
      const res = await api.get(`/parent-child/articles/${articleId}`);
      setSelectedArticle(res.data.data);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setArticleError(true);
    }
  }

  async function handleQaSubmit(e) {
    e.preventDefault();
    if (!qaInput.trim()) return;
    setQaLoading(true);
    setQaError(false);
    try {
      const res = await api.post('/parent-child/questions', { question: qaInput });
      setQaResponse(res.data.data);
      setQaInput('');
    } catch {
      setQaError(true);
    } finally {
      setQaLoading(false);
    }
  }

  const guideCards = GUIDE_CARDS.map(guide => ({
    ...guide,
    article: articles.find(article => article.articleId === guide.articleId),
  }));
  const featureArticle = articles.find(article => article.articleId === FEATURE_ARTICLE_ID);
  const moreArticles = articles.filter(article =>
    article.articleId !== FEATURE_ARTICLE_ID &&
    !GUIDE_CARDS.some(guide => guide.articleId === article.articleId)
  );

  return (
    <PageLayout className="pc-page-layout">
      <div className="pc-page">
        {selectedArticle ? (
          <article className="card pc-article-detail">
            <div className="pc-article-toolbar">
              <button
                type="button"
                className="pc-back-link"
                onClick={() => setSelectedArticle(null)}
              >
                ← {t('back')}
              </button>
              <ReadAloudButton
                text={`${selectedArticle.title}. ${selectedArticle.body}. ${(selectedArticle.keyMessages || []).join('. ')}`}
              />
            </div>
            <h1 className="pc-article-title">{selectedArticle.title}</h1>
            {selectedArticle.ageGroup && <span className="pc-age-label">{selectedArticle.ageGroup}</span>}
            <p className="pc-article-body">{selectedArticle.body}</p>
            {selectedArticle.keyMessages?.length > 0 && (
              <div className="pc-key-messages">
                <h2>{t('keyMessages')}</h2>
                {selectedArticle.keyMessages.map((message, index) => (
                  <div key={index} className="pc-key-msg">
                    <CheckCircle size={16} aria-hidden="true" />
                    <span>{message}</span>
                  </div>
                ))}
              </div>
            )}
            <div className="disclaimer-box">{t('pcChildSafeDisclaimer')}</div>
          </article>
        ) : (
          <>
            <section className="pc-hero" aria-labelledby="pc-hero-title">
              <img
                src={publicAsset('/images/pc-mother-child.jpg')}
                alt={t('pcFamilyPhotoAlt')}
                className="pc-hero-photo"
              />
              <div className="pc-hero-content">
                <span className="pc-hero-eyebrow">{t('pcTagline')}</span>
                <h1 id="pc-hero-title">{t('pcGuideTitle')}</h1>
                <p>{t('pcDesc')}</p>
                <div className="pc-hero-actions">
                  <button
                    type="button"
                    className="pc-hero-cta"
                    onClick={() => document.getElementById('pc-learning-path')?.scrollIntoView({ behavior: 'smooth' })}
                  >
                    {t('pcExploreGuides')} <ArrowRight size={16} />
                  </button>
                  <ReadAloudButton text={`${t('pcGuideTitle')}. ${t('pcDesc')}`} />
                </div>
              </div>
              <div className="pc-hero-photo-note">
                <CheckCircle size={16} aria-hidden="true" />
                <span>{t('pcPhotoNote')}</span>
              </div>
            </section>

            {articleError && <p className="pc-inline-error" role="alert">{t('pcArticleError')}</p>}

            <div className="pc-content">
              <section id="pc-learning-path" className="pc-learning-section" aria-labelledby="pc-learning-title">
                <div className="pc-learning-heading">
                  <span className="pc-section-kicker">{t('pcTagline')}</span>
                  <h2 id="pc-learning-title">{t('pcLearningTitle')}</h2>
                  <p>{t('pcLearningIntro')}</p>
                </div>
                <div className="pc-path-layout">
                  <div className="pc-topic-grid">
                    {loading && <div className="pc-guides-state" role="status">{t('loading')}</div>}
                    {!loading && articlesError && (
                      <p className="pc-guides-state pc-inline-error" role="alert">{t('pcGuidesError')}</p>
                    )}
                    {!loading && !articlesError && guideCards.map(guide => guide.article && (
                      <button
                        key={guide.articleId}
                        type="button"
                        className="pc-topic-card"
                        onClick={() => openArticle(guide.articleId)}
                      >
                        <span className={`pc-topic-art pc-topic-art-${guide.tone}`} aria-hidden="true">
                          {guide.icon}
                        </span>
                        <span className="pc-age-label">{guide.article.ageGroup}</span>
                        <span className="pc-topic-title">{guide.article.title}</span>
                        <span className="pc-topic-description">{t(guide.descriptionKey)}</span>
                        <ArrowRight className="pc-topic-arrow" size={17} aria-hidden="true" />
                      </button>
                    ))}
                  </div>

                  <aside className="pc-caregiver-card">
                    <div className="pc-caregiver-art" aria-hidden="true"><CheckCircle size={30} /></div>
                    <div className="pc-caregiver-content">
                      <span className="pc-caregiver-kicker">{t('featuredGuidedLesson')}</span>
                      <h2>{featureArticle?.title || t('pcFeaturedQuote')}</h2>
                      <p>{t('pcGuideDisclosureDesc')}</p>
                      <h3 className="pc-response-title">{t('pcResponseStepsTitle')}</h3>
                      <ol className="pc-response-steps">
                        {RESPONSE_STEP_KEYS.map((key, index) => (
                          <li key={key}>
                            <span>{index + 1}</span>
                            <p>{t(key)}</p>
                          </li>
                        ))}
                      </ol>
                      <div className="pc-caregiver-actions">
                        <button type="button" className="btn-primary" onClick={() => openArticle(FEATURE_ARTICLE_ID)}>
                          {t('openLesson')} <ArrowRight size={15} />
                        </button>
                        <ReadAloudButton
                          compact
                          text={`${featureArticle?.title || t('pcFeaturedQuote')}. ${t('pcGuideDisclosureDesc')} ${RESPONSE_STEP_KEYS.map(key => t(key)).join(' ')}`}
                        />
                      </div>
                      <div className="pc-caregiver-links">
                        <button type="button" onClick={() => setShowQaModal(true)}>{t('askQuestion')}</button>
                        <Link to="/get-help">{t('getHelp')} <ArrowRight size={14} /></Link>
                      </div>
                    </div>
                  </aside>
                </div>
              </section>

              <section className="pc-practice-section" aria-labelledby="pc-practice-title">
                <div className="pc-practice-copy">
                  <span className="pc-section-kicker">{t('pcTagline')}</span>
                  <h2 id="pc-practice-title">{t('pcPracticeTitle')}</h2>
                  <p>{t('pcPracticeDesc')}</p>
                  <ul className="pc-practice-phrases">
                    {PRACTICE_PHRASE_KEYS.map(key => (
                      <li key={key}><CheckCircle size={16} aria-hidden="true" /> <span>{t(key)}</span></li>
                    ))}
                  </ul>
                </div>
                <figure className="pc-practice-photo">
                  <img src={publicAsset('/images/pc-family-park.jpg')} alt="" />
                  <figcaption>{t('pcPracticeNote')}</figcaption>
                </figure>
              </section>

              {moreArticles.length > 0 && (
                <details className="pc-more-guides">
                  <summary>{t('pcMoreGuides')}</summary>
                  <div className="pc-more-guide-list">
                    {moreArticles.map(article => (
                      <button key={article.articleId} type="button" onClick={() => openArticle(article.articleId)}>
                        <span>{article.title}</span>
                        <ArrowRight size={15} aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                </details>
              )}

              <p className="pc-safety-note">
                <CheckCircle size={17} aria-hidden="true" />
                {t('pcChildSafeDisclaimer')}
              </p>
            </div>
          </>
        )}

        {showQaModal && (
          <div className="modal-overlay" onClick={() => setShowQaModal(false)}>
            <div className="modal-box" role="dialog" aria-modal="true" aria-labelledby="pc-qa-title" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h2 id="pc-qa-title">{t('qaForParents')}</h2>
                <button type="button" className="modal-close" aria-label={t('close')} onClick={() => setShowQaModal(false)}>
                  <X size={18} />
                </button>
              </div>
              <form onSubmit={handleQaSubmit}>
                <div className="form-group">
                  <label className="form-label" htmlFor="pc-question">{t('yourQuestion')}</label>
                  <textarea
                    id="pc-question"
                    rows={3}
                    placeholder={t('qaPlaceholder')}
                    value={qaInput}
                    onChange={e => setQaInput(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="btn-primary" style={{ width: '100%' }} disabled={qaLoading}>
                  {qaLoading ? '…' : t('getGuidance')}
                </button>
              </form>
              {qaError && <p className="pc-inline-error" role="alert">{t('pcQuestionError')}</p>}
              {qaResponse && (
                <div className="disclaimer-box pc-qa-response">
                  <strong>{t('guidanceLabel')}</strong>
                  <p>{qaResponse.answer}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </PageLayout>
  );
}
