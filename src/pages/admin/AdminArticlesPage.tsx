import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Plus,
  Edit2,
  Trash2,
  X,
  AlertCircle,
  RefreshCw,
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
  const [loadError, setLoadError] = useState<string | null>(null);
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
    setLoadError(null);
    try {
      const res = await fetchAllArticles();
      if (!res.success) {
        setArticles([]);
        setLoadError(res.error || 'Could not load articles from the database.');
      } else {
        setArticles(res.data);
      }
    } catch (err) {
      setArticles([]);
      setLoadError(err instanceof Error ? err.message : 'Could not load articles.');
    } finally {
      setLoading(false);
    }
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
    <div className="admin-page">
      {/* Header */}
      <div className="admin-page-head">
        <div className="admin-page-head-copy">
          <h1 className="admin-page-title">Medical Education Articles</h1>
          <p className="admin-page-desc">
            Publish, edit, and categorize educational content for patients across Nepal.
          </p>
        </div>

        <div className="admin-page-actions">
          <button type="button" onClick={openCreateModal} className="btn btn-primary btn-sm">
            <Plus size={16} />
            <span>Create New Article</span>
          </button>
        </div>
      </div>

      {/* Article List Table */}
      {loading ? (
        <LoadingSpinner message="Loading articles..." />
      ) : loadError ? (
        <div className="card admin-empty-card admin-error-card" role="alert">
          <AlertCircle size={48} />
          <h3>Unable to load articles</h3>
          <p>{loadError}</p>
          <button type="button" onClick={loadArticles} className="btn btn-secondary btn-sm">
            <RefreshCw size={15} />
            <span>Try Again</span>
          </button>
        </div>
      ) : articles.length === 0 ? (
        <div className="card admin-empty-card">
          <BookOpen size={48} />
          <h3>No articles yet</h3>
          <p>
            Start sharing verified health knowledge by writing your first article.
          </p>
          <button type="button" onClick={openCreateModal} className="btn btn-primary">
            Create First Article
          </button>
        </div>
      ) : (
        <div className="card admin-table-card">
          <div className="admin-table-scroll">
            <table className="admin-table admin-table--articles">
              <thead>
                <tr>
                  <th>Article Title</th>
                  <th>Category</th>
                  <th>Read Time</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {articles.map((art) => (
                  <tr key={art.id}>
                    <td>
                      <div className="admin-cell-title">
                        {art.title}
                      </div>
                      <div className="admin-cell-sub">
                        Slug: <code className="admin-slug-code">{art.slug}</code>
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-blue">{art.category}</span>
                    </td>
                    <td className="admin-cell-muted">
                      {art.read_time}
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => handleTogglePublish(art)}
                        className="admin-publish-toggle"
                        title="Click to toggle publish status"
                      >
                        <span
                          className={`badge ${art.is_published ? 'badge-completed' : 'badge-pending'}`}
                        >
                          {art.is_published ? 'Published' : 'Draft'}
                        </span>
                      </button>
                    </td>
                    <td>
                      <div className="admin-row-actions">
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
                          className="btn btn-secondary btn-sm admin-icon-btn admin-danger-btn"
                          title="Delete Article"
                          aria-label="Delete Article"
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
          className="modal-overlay"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="modal-panel admin-modal-panel admin-modal-panel--wide"
            role="dialog"
            aria-modal="true"
            aria-label={editingArticleId ? 'Edit Medical Article' : 'Write New Medical Article'}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-modal-head">
              <div className="admin-modal-head-copy">
                <h2 className="admin-modal-title">
                  {editingArticleId ? 'Edit Medical Article' : 'Write New Medical Article'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="admin-modal-close"
                aria-label="Close article form"
              >
                <X size={22} />
              </button>
            </div>

            {formError && (
              <div className="alert alert-error admin-modal-alert">
                <AlertCircle size={18} />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="admin-modal-form">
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
              <div className="admin-form-grid">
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
              <div className="admin-check-row">
                <input
                  type="checkbox"
                  id="is_published"
                  checked={formData.is_published}
                  onChange={(e) => setFormData({ ...formData, is_published: e.target.checked })}
                />
                <label htmlFor="is_published">
                  Publish immediately (visible to all website visitors)
                </label>
              </div>

              <div className="admin-modal-actions">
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

export default AdminArticlesPage;
