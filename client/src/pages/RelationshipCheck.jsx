import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Lock, ShieldCheck } from 'lucide-react';
import api from '../services/api';
import Sidebar from '../components/layout/Sidebar';
import PageLayout from '../components/layout/PageLayout';
import ReadAloudButton from '../components/ui/ReadAloudButton';
import DailyTipCard from '../components/ui/DailyTipCard';
import { useLang } from '../context/LanguageContext';
import './RelationshipCheck.css';

export default function RelationshipCheck() {
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [step, setStep] = useState(0);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeNav, setActiveNav] = useState('reflection');
  const [relationshipPosts, setRelationshipPosts] = useState([]);
  const [postsLoading, setPostsLoading] = useState(true);
  const [postsError, setPostsError] = useState(false);
  const [articleAnswers, setArticleAnswers] = useState({});
  const { t, lang } = useLang();

  const SIDEBAR_LINKS = [
    { key: 'reflection', label: t('rcIntroTitle'), icon: '🪞' },
    { key: 'healthy', label: t('healthyRelTitle'), icon: '💜' },
    { key: 'support', label: t('whatToDoTitle'), icon: '🛟' },
  ];

  useEffect(() => {
    api.get('/relationship-check/questions')
      .then(res => setQuestions(res.data.data.questions || []))
      .catch(() => {});
  }, [lang]);

  useEffect(() => {
    setPostsLoading(true);
    api.get('/learn/blog-posts')
      .then(res => {
        const posts = res.data.data.posts || [];
        setRelationshipPosts(posts.filter(post => post.reflectionQuiz));
        setPostsError(false);
      })
      .catch(() => setPostsError(true))
      .finally(() => setPostsLoading(false));
  }, [lang]);

  function handleOption(questionId, optionId) {
    setAnswers(a => ({ ...a, [questionId]: optionId }));
  }

  async function handleSubmit() {
    setLoading(true);
    const payload = Object.entries(answers).map(([questionId, selectedOptionId]) => ({ questionId, selectedOptionId }));
    try {
      const res = await api.post('/relationship-check/submit', { answers: payload });
      setResults(res.data.data);
      setStep(questions.length + 1);
    } catch {}
    finally { setLoading(false); }
  }

  function handleSidebarSelect(key) {
    setActiveNav(key);
    const el = document.getElementById(`rc-sec-${key}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  const currentQ = questions[step - 1];
  const progress = questions.length ? Math.round((Math.min(step, questions.length) / questions.length) * 100) : 0;

  return (
    <PageLayout
      sidebar={
        <Sidebar
          title={t('rcTitle')}
          subtitle={t('privateNote')}
          links={SIDEBAR_LINKS}
          activeKey={activeNav}
          onSelect={handleSidebarSelect}
          bottomNote={t('rcTagline')}
        />
      }
    >
      {/* Hero matching photo_6 */}
      <div className="hero-banner">
        <div className="hero-content">
          <h1 className="hero-title">{t('rcTitle')}</h1>
          <p className="hero-subtitle">{t('rcTagline')}</p>
          <p className="hero-desc">{t('rcDesc')}</p>
          <div className="hero-actions">
            <button
              type="button"
              className="btn-primary"
              onClick={() => { if (step === 0 && questions.length) setStep(1); }}
            >
              {t('startReflection')} <ArrowRight size={16} />
            </button>
            <ReadAloudButton text={`${t('rcTitle')}. ${t('rcDesc')}`} />
          </div>
        </div>
        <span className="hero-handwritten-tag">{t('rcTagline')}</span>
        <img
          src="/images/rc-hero.jpg"
          alt="Couple embracing in warm sunset light"
          className="hero-banner-photo"
        />
      </div>

      <DailyTipCard />

      {/* Interactive Self-Reflection Quiz */}
      <div id="rc-sec-reflection">
        {step === 0 && (
          <div className="card rc-intro">
            <div className="rc-intro-top">
              <div className="rc-intro-badge"><Lock size={14} /> {t('privateNote')}</div>
              <ReadAloudButton compact text={`${t('rcIntroTitle')}. ${t('rcIntroDesc')}. ${t('rcDisclaimer')}`} />
            </div>
            <div className="rc-intro-icon">🪞</div>
            <h2>{t('rcIntroTitle')}</h2>
            <div className="rc-progress-label">0 / {questions.length || 5}</div>
            <p>{t('rcIntroDesc')}</p>
            <div className="disclaimer-box">{t('rcDisclaimer')}</div>
            <button className="btn-primary rc-start-btn" onClick={() => setStep(1)} disabled={!questions.length}>
              {t('startReflection')} <ArrowRight size={16} />
            </button>
          </div>
        )}

        {step > 0 && step <= questions.length && currentQ && (
          <div className="card rc-question-card">
            <div className="rc-progress-top">
              <span className="rc-step-label">{t('questionOf', { n: step, total: questions.length })}</span>
              <span className="rc-step-pill">{step} / {questions.length}</span>
            </div>
            <div className="rc-progress-bar-wrap">
              <div className="rc-progress-bar" style={{ width: `${progress}%` }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, marginBottom: 16 }}>
              <p className="rc-question-text" style={{ marginBottom: 0 }}>{currentQ.text}</p>
              <ReadAloudButton
                compact
                text={`${currentQ.text}. ${currentQ.options.map(o => o.text).join('. ')}`}
              />
            </div>
            <div className="rc-options">
              {currentQ.options.map(opt => (
                <button
                  key={opt.optionId}
                  type="button"
                  className={`rc-option ${answers[currentQ.questionId] === opt.optionId ? 'selected' : ''}`}
                  onClick={() => handleOption(currentQ.questionId, opt.optionId)}
                >
                  {opt.text}
                </button>
              ))}
            </div>
            <div className="rc-nav">
              {step > 1 && <button type="button" className="btn-secondary" onClick={() => setStep(s => s - 1)}>{t('back')}</button>}
              {step < questions.length && (
                <button
                  type="button"
                  className="btn-primary"
                  disabled={!answers[currentQ.questionId]}
                  onClick={() => setStep(s => s + 1)}
                >
                  {t('next')} <ArrowRight size={16} />
                </button>
              )}
              {step === questions.length && (
                <button
                  type="button"
                  className="btn-primary"
                  disabled={!answers[currentQ.questionId] || loading}
                  onClick={handleSubmit}
                >
                  {loading ? t('submitting') : t('seeResults')} <ArrowRight size={16} />
                </button>
              )}
            </div>
          </div>
        )}

        {results && (
          <div className="rc-results">
            <div className="card rc-results-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
                <h2 style={{ marginBottom: 0 }}>{t('yourResults')}</h2>
                <ReadAloudButton
                  text={`${t('yourResults')}. ${results.disclaimer}. ${results.warningSigns.map(w => w.description).join(' ')} ${results.supportSteps.join(' ')}`}
                />
              </div>
              <div className="disclaimer-box">{results.disclaimer}</div>

              {results.warningSigns.length > 0 ? (
                <div className="rc-warning-signs">
                  <h3>{t('thingsToBeAware')}</h3>
                  {results.warningSigns.map((ws, i) => (
                    <div key={i} className="warning-sign-item">
                      <span className="badge badge-yellow" style={{ marginBottom: 6 }}>{ws.category}</span>
                      <p>{ws.description}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rc-positive-note card">
                  <ShieldCheck size={24} color="#065F46" />
                  <p>{t('rcPositiveNote')}</p>
                </div>
              )}

              <div className="rc-support-steps">
                <h3>{t('supportSteps')}</h3>
                {results.supportSteps.map((s, i) => (
                  <div key={i} className="support-step">
                    <span className="support-step-num">{i + 1}</span>
                    <p>{s}</p>
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => { setStep(0); setAnswers({}); setResults(null); }}
                >
                  {t('startAgain')}
                </button>
                <Link to="/get-help" className="btn-primary">{t('findSupportBtn')} <ArrowRight size={15} /></Link>
              </div>
            </div>
          </div>
        )}
      </div>

      <section className="rc-articles-section" aria-labelledby="rc-articles-title">
        <div className="section-header">
          <div className="section-title" id="rc-articles-title">{t('rcArticlesTitle')}</div>
        </div>
        <p className="rc-articles-desc">{t('rcArticlesDesc')}</p>

        {postsLoading && <div className="spinner" />}
        {postsError && <p className="rc-articles-error" role="alert">{t('rcArticlesError')}</p>}
        {!postsLoading && !postsError && relationshipPosts.map(post => {
          const selectedOption = post.reflectionQuiz.options.find(
            option => option.optionId === articleAnswers[post.postId]
          );
          return (
            <article key={post.postId} className="card rc-article-card">
              <div className="rc-article-heading">
                <div>
                  <h2>{post.title}</h2>
                  <div className="rc-article-meta">
                    <span>{post.author}</span>
                    <span className="badge badge-sample">{t('sampleLabel')}</span>
                    <span>{post.readTime}</span>
                  </div>
                </div>
                <ReadAloudButton
                  compact
                  text={`${post.title}. ${post.author}. ${post.body}. ${post.reflectionQuiz.question}. ${post.reflectionQuiz.options.map(option => option.text).join('. ')}`}
                />
              </div>
              <p className="rc-article-body">{post.body}</p>

              <div className="rc-article-quiz">
                <div className="rc-article-quiz-heading">
                  <div>
                    <h3>{t('rcQuizTitle')}</h3>
                    <p>{t('rcSelectReflection')}</p>
                  </div>
                  <ReadAloudButton
                    compact
                    text={`${post.reflectionQuiz.question}. ${post.reflectionQuiz.options.map(option => option.text).join('. ')}`}
                  />
                </div>
                <p className="rc-article-question">{post.reflectionQuiz.question}</p>
                <div className="rc-options">
                  {post.reflectionQuiz.options.map(option => (
                    <button
                      key={option.optionId}
                      type="button"
                      aria-pressed={articleAnswers[post.postId] === option.optionId}
                      className={`rc-option ${articleAnswers[post.postId] === option.optionId ? 'selected' : ''}`}
                      onClick={() => setArticleAnswers(answers => ({
                        ...answers,
                        [post.postId]: option.optionId,
                      }))}
                    >
                      {option.text}
                    </button>
                  ))}
                </div>
                {selectedOption && (
                  <div className="rc-article-reflection" aria-live="polite">
                    <p>{selectedOption.reflection}</p>
                    <ReadAloudButton compact text={selectedOption.reflection} />
                  </div>
                )}
                <p className="rc-article-disclaimer">{t('rcQuizDisclaimer')}</p>
              </div>
            </article>
          );
        })}
      </section>

      {/* Healthy Relationships & What to Do cards matching photo_6 */}
      <div className="rc-bottom-grid">
        <div id="rc-sec-healthy" className="card rc-info-card">
          <div className="rc-info-header">
            <span style={{ fontSize: 20 }}>📖</span>
            <h3>{t('healthyRelTitle')}</h3>
          </div>
          <p>{t('healthyRelDesc')}</p>
          <img
            src="/images/rc-healthy-couple.jpg"
            alt="Healthy supportive couple illustration"
            className="rc-info-img"
          />
          <Link to="/learn/topics/topic_002" className="btn-secondary" style={{ width: '100%' }}>
            {t('learnMore')} <ArrowRight size={15} />
          </Link>
        </div>

        <div id="rc-sec-support" className="card rc-info-card rc-whattodo-card">
          <div className="rc-info-header">
            <span style={{ fontSize: 20 }}>📣</span>
            <h3>{t('whatToDoTitle')}</h3>
          </div>
          <p>{t('whatToDoDesc')}</p>
          <div className="rc-megaphone-stage">
            <span>📢</span>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 'auto' }}>
            <Link to="/get-help" className="btn-primary" style={{ flex: 1 }}>
              {t('findSupportBtn')} <ArrowRight size={15} />
            </Link>
            <Link to="/safety-toolkit" className="btn-secondary" style={{ flex: 1 }}>
              {t('safetyToolkit')}
            </Link>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
