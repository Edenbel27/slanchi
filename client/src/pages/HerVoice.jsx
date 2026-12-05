import { useState, useEffect } from 'react';
import {
  Heart, MessageCircle, Share2, PenSquare, HelpCircle, BookOpen,
  ArrowRight, X, ShieldCheck, ShieldAlert, Trash2, Lock, Unlock, Flag,
} from 'lucide-react';
import api from '../services/api';
import Sidebar from '../components/layout/Sidebar';
import PageLayout from '../components/layout/PageLayout';
import ReadAloudButton from '../components/ui/ReadAloudButton';
import { useLang } from '../context/LanguageContext';
import './HerVoice.css';

const CATEGORIES = [
  { value: 'All Posts', key: 'allPosts', icon: '⚡' },
  { value: 'Relationships', key: 'relationships', icon: '💜' },
  { value: 'Mental Health', key: 'mentalHealth', icon: '🧠' },
  { value: 'Life & School', key: 'lifeSchool', icon: '🎓' },
  { value: 'Safety', key: 'safety', icon: '🛡️' },
  { value: 'Others', key: 'others', icon: '✨' },
];

const CATEGORY_KEY_MAP = {
  'All Posts': 'allPosts',
  'Relationships': 'relationships',
  'Mental Health': 'mentalHealth',
  'Life & School': 'lifeSchool',
  'Safety': 'safety',
  'Others': 'others',
};

