import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  User,
  Share2,
  CalendarCheck,
} from 'lucide-react';
import { Article } from '../types';
import { fetchArticleBySlug } from '../services/articleService';
import { DOCTOR_INFO } from '../lib/constants';
import { LoadingSpinner } from '../components/common/LoadingSpinner';

export const ArticleDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);

    fetchArticleBySlug(slug).then((res) => {
      if (res.success && res.data) {
        setArticle(res.data);
        document.title = `${res.data.title} | ${DOCTOR_INFO.name}`;
      } else {
        setArticle(null);
      }
      setLoading(false);
      window.scrollTo(0, 0);
    });
  }, [slug]);

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: article?.title,
        text: article?.excerpt,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  if (loading) {
    return (
      <main style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <LoadingSpinner message="Loading health article..." />
      </main>
    );
  }

  if (!article) {
    return (
      <main className="section" style={{ minHeight: '60vh' }}>
        <div className="container" style={{ textAlign: 'center', maxWidth: '600px' }}>
          <h2>Article Not Found</h2>
          <p style={{ color: 'var(--navy-600)', margin: '1rem 0 2rem 0' }}>
            The requested medical article does not exist or may have been updated.
          </p>
          <Link to="/articles" className="btn btn-primary">
            <ArrowLeft size={18} />
            <span>Return to All Articles</span>
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main>
      {/* Top Breadcrumb & Actions */}
      <section className="article-topbar">
        <div className="container">
          <div className="article-topbar-row">
            <Link to="/articles" className="back-link">
              <ArrowLeft size={16} />
              <span>Back to Articles</span>
            </Link>

            <button
              type="button"
              onClick={handleShare}
              className="btn btn-secondary btn-sm"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
            >
              <Share2 size={15} />
              <span>{copied ? 'Link Copied!' : 'Share'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Article Header */}
      <article className="container article-shell">
        <div className="article-head">
          <span className="badge badge-blue">
            {article.category}
          </span>
          <h1 className="article-title">{article.title}</h1>

          <p className="article-excerpt">{article.excerpt}</p>

          {/* Meta Info */}
          <div className="article-meta-bar">
            <div className="article-meta-item">
              <User size={16} />
              <strong>{article.author_name}</strong>
            </div>
            <div className="article-meta-item">
              <Clock size={16} />
              <span>{article.read_time}</span>
            </div>
            <div className="article-meta-item">
              <Calendar size={16} />
              <span>
                {article.published_at
                  ? new Date(article.published_at).toLocaleDateString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })
                  : 'Published Online'}
              </span>
            </div>
          </div>
        </div>

        {/* Article Body Content */}
        <div className="article-body-content">
          {article.content.split('\n\n').map((paragraph, idx) => {
            if (paragraph.startsWith('### ')) {
              return (
                <h3 key={idx}>
                  {paragraph.replace('### ', '')}
                </h3>
              );
            }
            if (paragraph.startsWith('> ')) {
              return (
                <blockquote key={idx}>
                  {paragraph.replace('> ', '')}
                </blockquote>
              );
            }
            if (paragraph.startsWith('- ') || paragraph.startsWith('1. ')) {
              const lines = paragraph.split('\n');
              return (
                <ul key={idx}>
                  {lines.map((line, lIdx) => (
                    <li key={lIdx}>{line.replace(/^[-*]|\d+\.\s*/, '')}</li>
                  ))}
                </ul>
              );
            }
            if (paragraph.trim() === '---') {
              return <hr key={idx} />;
            }
            return <p key={idx}>{paragraph}</p>;
          })}
        </div>

        {/* Author Bio Box */}
        <div className="card author-box">
          <div className="author-avatar">
            AH
          </div>
          <div className="author-box-body">
            <h4>Written &amp; Reviewed by {DOCTOR_INFO.name}</h4>
            <div className="author-box-role">
              {DOCTOR_INFO.qualification} • {DOCTOR_INFO.medicalCollege}
            </div>
            <p>
              Medical doctor practicing with approximately {DOCTOR_INFO.experienceYears.toLowerCase()} of clinical service, committed to clear, evidence-supported community health education.
            </p>
          </div>
        </div>

        {/* Appointment CTA Card */}
        <div className="article-cta-card">
          <CalendarCheck size={36} />
          <h3>Need Personal Medical Advice?</h3>
          <p>
            General health articles cannot evaluate your unique health situation. Schedule an appointment enquiry for a formal clinical consultation.
          </p>
          <Link to="/appointment" className="btn btn-primary">
            <span>Submit Appointment Enquiry</span>
          </Link>
        </div>
      </article>
    </main>
  );
};
