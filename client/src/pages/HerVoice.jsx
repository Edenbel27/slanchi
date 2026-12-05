import { useState, useEffect, useRef } from 'react';
import {
  Heart, MessageCircle, ArrowRight, X, ShieldCheck, ShieldAlert, Trash2, Lock, Unlock, Flag, Bot,
} from 'lucide-react';
import api from '../services/api';
import PageLayout from '../components/layout/PageLayout';
import ReadAloudButton from '../components/ui/ReadAloudButton';
import { useLang } from '../context/LanguageContext';
import publicAsset from '../utils/publicAsset';
import './HerVoice.css';

const CATEGORIES = [
  { value: 'All Posts', key: 'allPosts' },
  { value: 'Relationships', key: 'relationships' },
  { value: 'Mental Health', key: 'mentalHealth' },
  { value: 'Life & School', key: 'lifeSchool' },
  { value: 'Safety', key: 'safety' },
  { value: 'Others', key: 'others' },
];

const CATEGORY_KEY_MAP = {
  'All Posts': 'allPosts',
  'Relationships': 'relationships',
  'Mental Health': 'mentalHealth',
  'Life & School': 'lifeSchool',
  'Safety': 'safety',
  'Others': 'others',
};

function getGuideResponseKey(message) {
  const text = message.toLowerCase();
  if (/(danger|unsafe|hurt|threat|emergency|scared|አደጋ|ጎዳ|ፈራ|khatar|dhaawac|cabsi|balaa|miidhaa|sodaadhe)/i.test(text)) {
    return 'hvChatEmergencyReply';
  }
  if (/(boundar|consent|say no|personal space|ወሰን|ፈቃድ|maya|xuduud|hayyama)/i.test(text)) {
    return 'hvChatBoundaryReply';
  }
  if (/(friend|support someone|help someone|how to help|ጓደኛ|ደግፍ|saaxiib|taageer|hiriyyaa|deeggari)/i.test(text)) {
    return 'hvChatFriendReply';
  }
  if (/(warning|sign|abuse|control|pressure|monitor|ጥቃት|ምልክት|xadgudub|calaamad|miidhaa|mallattoo)/i.test(text)) {
    return 'hvChatWarningReply';
  }
  return 'hvChatGeneralReply';
}