export default function HerVoice() {
  const { t, lang } = useLang();
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All Posts');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [selectedStory, setSelectedStory] = useState(null);
  const [storyComments, setStoryComments] = useState([]);
  const [commentInput, setCommentInput] = useState('');
  const [commentFeedback, setCommentFeedback] = useState(null);
  const [submittingComment, setSubmittingComment] = useState(false);

  const [inlineComments, setInlineComments] = useState({});
  const [inlineFeedback, setInlineFeedback] = useState({});

  const [modLogs, setModLogs] = useState([]);
  const [aiEngine, setAiEngine] = useState('');
  const [showModPanel, setShowModPanel] = useState(true);

  const [showShareModal, setShowShareModal] = useState(false);
  const [shareForm, setShareForm] = useState({
    title: '',
    body: '',
    category: 'Mental Health',
    displayOption: 'anonymous',
    commentsEnabled: true,
  });
  const [shareError, setShareError] = useState('');
  const [shareLoading, setShareLoading] = useState(false);
  const [shareResult, setShareResult] = useState(null);
  const [toast, setToast] = useState('');

  const SIDEBAR_LINKS = [
    { key: 'feed', label: t('allPosts'), icon: '👥' },
    { key: 'anon', label: t('joinCommunity'), icon: '💜' },
    { key: 'ai', label: t('aiShieldTitle'), icon: '🛡️' },
    { key: 'share', label: t('shareStory'), icon: '⭐' },
  ];

  async function fetchStories(cat = activeCategory, pg = page) {
    setLoading(true);
    try {
      const res = await api.get('/hervoice/stories', { params: { category: cat, page: pg, limit: 4 } });
      setStories(res.data.data.stories || []);
      setTotalPages(res.data.data.pagination?.totalPages || 1);
    } catch {}
    finally { setLoading(false); }
  }

  async function fetchModLog() {
    try {
      const res = await api.get('/hervoice/moderation-log');
      setModLogs(res.data.data.logs || []);
      setAiEngine(res.data.data.aiEngine || '');
    } catch {}
  }

  useEffect(() => {
    fetchStories(activeCategory, page);
  }, [activeCategory, page, lang]);

  useEffect(() => {
    fetchModLog();
  }, [lang]);

  function showNotice(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  }

  async function openStoryReader(storyId) {
    setCommentFeedback(null);
    setCommentInput('');
    try {
      const res = await api.get(`/hervoice/stories/${storyId}`);
      setSelectedStory(res.data.data);
      setStoryComments(res.data.data.comments || []);
    } catch {}
  }

  async function handleLike(storyId, e) {
    e?.stopPropagation();
    try {
      const res = await api.post(`/hervoice/stories/${storyId}/like`);
      const { likes, likedByMe } = res.data.data;
      setStories(prev => prev.map(s => (s.storyId === storyId ? { ...s, likes, likedByMe } : s)));
      if (selectedStory?.storyId === storyId) {
        setSelectedStory(prev => ({ ...prev, likes, likedByMe }));
      }
    } catch {}
  }

  async function handleInlineComment(storyId) {
    const body = inlineComments[storyId]?.trim();
    if (!body) return;
    try {
      const res = await api.post(`/hervoice/stories/${storyId}/comments`, { body });
      const data = res.data.data;
      setInlineComments(c => ({ ...c, [storyId]: '' }));
      setInlineFeedback(f => ({ ...f, [storyId]: data }));
      if (data.status === 'approved') {
        setStories(prev => prev.map(s => (s.storyId === storyId ? { ...s, commentCount: s.commentCount + 1 } : s)));
      }
      fetchModLog();
    } catch {}
  }

  async function handleModalComment(textOverride) {
    const body = (textOverride ?? commentInput).trim();
    if (!body || !selectedStory) return;
    setSubmittingComment(true);
    setCommentFeedback(null);
    try {
      const res = await api.post(`/hervoice/stories/${selectedStory.storyId}/comments`, { body });
      const data = res.data.data;
      setCommentFeedback(data);
      if (data.status === 'approved' && data.comment) {
        setStoryComments(prev => [...prev, data.comment]);
        setStories(prev => prev.map(s => (s.storyId === selectedStory.storyId ? { ...s, commentCount: s.commentCount + 1 } : s)));
      }
      if (!textOverride) setCommentInput('');
      fetchModLog();
    } catch (err) {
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
    setShareLoading(true);
    try {
      const res = await api.post('/hervoice/stories', shareForm);
      setShareResult(res.data.data);
      setShareForm({ title: '', body: '', category: 'Mental Health', displayOption: 'anonymous', commentsEnabled: true });
      setActiveCategory('All Posts');
      setPage(1);
      fetchStories('All Posts', 1);
    } catch (err) {
      setShareError(err.response?.data?.error?.message || t('storyErrorMsg'));
    } finally { setShareLoading(false); }
  }

  async function handleToggleComments(story) {
    try {
      const res = await api.patch(`/hervoice/stories/${story.storyId}`, {
        commentsEnabled: !story.commentsEnabled,
      });
      setSelectedStory(prev => ({ ...prev, commentsEnabled: res.data.data.commentsEnabled }));
      setStories(prev => prev.map(s => (s.storyId === story.storyId ? { ...s, commentsEnabled: res.data.data.commentsEnabled } : s)));
      showNotice(res.data.data.commentsEnabled ? t('commentsEnabledMsg') : t('commentsDisabledMsg'));
    } catch {}
  }

  async function handleDeleteStory(storyId) {
    try {
      await api.delete(`/hervoice/stories/${storyId}`);
      setSelectedStory(null);
      fetchStories(activeCategory, page);
      showNotice(t('storyDeletedMsg'));
    } catch {}
  }

  async function handleReportStory(storyId) {
    try {
      const res = await api.post(`/hervoice/stories/${storyId}/report`);
      showNotice(res.data.data.message);
    } catch {}
  }

  async function handleReportComment(commentId, e) {
    e?.stopPropagation();
    try {
      const res = await api.post(`/hervoice/comments/${commentId}/report`);
      showNotice(res.data.data.message);
    } catch {}
  }

  function handleSidebarAction(key) {
    if (key === 'share' || key === 'anon') {
      setShowShareModal(true);
    } else if (key === 'ai') {
      setShowModPanel(true);
      document.getElementById('hv-ai-panel')?.scrollIntoView({ behavior: 'smooth' });
    } else {
      document.getElementById('hv-feed-top')?.scrollIntoView({ behavior: 'smooth' });
    }
  }

  return (
    <PageLayout
      sidebar={
        <Sidebar
          title={t('hvTitle')}
          subtitle={t('hvSidebarSub')}
          links={SIDEBAR_LINKS}
          onSelect={handleSidebarAction}
          bottomNote={t('notAloneCta')}
        />
      }
    >
      {toast && <div className="hv-toast">{toast}</div>}

      {/* Hero matching photo_4 */}
      <div className="hero-banner hv-hero">
        <div className="hero-content">
          <h1 className="hero-title">{t('hvTitle')}</h1>
          <p className="hero-subtitle">{t('hvTagline')}</p>
          <p className="hero-desc">{t('hvDesc')}</p>
          <div className="hero-actions">
            <button className="btn-primary" onClick={() => setShowShareModal(true)}>
              {t('joinCommunity')} <ArrowRight size={16} />
            </button>
            <ReadAloudButton text={`${t('hvTitle')}. ${t('hvDesc')}`} />
          </div>
        </div>
        <span className="hero-handwritten-tag">{t('hvTagline')}</span>
        <img
          src="/images/hervoice-hero.jpg"
          alt="Woman resting peacefully in warm light"
          className="hero-banner-photo"
        />
      </div>

      {/* Synthetic Demonstration Banner (SRS NFR-3.2) */}
      <div className="synthetic-banner">
        <span>🛡️</span>
        <span>{t('hvSyntheticBanner')}</span>
      </div>

      {/* Compose box */}
      <div className="card hv-compose">
        <div className="hv-compose-avatar">🌸</div>
        <button className="hv-compose-input" onClick={() => setShowShareModal(true)}>
          {t('shareThoughts')}
        </button>
        <button className="btn-primary hv-compose-btn" onClick={() => setShowShareModal(true)}>
          {t('shareStory')}
        </button>
      </div>

      {/* Category tabs */}
      <div id="hv-feed-top" className="hv-tabs">
        {CATEGORIES.map(cat => (
          <button
            key={cat.value}
            className={`hv-tab ${activeCategory === cat.value ? 'active' : ''}`}
            onClick={() => { setActiveCategory(cat.value); setPage(1); }}
          >
            <span>{cat.icon}</span>
            <span>{t(cat.key)}</span>
          </button>
        ))}
      </div>

      {/* Main 2-col layout */}
      <div className="hv-main-layout">
        {/* Stories feed */}
        <div className="hv-posts-col">
          {loading ? (
            <div className="spinner" />
          ) : stories.length === 0 ? (
            <div className="card" style={{ padding: 28, textAlign: 'center', color: 'var(--gray-500)' }}>
              {t('noStoriesYet')}
            </div>
          ) : (
            <div className="hv-posts-grid">
              {stories.map(story => {
                const fb = inlineFeedback[story.storyId];
                return (
                  <div
                    key={story.storyId}
                    className="card hv-post-card"
                    onClick={() => openStoryReader(story.storyId)}
                  >
                    <div className="hv-post-header">
                      <div className="hv-post-author-info">
                        <div className="hv-avatar">{story.authorDisplay[0]}</div>
                        <div>
                          <div className="hv-post-author">{story.authorDisplay}</div>
                          <div className="hv-post-time">{formatTime(story.publishedAt, t)}</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        className="hv-more-btn"
                        title={t('reportStory')}
                        onClick={(e) => { e.stopPropagation(); handleReportStory(story.storyId); }}
                      >
                        <Flag size={14} />
                      </button>
                    </div>

                    <div className="hv-post-title">{story.title}</div>
                    <p className="hv-post-body">{story.excerpt}</p>

                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
                      {story.isSynthetic && <span className="badge badge-sample">{t('syntheticDemo')}</span>}
                      <span className="badge badge-purple">{t(CATEGORY_KEY_MAP[story.category] || 'others')}</span>
                    </div>

                    <div className="hv-post-actions" onClick={e => e.stopPropagation()}>
                      <button
                        type="button"
                        className={`hv-action-btn ${story.likedByMe ? 'liked' : ''}`}
                        onClick={(e) => handleLike(story.storyId, e)}
                      >
                        <Heart size={15} fill={story.likedByMe ? '#EC4899' : 'none'} color={story.likedByMe ? '#EC4899' : 'currentColor'} />
                        <span>{story.likes}</span>
                      </button>
                      <button type="button" className="hv-action-btn" onClick={() => openStoryReader(story.storyId)}>
                        <MessageCircle size={15} />
                        <span>{story.commentCount}</span>
                      </button>
                      <button type="button" className="hv-action-btn" onClick={() => openStoryReader(story.storyId)}>
                        <Share2 size={15} />
                        <span>{t('readAndReply')}</span>
                      </button>
                      <ReadAloudButton compact text={`${story.title}. ${story.body || story.excerpt}`} />
                    </div>

                    {story.commentsEnabled ? (
                      <div className="hv-comment-box" onClick={e => e.stopPropagation()}>
                        <input
                          placeholder={t('addSupportiveComment')}
                          value={inlineComments[story.storyId] || ''}
                          onChange={e => setInlineComments(c => ({ ...c, [story.storyId]: e.target.value }))}
                          onKeyDown={e => e.key === 'Enter' && handleInlineComment(story.storyId)}
                        />
                        <button
                          type="button"
                          className="hv-send-btn"
                          onClick={() => handleInlineComment(story.storyId)}
                          aria-label="Send comment"
                        >➤</button>
                      </div>
                    ) : (
                      <div className="hv-disabled-note">🔒 {t('commentsDisabled')}</div>
                    )}

                    {fb && (
                      <div
                        className={`hv-inline-mod-alert ${fb.status}`}
                        onClick={e => e.stopPropagation()}
                      >
                        {fb.status === 'blocked' ? <ShieldAlert size={14} /> : <ShieldCheck size={14} />}
                        <span>{fb.moderationNote}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="hv-pagination">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
                <button
                  key={n}
                  type="button"
                  className={`hv-page-btn ${page === n ? 'active' : ''}`}
                  onClick={() => setPage(n)}
                >
                  {n}
                </button>
              ))}
            </div>
          )}

          {/* AI Safety Shield Live Moderation Log (Pitch Script 1:53) */}
          <div id="hv-ai-panel" className="card hv-ai-panel">
            <div className="section-header" style={{ marginBottom: 8 }}>
              <div className="section-title" style={{ fontSize: 16 }}>
                <span>{t('aiShieldTitle')}</span>
              </div>
              <button type="button" className="btn-ghost" onClick={() => setShowModPanel(s => !s)}>
                {showModPanel ? t('hide') : t('show')}
              </button>
            </div>
            <p style={{ fontSize: 13, color: 'var(--gray-700)', marginBottom: 12 }}>
              {t('aiShieldDesc')} {aiEngine && <strong>({aiEngine})</strong>}
            </p>
            {showModPanel && (
              <div className="hv-mod-list">
                {modLogs.slice(0, 5).map(log => (
                  <div key={log.id} className={`hv-mod-row ${log.status}`}>
                    <div className="hv-mod-badge-row">
                      <span className={`badge ${log.status === 'approved' ? 'badge-green' : log.status === 'blocked' ? 'badge-red' : 'badge-yellow'}`}>
                        {log.status === 'approved' ? t('modPublished') : log.status === 'blocked' ? t('modBlocked') : t('modHeld')}
                      </span>
                      <span className="hv-mod-cat">{log.categoryLabel || log.category}</span>
                    </div>
                    <div className="hv-mod-preview">"{log.preview}"</div>
                    <div className="hv-mod-reason">{log.reason}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right sidebar matching photo_4 */}
        <div className="hv-right-col">
          <div className="card hv-quick-actions">
            <div className="hv-qa-title">{t('quickActions')}</div>
            <button className="hv-qa-btn" onClick={() => setShowShareModal(true)}><PenSquare size={15} /> {t('writePost')}</button>
            <button className="hv-qa-btn" onClick={() => { setShareForm(f => ({ ...f, category: 'Relationships' })); setShowShareModal(true); }}>
              <HelpCircle size={15} /> {t('askQuestion')}
            </button>
            <button className="hv-qa-btn" onClick={() => setShowShareModal(true)}><BookOpen size={15} /> {t('shareYourStory')}</button>
          </div>

          <div className="card hv-community-stats">
            <div className="hv-cs-title">{t('ourCommunity')}</div>
            <div className="hv-cs-number">12.5K+</div>
            <div className="hv-cs-label">{t('communityDesc')}</div>
            <div className="hv-cs-avatars">
              {['🌸', '💜', '🌺', '🌟', '✨'].map((e, i) => (
                <span key={i} className="hv-cs-avatar">{e}</span>
              ))}
              <span className="hv-cs-more">+1K</span>
            </div>
          </div>

          <div className="card hv-join-cta">
            <div style={{ fontSize: 24 }}>💜</div>
            <p>{t('notAloneCta')}</p>
            <button className="btn-primary" style={{ width: '100%', marginTop: 12 }} onClick={() => setShowShareModal(true)}>
              {t('joinCommunity')}
            </button>
          </div>
        </div>
      </div>

      {/* Story Reader & AI Comment Moderation Modal */}
      {selectedStory && (
        <div className="modal-overlay" onClick={() => setSelectedStory(null)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h2 style={{ marginBottom: 4 }}>{selectedStory.title}</h2>
                <div style={{ fontSize: 12.5, color: 'var(--gray-500)' }}>
                  {t('byAuthor', { author: selectedStory.authorDisplay })} · {formatTime(selectedStory.publishedAt, t)}
                </div>
              </div>
              <button className="modal-close" onClick={() => setSelectedStory(null)}><X size={18} /></button>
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
              <h3 style={{ fontSize: 15, fontWeight: 800, color: 'var(--purple-900)', marginBottom: 10 }}>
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
                            onClick={(e) => handleReportComment(c.commentId, e)}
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
                  <div className="hv-demo-pills">
                    <button
                      type="button"
                      className="hv-demo-pill supportive"
                      onClick={() => handleModalComment(t('demoSupportivePayload'))}
                      disabled={submittingComment}
                    >
                      ✨ {t('trySupportiveDemo')}
                    </button>
                    <button
                      type="button"
                      className="hv-demo-pill harmful"
                      onClick={() => handleModalComment(t('demoHarassPayload'))}
                      disabled={submittingComment}
                    >
                      🛡️ {t('tryHarassDemo')}
                    </button>
                  </div>

                  <div className="hv-comment-box" style={{ marginTop: 10 }}>
                    <input
                      placeholder={t('addSupportiveComment')}
                      value={commentInput}
                      onChange={e => setCommentInput(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleModalComment()}
                    />
                    <button
                      type="button"
                      className="hv-send-btn"
                      onClick={() => handleModalComment()}
                      disabled={submittingComment}
                    >➤</button>
                  </div>

                  {commentFeedback && (
                    <div className={`hv-inline-mod-alert ${commentFeedback.status}`} style={{ marginTop: 10 }}>
                      {commentFeedback.status === 'blocked' ? <ShieldAlert size={16} /> : <ShieldCheck size={16} />}
                      <div>
                        <strong>
                          {commentFeedback.status === 'blocked'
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
        <div className="modal-overlay" onClick={() => { setShowShareModal(false); setShareResult(null); setShareError(''); }}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{t('shareYourStory')}</h2>
              <button className="modal-close" onClick={() => { setShowShareModal(false); setShareResult(null); }}><X size={18} /></button>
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
                <div className="synthetic-banner">{t('hvModalBanner')}</div>
                <div className="form-group">
                  <label className="form-label">{t('storyTitle')}</label>
                  <input
                    placeholder={t('storyTitlePlaceholder')}
                    value={shareForm.title}
                    onChange={e => setShareForm(f => ({ ...f, title: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">{t('categoryLabel')}</label>
                  <select
                    value={shareForm.category}
                    onChange={e => setShareForm(f => ({ ...f, category: e.target.value }))}
                  >
                    {CATEGORIES.filter(c => c.value !== 'All Posts').map(c => (
                      <option key={c.value} value={c.value}>{t(c.key)}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">{t('storyBody')}</label>
                  <textarea
                    rows={4}
                    placeholder={t('shareFreelyPlaceholder')}
                    value={shareForm.body}
                    onChange={e => setShareForm(f => ({ ...f, body: e.target.value }))}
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
                <div className="disclaimer-box" style={{ marginBottom: 14 }}>
                  {t('anonymousNotice')}
                </div>
                {shareError && <div className="form-error" style={{ marginBottom: 12 }}>{shareError}</div>}
                <button type="submit" className="btn-primary" style={{ width: '100%', padding: 13 }} disabled={shareLoading}>
                  {shareLoading ? '…' : t('submitStory')}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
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
