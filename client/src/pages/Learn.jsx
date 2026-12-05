import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, CheckSquare, FileText, HelpCircle, Play, X } from 'lucide-react';
import api from '../services/api';
import PageLayout from '../components/layout/PageLayout';
import ReadAloudButton from '../components/ui/ReadAloudButton';
import DailyTipCard from '../components/ui/DailyTipCard';
import { useLang } from '../context/LanguageContext';
import './Learn.css';

export default function Learn() {
  const { topicId } = useParams();
  const [topics, setTopics] = useState([]);
  const [activeTopic, setActiveTopic] = useState(null);
  const [blogPosts, setBlogPosts] = useState([]);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [selectedBlog, setSelectedBlog] = useState(null);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [showFaqs, setShowFaqs] = useState(false);
  const [showAllBlogs, setShowAllBlogs] = useState(false);
  const { t, lang } = useLang();

  useEffect(() => {
    let isCurrent = true;
    setLoading(true);
    setLoadError(false);
    setActiveTopic(null);

    const requests = [
      api.get('/learn/topics'),
      api.get('/learn/blog-posts'),
      api.get('/learn/short-videos'),
    ];
    if (topicId) requests.push(api.get(`/learn/topics/${topicId}`));

    Promise.all(requests)
      .then(([topicsRes, postsRes, videosRes, topicDetailRes]) => {
        if (!isCurrent) return;
        setTopics(topicsRes.data.data.topics);
        setBlogPosts(postsRes.data.data.posts);
        setVideos(videosRes.data.data.videos);
        setActiveTopic(topicDetailRes ? topicDetailRes.data.data : null);
      })
      .catch(error => {
        if (!isCurrent) return;
        console.error('Unable to load learning resources:', error);
        setLoadError(true);
      })
      .finally(() => {
        if (isCurrent) setLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [topicId, lang, retryCount]);

  const visiblePosts = showAllBlogs ? blogPosts : blogPosts.slice(0, 3);

  if (topicId) {
    const firstLesson = activeTopic?.lessons?.[0];
    const firstLessonId = firstLesson?.lessonId;

    return (
      <PageLayout className="page-layout-learn">
        <div className="learn-page learn-course-page">
          <Link to="/learn" className="learn-course-back-link">
            <ArrowLeft size={16} /> {t('allTopics')}
          </Link>

          <div className="learn-course-layout">
            <nav className="learn-topic-nav" aria-label={t('topics')}>
              <h2>{t('topics')}</h2>
              <div className="learn-topic-nav-list">
                {topics.map((topic, index) => (
                  <Link
                    key={topic.topicId}
                    to={`/learn/topics/${topic.topicId}`}
                    className={`learn-topic-nav-link ${topic.topicId === topicId ? 'active' : ''}`}
                    aria-current={topic.topicId === topicId ? 'page' : undefined}
                  >
                    <span className="learn-topic-nav-number">{String(index + 1).padStart(2, '0')}</span>
                    <span>{topic.title}</span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </nav>

            <div className="learn-course-main">
              {loadError ? (
                <div className="learn-load-error" role="alert">
                  <p>{t('learnLoadError')}</p>
                  <button type="button" className="btn-ghost" onClick={() => setRetryCount(count => count + 1)}>
                    {t('learnTryAgain')} <ArrowRight size={14} />
                  </button>
                </div>
              ) : loading || !activeTopic || activeTopic.topicId !== topicId ? (
                <div className="learn-course-loading"><div className="spinner" /></div>
              ) : (
                <>
                  <section className="learn-course-header">
                    <div className="learn-course-copy">
                      <p className="learn-eyebrow">{t('learn')}</p>
                      <h1>{activeTopic.title}</h1>
                      <p>{activeTopic.description}</p>
                      <ReadAloudButton text={`${activeTopic.title}. ${activeTopic.description}`} />
                    </div>
                    <aside className="learn-course-start-card">
                      <p className="learn-feature-kicker"><BookOpen size={15} /> {t('firstLesson')}</p>
                      <h2 className="learn-course-start-title">{firstLesson?.title}</h2>
                      <p className="learn-course-start-excerpt">{firstLesson?.excerpt}</p>
                      {firstLessonId && (
                        <Link
                          to={`/learn/lessons/${firstLessonId}`}
                          state={{ topicId: activeTopic.topicId }}
                          className="learn-start-btn"
                        >
                          {t('startFirstLesson')} <ArrowRight size={16} />
                        </Link>
                      )}
                    </aside>
                  </section>

                  <section className="learn-course-lessons">
                    <div className="learn-section-heading">
                      <h2>{t('courseLessons')}</h2>
                    </div>
                    <div className="learn-course-lessons-grid">
                      {activeTopic.lessons?.map((lesson, index) => (
                        <Link
                          key={lesson.lessonId}
                          to={`/learn/lessons/${lesson.lessonId}`}
                          state={{ topicId: activeTopic.topicId }}
                          className="learn-lesson-row"
                        >
                          <span className="learn-lesson-num">{index + 1}</span>
                          <span className="learn-lesson-copy">
                            <span className="learn-lesson-title">{lesson.title}</span>
                            <span className="learn-lesson-excerpt">{lesson.excerpt}</span>
                          </span>
                          {lesson.hasScenario && <span className="badge badge-purple">{t('interactiveScenario')}</span>}
                          <ArrowRight size={16} aria-hidden="true" />
                        </Link>
                      ))}
                    </div>
                  </section>
                </>
              )}
            </div>
          </div>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout className="page-layout-learn">
      <div className="learn-page">
        <section className="learn-intro">
          <p className="learn-eyebrow">{t('learnHeroTagline')}</p>
          <h1>{t('learnHeroTitle')}</h1>
          <p className="learn-intro-description">{t('learnHeroDesc')}</p>
          <div className="learn-intro-actions">
            <Link to="/learn/topics/topic_001" className="learn-start-btn">
              {t('startLearning')} <ArrowRight size={16} />
            </Link>
            <ReadAloudButton text={`${t('learnHeroTitle')}. ${t('learnHeroDesc')}`} />
          </div>
        </section>

        <div className="learn-hub-content">
          {loadError ? (
            <div className="learn-load-error" role="alert">
              <p>{t('learnLoadError')}</p>
              <button type="button" className="btn-ghost" onClick={() => setRetryCount(count => count + 1)}>
                {t('learnTryAgain')} <ArrowRight size={14} />
              </button>
            </div>
          ) : (
            <section className="learn-section learn-topics-section" id="learn-topics">
              <div className="learn-section-heading">
                <div>
                  <h2>{t('topics')}</h2>
                  <p>{t('letsLearnDesc')}</p>
                </div>
              </div>
              {loading ? (
                <div className="spinner" />
              ) : (
                <div className="topics-grid">
                  {topics.map((topic, index) => (
                    <Link
                      key={topic.topicId}
                      to={`/learn/topics/${topic.topicId}`}
                      className={`topic-card topic-tone-${index % 4} ${topicId === topic.topicId ? 'active' : ''}`}
                      aria-current={topicId === topic.topicId ? 'page' : undefined}
                    >
                      <span className="topic-label">{topic.title}</span>
                      <span className="topic-description">{topic.description}</span>
                      <span className="topic-link-label">
                        {t('learnMore')} <ArrowRight size={14} />
                      </span>
                      <span className="topic-art" aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              )}
            </section>
          )}

          <aside className="learn-feature-card">
            <p className="learn-feature-kicker"><CheckSquare size={15} /> {t('quickTests')}</p>
            <DailyTipCard
              className="learn-daily-tip"
              titleKey="learnDailyTipTitle"
              subtitleKey="learnDailyTipSubtitle"
              tipKeys={['learnDailyTip1', 'learnDailyTip2', 'learnDailyTip3']}
            />
            <div className="learn-feature-action">
              <p>{t('quickTestsDesc')}</p>
              <Link to="/learn/lessons/lesson_001" className="learn-feature-btn">
                {t('startTest')} <ArrowRight size={15} />
              </Link>
            </div>
          </aside>
        </div>

        {!loadError && (
          <>
            <section className="learn-section learn-resource-section">
              <div className="learn-section-heading">
                <div>
                  <h2><FileText size={19} aria-hidden="true" /> {t('latestBlogPosts')}</h2>
                </div>
                {blogPosts.length > 3 && !loading && (
                  <button type="button" className="btn-ghost" onClick={() => setShowAllBlogs(showingAll => !showingAll)}>
                    {showAllBlogs ? t('showLess') : t('seeAll')} <ArrowRight size={14} />
                  </button>
                )}
              </div>
              {loading ? (
                <div className="spinner" />
              ) : (
                <div className="blog-list">
                  {visiblePosts.map((post, index) => (
                    <button
                      key={post.postId}
                      type="button"
                      className={`blog-card blog-tone-${index % 3}`}
                      onClick={() => setSelectedBlog(post)}
                    >
                      <span className="blog-card-heading">{post.title}</span>
                      <span className="blog-excerpt">{post.excerpt}</span>
                      <span className="blog-meta-row">
                        <span className="blog-author">{post.author}</span>
                        <span className="blog-read-time">{post.readTime}</span>
                        {post.isSynthetic && <span className="badge badge-sample">{t('sampleLabel')}</span>}
                      </span>
                      <span className="blog-read-more">{t('readArticle')} <ArrowRight size={14} /></span>
                    </button>
                  ))}
                </div>
              )}
            </section>

            <section className="learn-section learn-video-section">
              <div className="learn-section-heading">
                <div>
                  <h2><Play size={19} aria-hidden="true" /> {t('shortVideos')}</h2>
                </div>
              </div>
              {loading ? (
                <div className="spinner" />
              ) : (
                <div className="video-list">
                  {videos.map((video, index) => (
                    <button
                      key={video.videoId}
                      type="button"
                      className={`video-card video-tone-${index % 3}`}
                      onClick={() => setSelectedVideo(video)}
                    >
                      <span className="video-thumb" aria-hidden="true">
                        <span className="play-btn"><Play size={16} fill="currentColor" /></span>
                        <span className="video-duration">{video.duration}</span>
                      </span>
                      <span className="video-title">{video.title}</span>
                      <span className="video-summary">{video.summary}</span>
                      {video.isSynthetic && <span className="badge badge-sample">{t('sampleLabel')}</span>}
                    </button>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        <div className="learn-faq-link">
          <span>{t('learnFaq1Q')}</span>
          <button type="button" className="btn-ghost" onClick={() => setShowFaqs(true)}>
            <HelpCircle size={16} /> {t('faqs')}
          </button>
        </div>

        {selectedBlog && (
          <div className="modal-overlay" onClick={() => setSelectedBlog(null)}>
            <div className="modal-box" role="dialog" aria-modal="true" aria-labelledby="learn-blog-title" onClick={event => event.stopPropagation()}>
              <div className="modal-header">
                <h2 id="learn-blog-title">{selectedBlog.title}</h2>
                <button type="button" className="modal-close" aria-label={t('close')} onClick={() => setSelectedBlog(null)}>
                  <X size={18} />
                </button>
              </div>
              <div className="learn-modal-meta">
                <span className="blog-author">{selectedBlog.author}</span>
                {selectedBlog.isSynthetic && <span className="badge badge-sample">{t('sampleLabel')}</span>}
              </div>
              <ReadAloudButton text={`${selectedBlog.title}. ${selectedBlog.body}`} />
              <p className="learn-article-body">{selectedBlog.body}</p>
            </div>
          </div>
        )}

        {selectedVideo && (
          <div className="modal-overlay" onClick={() => setSelectedVideo(null)}>
            <div className="modal-box" role="dialog" aria-modal="true" aria-labelledby="learn-video-title" onClick={event => event.stopPropagation()}>
              <div className="modal-header">
                <h2 id="learn-video-title">{selectedVideo.title}</h2>
                <button type="button" className="modal-close" aria-label={t('close')} onClick={() => setSelectedVideo(null)}>
                  <X size={18} />
                </button>
              </div>
              <div className="video-modal-stage">
                <span className="video-modal-play"><Play size={22} fill="currentColor" /></span>
                <p className="video-modal-label">{t('prototypeExplainer')} · {selectedVideo.duration}</p>
                <p className="video-modal-summary">{selectedVideo.summary}</p>
                {selectedVideo.isSynthetic && <span className="badge badge-sample">{t('sampleLabel')}</span>}
                <div className="video-modal-audio">
                  <ReadAloudButton text={`${selectedVideo.title}. ${selectedVideo.summary}`} />
                </div>
              </div>
            </div>
          </div>
        )}

        {showFaqs && (
          <div className="modal-overlay" onClick={() => setShowFaqs(false)}>
            <div className="modal-box" role="dialog" aria-modal="true" aria-labelledby="learn-faq-title" onClick={event => event.stopPropagation()}>
              <div className="modal-header">
                <h2 id="learn-faq-title">{t('faqs')}</h2>
                <button type="button" className="modal-close" aria-label={t('close')} onClick={() => setShowFaqs(false)}>
                  <X size={18} />
                </button>
              </div>
              <div className="learn-faq-list">
                <div className="learn-faq-item">
                  <strong>{t('learnFaq1Q')}</strong>
                  <p>{t('learnFaq1A')}</p>
                </div>
                <div className="learn-faq-item">
                  <strong>{t('learnFaq2Q')}</strong>
                  <p>{t('learnFaq2A')}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </PageLayout>
  );
}
