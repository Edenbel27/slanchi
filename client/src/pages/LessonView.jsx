import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowRight, ArrowLeft, CheckCircle, HelpCircle } from 'lucide-react';
import api from '../services/api';
import PageLayout from '../components/layout/PageLayout';
import Sidebar from '../components/layout/Sidebar';
import ReadAloudButton from '../components/ui/ReadAloudButton';
import { useLang } from '../context/LanguageContext';
import './LessonView.css';

export default function LessonView() {
  const { lessonId } = useParams();
  const { t, lang } = useLang();
  const [lesson, setLesson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [answers, setAnswers] = useState({});
  const [results, setResults] = useState({});
  const [submitting, setSubmitting] = useState({});

  const SIDEBAR_LINKS = [
    { label: t('whatIsGbv'), path: '/learn', icon: '🛡️' },
    { label: t('topicGbvBasics'), path: '/learn/topics/topic_001', icon: '📚' },
    { label: t('topicHealthyRel'), path: '/learn/topics/topic_002', icon: '💜' },
    { label: t('topicBoundariesConsent'), path: '/learn/topics/topic_003', icon: '🔒' },
    { label: t('mentalHealth'), path: '/learn/topics/topic_004', icon: '🧠' },
  ];

  useEffect(() => {
    setLoading(true);
    setAnswers({});
    setResults({});
    api.get(`/learn/lessons/${lessonId}`)
      .then(res => setLesson(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [lessonId, lang]);

  async function handleAnswer(scenarioId) {
    const selectedOptionId = answers[scenarioId];
    if (!selectedOptionId) return;
    setSubmitting(s => ({ ...s, [scenarioId]: true }));
    try {
      const res = await api.post(`/learn/scenarios/${scenarioId}/answer`, { selectedOptionId });
      setResults(r => ({ ...r, [scenarioId]: res.data.data }));
    } catch {}
    finally { setSubmitting(s => ({ ...s, [scenarioId]: false })); }
  }

  if (loading) {
    return (
      <PageLayout sidebar={<Sidebar title={t('learn')} links={SIDEBAR_LINKS} />}>
        <div className="spinner" />
      </PageLayout>
    );
  }
  if (!lesson) {
    return (
      <PageLayout sidebar={<Sidebar title={t('learn')} links={SIDEBAR_LINKS} />}>
        <p>{t('lessonNotFound')}</p>
      </PageLayout>
    );
  }

  return (
    <PageLayout
      sidebar={
        <Sidebar
          title={t('learn')}
          subtitle={t('heroTagline')}
          links={SIDEBAR_LINKS}
          bottomNote={t('joinUsTitle')}
        />
      }
    >
      <Link to="/learn" className="back-link"><ArrowLeft size={16} /> {t('backToLearn')}</Link>
      <div className="lesson-content">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
          <h1 className="lesson-title" style={{ marginBottom: 0 }}>{lesson.title}</h1>
          <ReadAloudButton text={`${lesson.title}. ${lesson.content}`} />
        </div>
        <p className="lesson-body">{lesson.content}</p>

        {lesson.scenarios.length > 0 && (
          <div className="scenarios-section">
            <h2 className="scenarios-heading">📝 {t('quickTests')}</h2>
            {lesson.scenarios.map(scenario => {
              const result = results[scenario.scenarioId];
              return (
                <div key={scenario.scenarioId} className="scenario-card card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, marginBottom: 12 }}>
                    <p className="scenario-prompt" style={{ marginBottom: 0 }}>{scenario.prompt}</p>
                    <ReadAloudButton compact text={scenario.prompt} />
                  </div>
                  <div className="scenario-options">
                    {scenario.options.map(opt => {
                      const isSelected = answers[scenario.scenarioId] === opt.optionId;
                      const isResult = result && result.selectedOptionId === opt.optionId;
                      let optClass = 'scenario-option';
                      if (isResult) optClass += result.isCorrect ? ' correct' : ' incorrect';
                      else if (isSelected && !result) optClass += ' selected';
                      return (
                        <button
                          key={opt.optionId}
                          className={optClass}
                          onClick={() => !result && setAnswers(a => ({ ...a, [scenario.scenarioId]: opt.optionId }))}
                          disabled={!!result}
                        >
                          {isResult && (result.isCorrect ? <CheckCircle size={16} /> : <HelpCircle size={16} />)}
                          <span>{opt.text}</span>
                        </button>
                      );
                    })}
                  </div>
                  {!result && (
                    <button
                      className="btn-primary scenario-submit"
                      disabled={!answers[scenario.scenarioId] || submitting[scenario.scenarioId]}
                      onClick={() => handleAnswer(scenario.scenarioId)}
                    >
                      {submitting[scenario.scenarioId] ? '…' : t('checkAnswer')}
                    </button>
                  )}
                  {result && (
                    <div className={`scenario-result ${result.isCorrect ? 'result-correct' : 'result-incorrect'}`}>
                      <div className="result-icon">{result.isCorrect ? '✅' : '💜'}</div>
                      <div style={{ flex: 1 }}>
                        <p className="result-explanation">{result.explanation}</p>
                        <p className="result-supportive">{result.supportiveNote}</p>
                        <div style={{ marginTop: 10 }}>
                          <ReadAloudButton compact text={`${result.explanation} ${result.supportiveNote}`} />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {lesson.relatedLessons?.length > 0 && (
          <div className="related-lessons">
            <h3>{t('continueLearning')}</h3>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {(lesson.relatedLessonDetails?.length > 0
                ? lesson.relatedLessonDetails
                : lesson.relatedLessons.map(id => ({ lessonId: id, title: t('nextLesson') }))
              ).map(rel => (
                <Link key={rel.lessonId} to={`/learn/lessons/${rel.lessonId}`} className="btn-secondary">
                  {rel.title} <ArrowRight size={14} />
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </PageLayout>
  );
}
