import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Plus,
  Edit2,
  Trash2,
  Eye,
  Check,
  X,
  Clock,
  Tag,
  AlertCircle,
  FileCheck,
  Calendar,
} from 'lucide-react';
import { Article, ArticleInput } from '../../types';
import {
  fetchAllArticles,
  createNewArticle,
  updateArticle,
  deleteArticle,
} from '../../services/articleService';
import { ARTICLE_CATEGORIES, DOCTOR_INFO } from '../../lib/constants';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const AdminArticlesPage: React.FC = () => {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingArticleId, setEditingArticleId] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState<ArticleInput>({
    title: '',
    slug: '',
    category: ARTICLE_CATEGORIES[1],
    read_time: '4 min read',
    excerpt: '',
    content: '',
    author_name: `${DOCTOR_INFO.name}, ${DOCTOR_INFO.qualification}`,
    cover_image: '',
    is_published: true,
  });

  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    document.title = 'Manage Health Articles | Doctor Admin';
    loadArticles();
  }, []);

  const loadArticles = async () => {
    setLoading(true);
    const res = await fetchAllArticles();
    setArticles(res.data);
    setLoading(false);
  };

  const openCreateModal = () => {
    setEditingArticleId(null);
    setFormData({
      title: '',
      slug: '',
      category: ARTICLE_CATEGORIES[1],
      read_time: '4 min read',
      excerpt: '',
      content: '',
      author_name: `${DOCTOR_INFO.name}, ${DOCTOR_INFO.qualification}`,
      cover_image: '',
      is_published: true,
    });
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (art: Article) => {
    setEditingArticleId(art.id);
    setFormData({
      title: art.title,
      slug: art.slug,
      category: art.category,
      read_time: art.read_time,
      excerpt: art.excerpt,
      content: art.content,
      author_name: art.author_name,
      cover_image: art.cover_image || '',
      is_published: art.is_published,
    });
    setFormError(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!formData.title.trim()) {
      setFormError('Article title is required.');
      return;
    }
    if (!formData.excerpt.trim()) {
      setFormError('Article summary/excerpt is required.');
      return;
    }
    if (!formData.content.trim()) {
      setFormError('Article content is required.');
      return;
    }

    setSubmitting(true);
    try {
      if (editingArticleId) {
        const res = await updateArticle(editingArticleId, formData);
        if (!res.success) throw new Error(res.error);
      } else {
        const res = await createNewArticle(formData);
        if (!res.success) throw new Error(res.error);
      }
      setModalOpen(false);
      await loadArticles();
    } catch (err: any) {
      setFormError(err.message || 'Failed to save article.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTogglePublish = async (art: Article) => {
    await updateArticle(art.id, { is_published: !art.is_published });
    await loadArticles();
  };

  const handleDelete = async (id: string, title: string) => {
    if (window.confirm(`Are you sure you want to delete the article "${title}"?`)) {
      await deleteArticle(id);
      await loadArticles();
    }
  };

  return (
    <div style={{ maxWidth: '1200px' }}>
      {/* Header */}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', color: 'var(--navy-900)' }}>Medical Education Articles</h1>
          <p style={{ color: 'var(--navy-600)', fontSize: '0.95rem' }}>
            Publish, edit, and categorize educational content for patients across Nepal.
          </p>
        </div>

        <button type="button" onClick={openCreateModal} className="btn btn-primary btn-sm">
          <Plus size={16} />
          <span>Create New Article</span>
        </button>
      </div>

      {/* Article List Table */}
      {loading ? (
        <LoadingSpinner message="Loading articles..." />
      ) : articles.length === 0 ? (
        <div className="card" style={{ padding: '3.5rem 2rem', textAlign: 'center' }}>
          <BookOpen size={48} color="var(--navy-300)" style={{ margin: '0 auto 1rem auto' }} />
          <h3 style={{ marginBottom: '0.5rem' }}>No articles yet</h3>
          <p style={{ color: 'var(--navy-600)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
            Start sharing verified health knowledge by writing your first article.
          </p>
          <button type="button" onClick={openCreateModal} className="btn btn-primary">
            Create First Article
          </button>
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--navy-50)', borderBottom: '1px solid var(--navy-200)', color: 'var(--navy-700)' }}>
                  <th style={{ padding: '0.85rem 1.25rem', fontWeight: 600 }}>Article Title</th>
                  <th style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>Category</th>
                  <th style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>Read Time</th>
                  <th style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>Status</th>
                  <th style={{ padding: '0.85rem 1.25rem', fontWeight: 600, textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {articles.map((art) => (
                  <tr key={art.id} style={{ borderBottom: '1px solid var(--navy-100)' }}>
                    <td style={{ padding: '1rem 1.25rem', maxWidth: '350px' }}>
                      <div style={{ fontWeight: 700, color: 'var(--navy-900)', lineHeight: 1.35 }}>
                        {art.title}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--navy-500)', marginTop: '0.25rem' }}>
                        Slug: <code>{art.slug}</code>
                      </div>
                    </td>
                    <td style={{ padding: '1rem 1rem' }}>
                      <span className="badge badge-blue">{art.category}</span>
                    </td>
                    <td style={{ padding: '1rem 1rem', color: 'var(--navy-600)' }}>
                      {art.read_time}
                    </td>
                    <td style={{ padding: '1rem 1rem' }}>
                      <button
                        type="button"
                        onClick={() => handleTogglePublish(art)}
                        style={{
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          padding: 0,
                        }}
                        title="Click to toggle publish status"
                      >
                        <span
                          className={`badge ${art.is_published ? 'badge-completed' : 'badge-pending'}`}
                        >
                          {art.is_published ? 'Published' : 'Draft'}
                        </span>
                      </button>
                    </td>
                    <td style={{ padding: '1rem 1.25rem', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                        <button
                          type="button"
                          onClick={() => openEditModal(art)}
                          className="btn btn-secondary btn-sm"
                          title="Edit Article"
                        >
                          <Edit2 size={15} />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(art.id, art.title)}
                          className="btn btn-secondary btn-sm"
                          style={{ color: '#dc2626' }}
                          title="Delete Article"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create / Edit Article Modal */}
      {modalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.6)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1100,
            padding: '1rem',
          }}
          onClick={() => setModalOpen(false)}
        >
          <div
            className="card"
            style={{
              width: '100%',
              maxWidth: '680px',
              backgroundColor: '#ffffff',
              padding: '2rem',
              maxHeight: '92vh',
              overflowY: 'auto',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.4rem', color: 'var(--navy-900)' }}>
                {editingArticleId ? 'Edit Medical Article' : 'Write New Medical Article'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--navy-400)' }}
              >
                <X size={22} />
              </button>
            </div>

            {formError && (
              <div className="alert alert-error" style={{ marginBottom: '1.25rem' }}>
                <AlertCircle size={18} />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              {/* Title */}
              <div className="form-group">
                <label htmlFor="art_title" className="form-label">
                  Article Title <span className="required">*</span>
                </label>
                <input
                  id="art_title"
                  type="text"
                  className="form-input"
                  placeholder="e.g. Hypertension Prevention in Everyday Life"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>

              {/* Category & Read Time Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label htmlFor="art_category" className="form-label">
                    Category <span className="required">*</span>
                  </label>
                  <select
                    id="art_category"
                    className="form-select"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    {ARTICLE_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="art_read_time" className="form-label">
                    Estimated Reading Time
                  </label>
                  <input
                    id="art_read_time"
                    type="text"
                    className="form-input"
                    placeholder="e.g. 4 min read"
                    value={formData.read_time}
                    onChange={(e) => setFormData({ ...formData, read_time: e.target.value })}
                  />
                </div>
              </div>

              {/* Excerpt */}
              <div className="form-group">
                <label htmlFor="art_excerpt" className="form-label">
                  Summary / Excerpt <span className="required">*</span>
                </label>
                <textarea
                  id="art_excerpt"
                  rows={2}
                  className="form-textarea"
                  placeholder="A concise 1-2 sentence overview of what the patient will learn..."
                  value={formData.excerpt}
                  onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                  required
                />
              </div>

              {/* Content */}
              <div className="form-group">
                <label htmlFor="art_content" className="form-label">
                  Article Body (Markdown supported) <span className="required">*</span>
                </label>
                <textarea
                  id="art_content"
                  rows={10}
                  className="form-textarea"
                  placeholder="Write the full content. Use ### for subheadings, - for bullet points, and > for quotes."
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  required
                />
                <span className="form-hint">
                  Supports markdown headings (<code>### Heading</code>), bullet lists, and quotes (<code>&gt; Quote</code>).
                </span>
              </div>

              {/* Publishing Status */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.75rem' }}>
                <input
                  type="checkbox"
                  id="is_published"
                  checked={formData.is_published}
                  onChange={(e) => setFormData({ ...formData, is_published: e.target.checked })}
                  style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                />
                <label htmlFor="is_published" style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--navy-800)', cursor: 'pointer' }}>
                  Publish immediately (visible to all website visitors)
                </label>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn btn-secondary"
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn btn-primary"
                >
                  {submitting ? 'Saving...' : editingArticleId ? 'Save Changes' : 'Publish Article'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