export default function HerVoice() {
  const { t, lang } = useLang();
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedError, setFeedError] = useState(false);
  const [activeCategory, setActiveCategory] = useState('All Posts');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [selectedStory, setSelectedStory] = useState(null);
  const [storyComments, setStoryComments] = useState([]);
  const [commentInput, setCommentInput] = useState('');
  const [commentFeedback, setCommentFeedback] = useState(null);
  const [submittingComment, setSubmittingComment] = useState(false);

  const [modLogs, setModLogs] = useState([]);
  const [aiEngine, setAiEngine] = useState('');
  const [modLogError, setModLogError] = useState(false);
  const [showModPanel, setShowModPanel] = useState(false);

  const [showShareModal, setShowShareModal] = useState(false);
  const [shareSafetyFeedback, setShareSafetyFeedback] = useState(null);
  const [shareForm, setShareForm] = useState({
    title: '',
    body: '',
    category: 'Mental Health',
    displayOption: 'anonymous',
    displayName: '',
    commentsEnabled: true,
    syntheticAcknowledged: false,
  });
  const [shareError, setShareError] = useState('');
  const [shareLoading, setShareLoading] = useState(false);
  const [shareResult, setShareResult] = useState(null);
  const [commentDemoAcknowledged, setCommentDemoAcknowledged] = useState(false);
  const [guideMessages, setGuideMessages] = useState([]);
  const [guideInput, setGuideInput] = useState('');
  const [showGuideChat, setShowGuideChat] = useState(false);
  const guideInputRef = useRef(null);
  const [toast, setToast] = useState('');

  async function fetchStories(cat = activeCategory, pg = page) {
    setLoading(true);
    setFeedError(false);
    try {
      const res = await api.get('/hervoice/stories', { params: { category: cat, page: pg, limit: 4 } });
      setStories(res.data.data.stories || []);
      setTotalPages(res.data.data.pagination?.totalPages || 1);
    } catch (error) {
      console.error('Unable to load community stories:', error);
      setFeedError(true);
    }
    finally { setLoading(false); }
  }

  async function fetchModLog() {
    setModLogError(false);
    try {
      const res = await api.get('/hervoice/moderation-log');
      setModLogs(res.data.data.logs || []);
      setAiEngine(res.data.data.aiEngine || '');
    } catch (error) {
      console.error('Unable to load moderation activity:', error);
      setModLogError(true);
    }
  }

  useEffect(() => {
    fetchStories(activeCategory, page);
  }, [activeCategory, page, lang]);

  useEffect(() => {
    fetchModLog();
  }, [lang]);

  useEffect(() => {
    if (showGuideChat) guideInputRef.current?.focus();
  }, [showGuideChat]);

  function showNotice(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  }

  function openShareModal() {
    setShareSafetyFeedback(null);
    setShareError('');
    setShowShareModal(true);
  }

  async function openStoryReader(storyId) {
    setCommentFeedback(null);
    setCommentInput('');
    setCommentDemoAcknowledged(false);
    try {
      const res = await api.get(`/hervoice/stories/${storyId}`);
      setSelectedStory(res.data.data);
      setStoryComments(res.data.data.comments || []);
    } catch (error) {
      console.error('Unable to open community story:', error);
      showNotice(t('communityActionError'));
    }
  }

  async function handleLike(storyId) {
    try {
      const res = await api.post(`/hervoice/stories/${storyId}/like`);
      const { likes, likedByMe } = res.data.data;
      setStories(prev => prev.map(s => (s.storyId === storyId ? { ...s, likes, likedByMe } : s)));
      if (selectedStory?.storyId === storyId) {
        setSelectedStory(prev => ({ ...prev, likes, likedByMe }));
      }
    } catch (error) {
      console.error('Unable to update story reaction:', error);
      showNotice(t('communityActionError'));
    }
  }

  async function handleModalComment(textOverride) {
    const body = (textOverride ?? commentInput).trim();
    if (!body || !selectedStory || !commentDemoAcknowledged) return;
    setSubmittingComment(true);
    setCommentFeedback(null);
    try {
      const res = await api.post(`/hervoice/stories/${selectedStory.storyId}/comments`, {
        body,
        syntheticAcknowledged: true,
      });
      const data = res.data.data;
      setCommentFeedback(data);
      if (data.status === 'approved' && data.comment) {
        setStoryComments(prev => [...prev, data.comment]);
        setStories(prev => prev.map(s => (s.storyId === selectedStory.storyId ? { ...s, commentCount: s.commentCount + 1 } : s)));
      }
      if (!textOverride) setCommentInput('');
      fetchModLog();
    } catch (err) {
      console.error('Unable to submit community reply:', err);
      setCommentFeedback({
        status: 'error',
        moderationNote: err.response?.data?.error?.message || t('commentErrorMsg'),
      });
    } finally {
      setSubmittingComment(false);
    }
  }

  async function handleShareSubmit(e) {
    e.preventDefault();
    setShareError('');
    setShareSafetyFeedback(null);
    setShareLoading(true);
    try {
      const res = await api.post('/hervoice/stories', shareForm);
      if (res.data.data.status !== 'published_demo') {
        setShareSafetyFeedback(res.data.data);
        return;
      }
      setShareResult(res.data.data);
      setShareForm({
        title: '',
        body: '',
        category: 'Mental Health',
        displayOption: 'anonymous',
        displayName: '',
        commentsEnabled: true,
        syntheticAcknowledged: false,
      });
      const alreadyShowingAll = activeCategory === 'All Posts' && page === 1;
      setActiveCategory('All Posts');
      setPage(1);
      if (alreadyShowingAll) fetchStories('All Posts', 1);
    } catch (err) {
      setShareError(err.response?.data?.error?.message || t('storyErrorMsg'));
    } finally { setShareLoading(false); }
  }

  function sendGuideMessage(message, responseKey) {
    const text = message.trim().slice(0, 240);
    if (!text) return;
    setGuideMessages(prev => [...prev, { role: 'user', text }, { role: 'assistant', text: t(responseKey || getGuideResponseKey(text)) }].slice(-10));
    setGuideInput('');
  }

  function handleGuideSubmit(e) {
    e.preventDefault();
    sendGuideMessage(guideInput);
  }

  async function handleToggleComments(story) {
    try {
      const res = await api.patch(`/hervoice/stories/${story.storyId}`, {
        commentsEnabled: !story.commentsEnabled,
      });
      setSelectedStory(prev => ({ ...prev, commentsEnabled: res.data.data.commentsEnabled }));
      setStories(prev => prev.map(s => (s.storyId === story.storyId ? { ...s, commentsEnabled: res.data.data.commentsEnabled } : s)));
      showNotice(res.data.data.commentsEnabled ? t('commentsEnabledMsg') : t('commentsDisabledMsg'));
    } catch (error) {
      console.error('Unable to update story comment settings:', error);
      showNotice(t('communityActionError'));
    }
  }

  async function handleDeleteStory(storyId) {
    try {
      await api.delete(`/hervoice/stories/${storyId}`);
      setSelectedStory(null);
      fetchStories(activeCategory, page);
      showNotice(t('storyDeletedMsg'));
    } catch (error) {
      console.error('Unable to delete community story:', error);
      showNotice(t('communityActionError'));
    }
  }

  async function handleReportStory(storyId) {
    try {
      const res = await api.post(`/hervoice/stories/${storyId}/report`);
      showNotice(res.data.data.message);
    } catch (error) {
      console.error('Unable to report community story:', error);
      showNotice(t('communityActionError'));
    }
  }

  async function handleReportComment(commentId) {
    try {
      const res = await api.post(`/hervoice/comments/${commentId}/report`);
      showNotice(res.data.data.message);
    } catch (error) {
      console.error('Unable to report community comment:', error);
      showNotice(t('communityActionError'));
    }
  }

  return (
    <PageLayout className="page-layout-community">
      <div className="hv-page">
        {toast && <div className="hv-toast" role="status" aria-live="polite">{toast}</div>}

        <section className="hv-hero">
          <div className="hv-hero-copy">
            <p className="hv-eyebrow">{t('hvTitle')}</p>
            <h1>{t('hvHeroHeading')}</h1>
            <p className="hv-tagline">{t('hvTagline')}</p>
            <p className="hv-hero-desc">{t('hvDesc')}</p>
            <div className="hv-hero-actions">
              <button className="btn-primary" onClick={openShareModal}>
                {t('shareStory')} <ArrowRight size={16} />
              </button>
              <ReadAloudButton text={`${t('hvHeroHeading')}. ${t('hvDesc')}`} />
            </div>
          </div>
          <div className="hv-hero-image-wrap">
            <img
              src={publicAsset('/images/hervoice-hero.jpg')}
              alt={t('hvHeroImageAlt')}
              className="hv-hero-image"
            />
          </div>
        </section>

        <section className="hv-feed-section" aria-labelledby="hv-feed-title">
          <div className="hv-feed-heading" id="hv-feed-top">
            <div>
              <p className="hv-eyebrow">{t('hvTitle')}</p>
              <h2 id="hv-feed-title">{t('hvFeedTitle')}</h2>
              <p>{t('hvFeedIntro')}</p>
            </div>
            <button className="btn-secondary" onClick={openShareModal}>
              {t('shareStory')} <ArrowRight size={15} />
            </button>
          </div>

          <div className="hv-tabs" aria-label={t('allPosts')}>
            {CATEGORIES.map(cat => (
              <button
                key={cat.value}
                className={`hv-tab ${activeCategory === cat.value ? 'active' : ''}`}
                aria-pressed={activeCategory === cat.value}
                onClick={() => { setActiveCategory(cat.value); setPage(1); }}
              >
                {t(cat.key)}
              </button>
            ))}
          </div>

          <div className="hv-main-layout">
            <div className="hv-posts-col">
              {loading ? (
                <div className="hv-feed-state"><div className="spinner" /></div>
              ) : feedError ? (
                <div className="card hv-feed-state" role="alert">
                  <p>{t('communityLoadError')}</p>
                  <button type="button" className="btn-secondary" onClick={() => fetchStories()}>
                    {t('learnTryAgain')}
                  </button>
                </div>
              ) : stories.length === 0 ? (
                <div className="card hv-feed-state">{t('noStoriesYet')}</div>
              ) : (
                <div className="hv-posts-grid">
                  {stories.map(story => (
                    <article key={story.storyId} className="card hv-post-card">
                      <div className="hv-post-header">
                        <div className="hv-post-author-info">
                          <div className="hv-avatar" aria-hidden="true">{story.authorDisplay[0]}</div>
                          <div>
                            <div className="hv-post-author">{story.authorDisplay}</div>
                            <time className="hv-post-time" dateTime={story.publishedAt}>
                              {formatTime(story.publishedAt, t)}
                            </time>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="hv-more-btn"
                          aria-label={t('reportStory')}
                          title={t('reportStory')}
                          onClick={() => handleReportStory(story.storyId)}
                        >
                          <Flag size={15} />
                        </button>
                      </div>

                      <div className="hv-post-badges">
                        {story.isSynthetic && <span className="badge badge-sample">{t('syntheticDemo')}</span>}
                        <span className="badge badge-purple">{t(CATEGORY_KEY_MAP[story.category] || 'others')}</span>
                      </div>

                      <h3 className="hv-post-title">{story.title}</h3>
                      <p className="hv-post-body">{story.excerpt}</p>

                      <div className="hv-post-actions">
                        <button
                          type="button"
                          className={`hv-action-btn ${story.likedByMe ? 'liked' : ''}`}
                          aria-pressed={story.likedByMe}
                          onClick={() => handleLike(story.storyId)}
                        >
                          <Heart size={15} fill={story.likedByMe ? 'currentColor' : 'none'} />
                          <span>{story.likes}</span>
                        </button>
                        <button
                          type="button"
                          className="hv-action-btn"
                          aria-label={t('supportiveReplies', { count: story.commentCount })}
                          onClick={() => openStoryReader(story.storyId)}
                        >
                          <MessageCircle size={15} />
                          <span>{story.commentCount}</span>
                        </button>
                        <ReadAloudButton compact text={`${story.title}. ${story.body || story.excerpt}`} />
                        <button
                          type="button"
                          className="hv-read-link"
                          onClick={() => openStoryReader(story.storyId)}
                        >
                          {t('readAndReply')} <ArrowRight size={15} />
                        </button>
                      </div>
                      {!story.commentsEnabled && (
                        <p className="hv-disabled-note"><Lock size={13} /> {t('commentsDisabled')}</p>
                      )}
                    </article>
                  ))}
                </div>
              )}

              {totalPages > 1 && !feedError && (
                <nav className="hv-pagination" aria-label={t('allPosts')}>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
                    <button
                      key={n}
                      type="button"
                      className={`hv-page-btn ${page === n ? 'active' : ''}`}
                      aria-current={page === n ? 'page' : undefined}
                      onClick={() => setPage(n)}
                    >
                      {n}
                    </button>
                  ))}
                </nav>
              )}
            </div>

            <aside className="hv-right-col">
              <section className="card hv-sharing-guide">
                <h2>{t('hvSharingGuide')}</h2>
                <div className="hv-guide-option">
                  <strong>{t('anonymous')}</strong>
                  <span>{t('anonymousDesc')}</span>
                </div>
                <div className="hv-guide-option">
                  <strong>{t('pseudonymous')}</strong>
                  <span>{t('pseudonymousDesc')}</span>
                </div>
                <p className="hv-guide-note"><Lock size={14} /> {t('hvChoiceNote')}</p>
              </section>

              <section className="card hv-ai-panel" aria-labelledby="hv-moderation-title">
                <div className="hv-moderation-header">
                  <h2 id="hv-moderation-title">{t('aiShieldTitle')}</h2>
                  <ShieldCheck size={18} aria-hidden="true" />
                </div>
                <p className="hv-moderation-desc">
                  {t('aiShieldDesc')} {aiEngine && <span className="hv-engine-label">{aiEngine}</span>}
                </p>
                <div className="hv-moderation-outcomes">
                  <div className="approved"><ShieldCheck size={15} /> {t('modPublished')}</div>
                  <div className="blocked"><ShieldAlert size={15} /> {t('modBlocked')}</div>
                  <div className="pending_review"><Lock size={15} /> {t('modHeld')}</div>
                </div>
                <div className="hv-activity-toggle">
                  <h3>{t('hvRecentDecisions')}</h3>
                  <button type="button" className="btn-ghost" onClick={() => setShowModPanel(value => !value)}>
                    {showModPanel ? t('hide') : t('show')}
                  </button>
                </div>
                {showModPanel && (
                  modLogError ? (
                    <p className="hv-moderation-error" role="alert">{t('hvModerationLoadError')}</p>
                  ) : (
                    <div className="hv-mod-list">
                      {modLogs.slice(0, 5).map(log => (
                        <div key={log.id} className={`hv-mod-row ${log.status}`}>
                          <span className={`badge ${log.status === 'approved' ? 'badge-green' : log.status === 'blocked' ? 'badge-red' : 'badge-yellow'}`}>
                            {log.status === 'approved' ? t('modPublished') : log.status === 'blocked' ? t('modBlocked') : t('modHeld')}
                          </span>
                          <span className="hv-mod-cat">{log.category}</span>
                          <time dateTime={log.timestamp}>{formatTime(log.timestamp, t)}</time>
                        </div>
                      ))}
                    </div>
                  )
                )}
              </section>
            </aside>
          </div>
        </section>

        <div className="hv-chat-widget">
          {showGuideChat && (
            <section
              className="card hv-guide-chat"
              id="hv-chat-panel"
              role="dialog"
              aria-modal="false"
              aria-labelledby="hv-chat-title"
            >
              <div className="hv-chat-heading">
                <Bot size={19} aria-hidden="true" />
                <div>
                  <h2 id="hv-chat-title">{t('hvChatTitle')}</h2>
                  <p>{t('hvChatIntro')}</p>
                </div>
                <button
                  type="button"
                  className="hv-chat-close"
                  aria-label={t('hvCloseChat')}
                  onClick={() => setShowGuideChat(false)}
                >
                  <X size={17} />
                </button>
              </div>
              <div className="hv-chat-prompts" role="group" aria-label={t('hvChatTitle')}>
                <button type="button" onClick={() => sendGuideMessage(t('hvChatWarningQuestion'), 'hvChatWarningReply')}>{t('hvChatWarningQuestion')}</button>
                <button type="button" onClick={() => sendGuideMessage(t('hvChatBoundaryQuestion'), 'hvChatBoundaryReply')}>{t('hvChatBoundaryQuestion')}</button>
                <button type="button" onClick={() => sendGuideMessage(t('hvChatFriendQuestion'), 'hvChatFriendReply')}>{t('hvChatFriendQuestion')}</button>
              </div>
              {guideMessages.length > 0 && (
                <div className="hv-chat-messages" role="log" aria-live="polite">
                  {guideMessages.map((message, index) => (
                    <p key={`${index}-${message.role}`} className={`hv-chat-message ${message.role}`}>{message.text}</p>
                  ))}
                </div>
              )}
              <form className="hv-chat-form" onSubmit={handleGuideSubmit}>
                <input
                  ref={guideInputRef}
                  value={guideInput}
                  maxLength={240}
                  onChange={e => setGuideInput(e.target.value)}
                  placeholder={t('hvChatPlaceholder')}
                  aria-label={t('hvChatPlaceholder')}
                />
                <button type="submit" className="hv-send-btn" aria-label={t('hvChatSend')} disabled={!guideInput.trim()}>
                  <ArrowRight size={16} />
                </button>
              </form>
              <p className="hv-chat-privacy">{t('hvChatPrivacy')}</p>
            </section>
          )}
          <button
            type="button"
            className="hv-chat-launcher"
            aria-haspopup="dialog"
            aria-expanded={showGuideChat}
            aria-controls="hv-chat-panel"
            onClick={() => setShowGuideChat(open => !open)}
          >
            {showGuideChat ? <X size={18} /> : <Bot size={19} />}
            <span>{showGuideChat ? t('hvCloseChat') : t('hvChatLauncher')}</span>
          </button>
        </div>

      {/* Story Reader & AI Comment Moderation Modal */}
      {selectedStory && (
        <div className="modal-overlay" onClick={() => setSelectedStory(null)}>
          <div className="modal-box hv-modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h2 style={{ marginBottom: 4 }}>{selectedStory.title}</h2>
                <div style={{ fontSize: 12.5, color: 'var(--gray-500)' }}>
                  {t('byAuthor', { author: selectedStory.authorDisplay })} · {formatTime(selectedStory.publishedAt, t)}
                </div>
              </div>
              <button className="modal-close" aria-label={t('close')} onClick={() => setSelectedStory(null)}><X size={18} /></button>
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
              <ReadAloudButton text={`${selectedStory.title}. ${selectedStory.body}`} />
              {selectedStory.isOwnStory && (
                <>
                  <button type="button" className="btn-secondary" style={{ padding: '6px 12px', fontSize: 12 }} onClick={() => handleToggleComments(selectedStory)}>
                    {selectedStory.commentsEnabled ? <Lock size={13} /> : <Unlock size={13} />}
                    <span>{selectedStory.commentsEnabled ? t('disableComments') : t('enableComments')}</span>
                  </button>
                  <button type="button" className="btn-ghost" style={{ color: 'var(--error)' }} onClick={() => handleDeleteStory(selectedStory.storyId)}>
                    <Trash2 size={14} /> {t('deleteBtn')}
                  </button>
                </>
              )}
            </div>

            <p style={{ fontSize: 15, color: 'var(--gray-700)', lineHeight: 1.75, marginBottom: 18 }}>
              {selectedStory.body}
            </p>

            {/* Comments list */}
            <div className="hv-modal-comments">
              <h3 className="hv-comments-title">
                {t('supportiveReplies', { count: storyComments.length })}
              </h3>

              {storyComments.length === 0 ? (
                <p style={{ fontSize: 13, color: 'var(--gray-500)', marginBottom: 12 }}>
                  {t('noRepliesYet')}
                </p>
              ) : (
                <div className="hv-comments-stack">
                  {storyComments.map(c => (
                    <div key={c.commentId} className="hv-comment-item">
                      <div className="hv-comment-top">
                        <strong>{c.authorDisplay}</strong>
                        <div className="hv-comment-top-right">
                          <span className="badge badge-green">{t('aiVerifiedSupportive')}</span>
                          <button
                            type="button"
                            className="hv-comment-report-btn"
                            title={t('reportComment')}
                            aria-label={t('reportComment')}
                            onClick={() => handleReportComment(c.commentId)}
                          >
                            <Flag size={12} />
                          </button>
                        </div>
                      </div>
                      <p>{c.body}</p>
                    </div>
                  ))}
                </div>
              )}

              {selectedStory.commentsEnabled ? (
                <div className="hv-modal-reply-box">
                  <label className="hv-demo-acknowledgement">
                    <input
                      type="checkbox"
                      checked={commentDemoAcknowledged}
                      onChange={e => setCommentDemoAcknowledged(e.target.checked)}
                    />
                    <span>{t('hvDemoReplyAck')}</span>
                  </label>
                  <div className="hv-demo-pills">
                    <button
                      type="button"
                      className="hv-demo-pill supportive"
                      onClick={() => handleModalComment(t('demoSupportivePayload'))}
                      disabled={submittingComment || !commentDemoAcknowledged}
                    >
                      ✨ {t('trySupportiveDemo')}
                    </button>
                    <button
                      type="button"
                      className="hv-demo-pill harmful"
                      onClick={() => handleModalComment(t('demoHarassPayload'))}
                      disabled={submittingComment || !commentDemoAcknowledged}
                    >
                      🛡️ {t('tryHarassDemo')}
                    </button>
                  </div>

                  <p className="hv-demo-note">{t('hvCommentDemoNote')}</p>
                  <div className="hv-comment-box">
                    <input
                      placeholder={t('addSupportiveComment')}
                      value={commentInput}
                      maxLength={500}
                      disabled={!commentDemoAcknowledged}
                      onChange={e => setCommentInput(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleModalComment()}
                    />
                    <button
                      type="button"
                      className="hv-send-btn"
                      onClick={() => handleModalComment()}
                      aria-label={t('hvSendComment')}
                      disabled={submittingComment || !commentDemoAcknowledged || !commentInput.trim()}
                    >
                      <ArrowRight size={16} />
                    </button>
                  </div>

                  {commentFeedback && (
                    <div className={`hv-inline-mod-alert ${commentFeedback.status}`} style={{ marginTop: 10 }}>
                      {['blocked', 'error'].includes(commentFeedback.status)
                        ? <ShieldAlert size={16} />
                        : <ShieldCheck size={16} />}
                      <div>
                        <strong>
                          {commentFeedback.status === 'error'
                            ? t('commentErrorMsg')
                            : commentFeedback.status === 'blocked'
                            ? t('modBlockedHeading')
                            : commentFeedback.status === 'approved'
                            ? t('modApprovedHeading')
                            : t('modHeldHeading')}
                        </strong>
                        <div>{commentFeedback.moderationNote}</div>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="disclaimer-box">🔒 {t('commentsDisabled')}</div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Share Story Modal */}
      {showShareModal && (
        <div className="modal-overlay" onClick={() => { setShowShareModal(false); setShareResult(null); setShareError(''); setShareSafetyFeedback(null); }}>
          <div className="modal-box hv-modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{t('shareYourStory')}</h2>
              <button className="modal-close" aria-label={t('close')} onClick={() => { setShowShareModal(false); setShareResult(null); setShareSafetyFeedback(null); }}><X size={18} /></button>
            </div>
            {shareResult ? (
              <div className="share-success">
                <div style={{ fontSize: 48, textAlign: 'center', marginBottom: 10 }}>💜</div>
                <h3>{t('thankYouSharing')}</h3>
                <p style={{ marginBottom: 12 }}>{t('storyReceived')}</p>
                <div className="disclaimer-box" style={{ textAlign: 'left', marginBottom: 16 }}>
                  {shareResult.displayNotice}
                </div>
                <button
                  className="btn-primary"
                  style={{ width: '100%' }}
                  onClick={() => {
                    const id = shareResult.storyId;
                    setShowShareModal(false);
                    setShareResult(null);
                    if (id) openStoryReader(id);
                  }}
                >
                  {t('viewStoryComments')}
                </button>
              </div>
            ) : (
              <form onSubmit={handleShareSubmit}>
                <div className="hv-modal-banner">{t('hvModalBanner')}</div>
                <div className="hv-safety-demo-note"><ShieldCheck size={15} /> {t('hvStorySafetyNote')}</div>
                <div className="form-group">
                  <label className="form-label" htmlFor="hv-story-title">{t('storyTitle')}</label>
                  <input
                    id="hv-story-title"
                    placeholder={t('storyTitlePlaceholder')}
                    value={shareForm.title}
                    maxLength={120}
                    onChange={e => { setShareSafetyFeedback(null); setShareForm(f => ({ ...f, title: e.target.value })); }}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="hv-story-category">{t('categoryLabel')}</label>
                  <select
                    id="hv-story-category"
                    value={shareForm.category}
                    onChange={e => setShareForm(f => ({ ...f, category: e.target.value }))}
                  >
                    {CATEGORIES.filter(c => c.value !== 'All Posts').map(c => (
                      <option key={c.value} value={c.value}>{t(c.key)}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="hv-story-body">{t('storyBody')}</label>
                  <textarea
                    id="hv-story-body"
                    rows={4}
                    placeholder={t('shareFreelyPlaceholder')}
                    value={shareForm.body}
                    maxLength={5000}
                    onChange={e => { setShareSafetyFeedback(null); setShareForm(f => ({ ...f, body: e.target.value })); }}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">{t('howNameAppear')}</label>
                  <div className="display-options">
                    {[
                      { v: 'anonymous', label: t('anonymous'), desc: t('anonymousDesc') },
                      { v: 'pseudonymous', label: t('pseudonymous'), desc: t('pseudonymousDesc') },
                    ].map(opt => (
                      <label key={opt.v} className={`display-option ${shareForm.displayOption === opt.v ? 'selected' : ''}`}>
                        <input
                          type="radio"
                          name="displayOption"
                          value={opt.v}
                          checked={shareForm.displayOption === opt.v}
                          onChange={() => setShareForm(f => ({ ...f, displayOption: opt.v }))}
                        />
                        <div>
                          <strong>{opt.label}</strong>
                          <span>{opt.desc}</span>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
                {shareForm.displayOption === 'pseudonymous' && (
                  <div className="form-group">
                    <label className="form-label" htmlFor="hv-display-name">{t('pseudonymous')}</label>
                    <input
                      id="hv-display-name"
                      placeholder={t('pseudonymousDesc')}
                      value={shareForm.displayName}
                      maxLength={50}
                      onChange={e => setShareForm(f => ({ ...f, displayName: e.target.value }))}
                      required
                    />
                  </div>
                )}
                <label className="hv-form-toggle">
                  <input
                    type="checkbox"
                    checked={shareForm.commentsEnabled}
                    onChange={e => setShareForm(f => ({ ...f, commentsEnabled: e.target.checked }))}
                  />
                  <span>{t('hvAllowComments')}</span>
                </label>
                <div className="disclaimer-box" style={{ marginBottom: 14 }}>
                  {t('anonymousNotice')}
                </div>
                <label className="hv-demo-acknowledgement">
                  <input
                    type="checkbox"
                    checked={shareForm.syntheticAcknowledged}
                    onChange={e => setShareForm(f => ({ ...f, syntheticAcknowledged: e.target.checked }))}
                    required
                  />
                  <span>{t('hvSyntheticAck')}</span>
                </label>
                {shareSafetyFeedback && (
                  <div className={`hv-inline-mod-alert ${shareSafetyFeedback.status}`} role="alert">
                    <ShieldAlert size={16} />
                    <div>
                      <strong>{shareSafetyFeedback.status === 'blocked' ? t('hvStoryBlockedHeading') : t('hvStoryHeldHeading')}</strong>
                      <div>{shareSafetyFeedback.moderationNote}</div>
                    </div>
                  </div>
                )}
                {shareError && <div className="form-error" style={{ marginBottom: 12 }}>{shareError}</div>}
                <button type="submit" className="btn-primary" style={{ width: '100%', padding: 13 }} disabled={shareLoading}>
                  {shareLoading ? t('submitting') : t('submitStory')}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
      </div>
    </PageLayout>
  );
}

function formatTime(iso, t) {
  if (!iso) return '';
  const diff = Math.max(0, Date.now() - new Date(iso).getTime());
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return t('timeMinsAgo', { n: Math.max(1, mins) });
  const h = Math.floor(mins / 60);
  if (h < 24) return t('timeHoursAgo', { n: h });
  const d = Math.floor(h / 24);
  return t('timeDaysAgo', { n: d });
}
