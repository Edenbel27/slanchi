import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, BookOpen, Play, FileText, CheckSquare, HelpCircle, X } from 'lucide-react';
import api from '../services/api';
import Sidebar from '../components/layout/Sidebar';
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
  const [selectedBlog, setSelectedBlog] = useState(null);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [showFaqs, setShowFaqs] = useState(false);
  const [showAllBlogs, setShowAllBlogs] = useState(false);
  const { t, lang } = useLang();

  const SIDEBAR_LINKS = [
    { label: t('whatIsGbv'), path: '/learn', icon: '🛡️' },
    { label: t('topicHealthyRel'), path: '/learn/topics/topic_002', icon: '💜' },
    { label: t('topicBoundariesConsent'), path: '/learn/topics/topic_003', icon: '🔒' },
    { label: t('mentalHealth'), path: '/learn/topics/topic_004', icon: '🧠' },
    { label: t('topicSelfCareRights'), path: '/learn/topics/topic_005', icon: '🌸' },
    { label: t('topicGbvBasics'), path: '/learn/topics/topic_001', icon: '📚' },
  ];

  useEffect(() => {
    setLoading(true);
    const reqs = [
      api.get('/learn/topics'),
      api.get('/learn/blog-posts'),
      api.get('/learn/short-videos'),
    ];
    if (topicId) reqs.push(api.get(`/learn/topics/${topicId}`));

    Promise.all(reqs)
      .then(([topicsRes, postsRes, videosRes, topicDetailRes]) => {
        setTopics(topicsRes.data.data.topics);
        setBlogPosts(postsRes.data.data.posts);
        setVideos(videosRes.data.data.videos);
        setActiveTopic(topicDetailRes ? topicDetailRes.data.data : null);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [topicId, lang]);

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
      <div className="learn-top-row">
        <div className="hero-banner learn-hero-banner">
        <div className="hero-content">
          <h1 className="hero-title">{t('learnHeroTitle')}</h1>
          <p className="hero-subtitle">{t('learnHeroTagline')}</p>
          <p className="hero-desc">{t('learnHeroDesc')}</p>
          <div className="hero-actions">
            <Link to="/learn/lessons/lesson_001" className="btn-primary">
              {t('startLearning')} <ArrowRight size={16} />
            </Link>
            <ReadAloudButton
              text={`${t('learnHeroTitle')}. ${t('learnHeroDesc')}`}
            />
          </div>
        </div>
        </div>
        <DailyTipCard illustration="/images/daily-tip-girl.svg" className="learn-daily-tip" />
      </div>

      {/* Blog posts appear before the video resources */}
      <section className="learn-resource-section">
        <div className="section-header">
          <div className="section-title"><FileText size={18} /> {t('latestBlogPosts')}</div>
          {blogPosts.length > 5 && (
            <button type="button" className="btn-ghost" onClick={() => setShowAllBlogs(showingAll => !showingAll)}>
              {showAllBlogs ? t('showLess') : t('seeAll')} <ArrowRight size={13} />
            </button>
          )}
        </div>
        {loading ? (
          <div className="spinner" />
        ) : (
          <div className="blog-list">
            {(showAllBlogs ? blogPosts : blogPosts.slice(0, 5)).map(post => (
              <button
                key={post.postId}
                type="button"
                className="blog-card card clickable"
                onClick={() => setSelectedBlog(post)}
              >
                <div className="blog-card-top">
                  <div className="blog-thumb" aria-hidden="true">📖</div>
                  <div className="blog-title">{post.title}</div>
                </div>
                <p className="blog-excerpt">{post.excerpt}</p>
                <div className="blog-meta-row">
                  <span className="blog-author">{post.author}</span>
                  <span className="blog-date">📅 {post.publishedAt} · {post.readTime}</span>
                  {post.isSynthetic && <span className="badge badge-sample">{t('sampleLabel')}</span>}
                </div>
                <span className="blog-read-more">{t('readArticle')} <ArrowRight size={14} /></span>
              </button>
            ))}
          </div>
        )}
      </section>

      <section className="learn-resource-section learn-video-section">
        <div className="section-header">
          <div className="section-title"><Play size={18} /> {t('shortVideos')}</div>
        </div>
        {loading ? (
          <div className="spinner" />
        ) : (
          <div className="video-list">
            {videos.map(v => (
              <button
                key={v.videoId}
                type="button"
                className="video-card card clickable"
                onClick={() => setSelectedVideo(v)}
                style={{ textAlign: 'left', width: '100%' }}
              >
                <div className="video-thumb">
                  <div className="play-btn">▶</div>
                  <span className="video-duration">{v.duration}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <div className="video-title">{v.title}</div>
                  {v.isSynthetic && <span className="badge badge-sample">{t('sampleLabel')}</span>}
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Topic detail lessons list if a topic is selected */}
      {activeTopic && (
        <div className="card learn-topic-detail" style={{ marginBottom: 24, padding: 22 }}>
          <div className="section-header">
            <div className="section-title">
              <span>{activeTopic.icon}</span>
              <span>{activeTopic.title}</span>
            </div>
            <Link to="/learn" className="btn-ghost">{t('backToLearn')}</Link>
          </div>
          <p style={{ fontSize: 14, color: 'var(--gray-700)', marginBottom: 16 }}>{activeTopic.description}</p>
          <div className="learn-lessons-list">
            {activeTopic.lessons?.map((lesson, idx) => (
              <Link key={lesson.lessonId} to={`/learn/lessons/${lesson.lessonId}`} className="learn-lesson-row">
                <div className="learn-lesson-num">{idx + 1}</div>
                <div style={{ flex: 1 }}>
                  <div className="learn-lesson-title">{lesson.title}</div>
                  <div className="learn-lesson-excerpt">{lesson.excerpt}</div>
                </div>
                {lesson.hasScenario && <span className="badge badge-purple">{t('interactiveScenario')}</span>}
                <ArrowRight size={16} color="var(--purple-600)" />
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Topic cards */}
      <div className="section-header">
        <div className="section-title"><BookOpen size={20} /> {t('topics')}</div>
      </div>
      {loading ? (
        <div className="spinner" />
      ) : (
        <div className="topics-grid">
          {topics.map(topic => (
            <Link
              key={topic.topicId}
              to={`/learn/topics/${topic.topicId}`}
              className={`topic-card card ${topicId === topic.topicId ? 'active' : ''}`}
            >
              <div className="topic-icon">{topic.icon}</div>
              <div className="topic-label">{topic.title}</div>
            </Link>
          ))}
        </div>
      )}

      {/* Quick Scenario Check CTA */}
      <div className="card learn-test-cta">
        <div className="test-cta-left">
          <CheckSquare size={28} color="var(--purple-600)" />
          <div>
            <div className="test-cta-title">{t('quickTests')}</div>
            <p className="test-cta-desc">{t('quickTestsDesc')}</p>
          </div>
        </div>
        <Link to="/learn/lessons/lesson_001" className="btn-primary">
          {t('startTest')} <ArrowRight size={16} />
        </Link>
      </div>

      {/* More Resources pills */}
      <div className="section-header" style={{ marginTop: 26 }}>
        <div className="section-title"><HelpCircle size={18} /> {t('moreResources')}</div>
      </div>
      <div className="more-resources-grid">
        <button type="button" className="resource-pill card" onClick={() => blogPosts[0] && setSelectedBlog(blogPosts[0])}>
          <span>📝</span><span>{t('blogPosts')}</span>
        </button>
        <button type="button" className="resource-pill card" onClick={() => videos[0] && setSelectedVideo(videos[0])}>
          <span>🎬</span><span>{t('shortVideos')}</span>
        </button>
        <Link to="/learn/lessons/lesson_002" className="resource-pill card">
          <span>📋</span><span>{t('shortTests')}</span>
        </Link>
        <button type="button" className="resource-pill card" onClick={() => setShowFaqs(true)}>
          <span>❓</span><span>{t('faqs')}</span>
        </button>
      </div>

      {/* Professional Blog Article Reader + Listen Modal */}
      {selectedBlog && (
        <div className="modal-overlay" onClick={() => setSelectedBlog(null)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{selectedBlog.title}</h2>
              <button className="modal-close" onClick={() => setSelectedBlog(null)}><X size={18} /></button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
              <span className="badge badge-purple">{selectedBlog.author}</span>
              <span className="badge badge-sample">{t('sampleLabel')}</span>
            </div>
            <div style={{ marginBottom: 16 }}>
              <ReadAloudButton text={`${selectedBlog.title}. ${selectedBlog.body}`} />
            </div>
            <p style={{ fontSize: 15.5, color: 'var(--gray-700)', lineHeight: 1.8 }}>
              {selectedBlog.body}
            </p>
            <div className="disclaimer-box">
              {t('emergencyNote')}
            </div>
          </div>
        </div>
      )}

      {/* Short Video Storyboard + Audio Modal */}
      {selectedVideo && (
        <div className="modal-overlay" onClick={() => setSelectedVideo(null)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{selectedVideo.title}</h2>
              <button className="modal-close" onClick={() => setSelectedVideo(null)}><X size={18} /></button>
            </div>
            <div className="video-modal-stage">
              <div style={{ fontSize: 44, marginBottom: 8 }}>🎬</div>
              <p style={{ fontWeight: 700, color: 'var(--purple-900)', marginBottom: 6 }}>
                {t('prototypeExplainer')} ({selectedVideo.duration})
              </p>
              <p style={{ fontSize: 14, color: 'var(--gray-700)', maxWidth: 400, margin: '0 auto 14px' }}>
                {selectedVideo.summary}
              </p>
              <ReadAloudButton text={`${selectedVideo.title}. ${selectedVideo.summary}`} />
            </div>
          </div>
        </div>
      )}

      {/* FAQs Modal */}
      {showFaqs && (
        <div className="modal-overlay" onClick={() => setShowFaqs(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{t('faqs')}</h2>
              <button className="modal-close" onClick={() => setShowFaqs(false)}><X size={18} /></button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="card" style={{ padding: 14 }}>
                <strong>{t('learnFaq1Q')}</strong>
                <p style={{ fontSize: 13.5, color: 'var(--gray-700)', marginTop: 4 }}>
                  {t('learnFaq1A')}
                </p>
              </div>
              <div className="card" style={{ padding: 14 }}>
                <strong>{t('learnFaq2Q')}</strong>
                <p style={{ fontSize: 13.5, color: 'var(--gray-700)', marginTop: 4 }}>
                  {t('learnFaq2A')}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </PageLayout>
  );
}
