import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Heart, Lock, ShieldCheck, Sparkles } from 'lucide-react';
import api from '../services/api';
import PageLayout from '../components/layout/PageLayout';
import ReadAloudButton from '../components/ui/ReadAloudButton';
import { useLang } from '../context/LanguageContext';
import publicAsset from '../utils/publicAsset';
import './RelationshipCheck.css';

export default function RelationshipCheck() {
  const [questions, setQuestions] = useState([]);
  const [questionsLoading, setQuestionsLoading] = useState(true);
  const [questionsError, setQuestionsError] = useState(false);
  const [answers, setAnswers] = useState({});
  const [step, setStep] = useState(0);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState(false);
  const { t, lang } = useLang();

  const loadQuestions = useCallback(async () => {
    setQuestionsLoading(true);
    setQuestionsError(false);
    try {
      const res = await api.get('/relationship-check/questions');
      const loadedQuestions = res.data?.data?.questions;
      if (!Array.isArray(loadedQuestions) || loadedQuestions.length === 0) {
        throw new Error('Relationship reflection questions were not returned.');
      }
      setQuestions(loadedQuestions);
    } catch {
      setQuestionsError(true);
    } finally {
      setQuestionsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadQuestions();
  }, [loadQuestions, lang]);

  function handleOption(questionId, optionId) {
    setAnswers(a => ({ ...a, [questionId]: optionId }));
  }

  async function handleSubmit() {
    setLoading(true);
    setSubmitError(false);
    const payload = Object.entries(answers).map(([questionId, selectedOptionId]) => ({ questionId, selectedOptionId }));
    try {
      const res = await api.post('/relationship-check/submit', { answers: payload });
      setResults(res.data.data);
      setStep(questions.length + 1);
    } catch {
      setSubmitError(true);
    }
    finally { setLoading(false); }
  }

  const currentQ = questions[step - 1];
  const progress = questions.length ? Math.round((Math.min(step, questions.length) / questions.length) * 100) : 0;

  return (
    <PageLayout className="relationship-page-layout">
      <div className="rc-page">
        <section className="rc-hero" aria-labelledby="rc-hero-title">
          <img
            src={publicAsset('/images/rc-hero.jpg')}
            alt="A couple sharing a quiet, supportive moment at sunset"
            className="rc-hero-photo"
          />
          <div className="rc-hero-content">
            <div className="rc-hero-eyebrow"><Lock size={15} /> {t('rcPrivacyTitle')}</div>
            <h1 className="rc-hero-title" id="rc-hero-title">{t('rcHeroTitle')}</h1>
            <p className="rc-hero-tagline">{t('rcTagline')}</p>
            <p className="rc-hero-desc">{t('rcDesc')}</p>
            <div className="hero-actions">
              <button
                type="button"
                className="rc-hero-cta"
                onClick={() => {
                  if (questionsError) loadQuestions();
                  else if (step === 0 && questions.length) setStep(1);
                  document.getElementById('rc-sec-reflection')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                disabled={questionsLoading || (!questions.length && !questionsError)}
              >
                {questionsLoading ? t('loading') : questionsError ? t('rcRetry') : t('startReflection')} <ArrowRight size={16} />
              </button>
              <ReadAloudButton text={`${t('rcHeroTitle')}. ${t('rcTagline')}. ${t('rcDesc')}`} />
            </div>
          </div>
        </section>

        <div className="rc-content">
          <section className="rc-highlights" aria-label={t('rcTitle')}>
            <article className="rc-highlight-card">
              <div className="rc-highlight-art rc-highlight-art-one"><Heart size={25} /></div>
              <div>
                <h2>{t('healthyRelTitle')}</h2>
                <p>{t('healthyRelDesc')}</p>
              </div>
            </article>
            <article className="rc-highlight-card">
              <div className="rc-highlight-art rc-highlight-art-two"><Sparkles size={25} /></div>
              <div>
                <h2>{t('rcQuizTitle')}</h2>
                <p>{t('rcIntroDesc')}</p>
              </div>
            </article>
            <article className="rc-highlight-card">
              <div className="rc-highlight-art rc-highlight-art-three"><ShieldCheck size={25} /></div>
              <div>
                <h2>{t('whatToDoTitle')}</h2>
                <p>{t('whatToDoDesc')}</p>
              </div>
            </article>
          </section>

          <section id="rc-sec-reflection" className="rc-reflection-section" aria-label={t('rcIntroTitle')}>
            <div className="rc-reflection-intro">
              <span className="rc-section-kicker">{t('rcTitle')}</span>
              <h2>{t('rcIntroTitle')}</h2>
              <p>{t('rcIntroDesc')}</p>
              <div className="rc-reflection-private"><Lock size={15} /> {t('privateNote')}</div>
              <div className="rc-reflection-disclaimer">{t('rcDisclaimer')}</div>
            </div>

            <div className="rc-reflection-flow">
              {step === 0 && (
                <div className="card rc-start-panel">
                  <div className="rc-start-panel-header">
                    <div className="rc-intro-icon" aria-hidden="true">✦</div>
                    <div>
                      <h3>{t('rcQuizTitle')}</h3>
                      <p>{t('rcStartPrompt')}</p>
                    </div>
                  </div>
                  <div className="rc-start-panel-actions">
                    <ReadAloudButton
                      compact
                      text={`${t('rcIntroTitle')}. ${t('rcIntroDesc')}. ${t('rcDisclaimer')}`}
                    />
                    <button
                      className="btn-primary rc-start-btn"
                      onClick={() => {
                        if (questionsError) loadQuestions();
                        else setStep(1);
                      }}
                      disabled={questionsLoading || (!questions.length && !questionsError)}
                    >
                      {questionsLoading ? t('loading') : questionsError ? t('rcRetry') : t('startReflection')} <ArrowRight size={16} />
                    </button>
                  </div>
                  {questionsError && (
                    <p className="rc-error" role="alert">{t('rcQuestionsError')}</p>
                  )}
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
                  {submitError && <p className="rc-error" role="alert">{t('rcSubmitError')}</p>}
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
                            <span className="badge rc-sign-label" style={{ marginBottom: 6 }}>{ws.category}</span>
                            <p>{ws.description}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="rc-positive-note card">
                        <ShieldCheck size={24} />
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
          </section>

          <section className="rc-faq-section" aria-labelledby="rc-faq-title">
            <div className="rc-faq-intro">
              <span className="rc-section-kicker">{t('rcTitle')}</span>
              <h2 id="rc-faq-title">{t('rcFaqTitle')}</h2>
            </div>
            <div className="rc-faq-list">
              <details className="rc-faq-item">
                <summary>{t('rcFaqQuestion1')}<span aria-hidden="true">+</span></summary>
                <p>{t('rcFaqAnswer1')}</p>
              </details>
              <details className="rc-faq-item">
                <summary>{t('rcFaqQuestion2')}<span aria-hidden="true">+</span></summary>
                <p>{t('rcFaqAnswer2')}</p>
              </details>
              <details className="rc-faq-item">
                <summary>{t('rcFaqQuestion3')}<span aria-hidden="true">+</span></summary>
                <p>{t('rcFaqAnswer3')}</p>
              </details>
            </div>
          </section>
        </div>
      </div>
    </PageLayout>
  );
}
