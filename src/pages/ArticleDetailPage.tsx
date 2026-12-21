import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  User,
  Share2,
  Bookmark,
  CalendarCheck,
  CheckCircle2,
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
    <main style={{ paddingBottom: '5rem' }}>
      {/* Top Breadcrumb & Actions */}
      <section style={{ backgroundColor: '#ffffff', borderBottom: '1px solid var(--navy-200)', padding: '1rem 0' }}>
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Link
              to="/articles"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                fontSize: '0.9rem',
                fontWeight: 600,
                color: 'var(--primary-700)',
              }}
            >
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
      <article className="container" style={{ maxWidth: '840px', marginTop: '2.5rem' }}>
        <div style={{ marginBottom: '1.5rem' }}>
          <span className="badge badge-blue" style={{ marginBottom: '1rem' }}>
            {article.category}
          </span>
          <h1
            style={{
              fontSize: 'clamp(1.9rem, 4vw, 2.75rem)',
              fontWeight: 800,
              lineHeight: 1.25,
              color: 'var(--navy-900)',
              marginBottom: '1.25rem',
            }}
          >
            {article.title}
          </h1>

          <p
            style={{
              fontSize: '1.2rem',
              color: 'var(--navy-600)',
              lineHeight: 1.6,
              marginBottom: '1.5rem',
            }}
          >
            {article.excerpt}
          </p>

          {/* Meta Info */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: '1.5rem',
              padding: '1rem 0',
              borderTop: '1px solid var(--navy-200)',
              borderBottom: '1px solid var(--navy-200)',
              fontSize: '0.875rem',
              color: 'var(--navy-600)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <User size={16} color="var(--primary-600)" />
              <strong style={{ color: 'var(--navy-900)' }}>{article.author_name}</strong>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Clock size={16} color="var(--primary-600)" />
              <span>{article.read_time}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Calendar size={16} color="var(--primary-600)" />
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
        <div
          style={{
            fontSize: '1.1rem',
            lineHeight: 1.9,
            color: 'var(--navy-800)',
            marginTop: '2rem',
            marginBottom: '3rem',
          }}
          className="article-body-content"
        >
          {article.content.split('\n\n').map((paragraph, idx) => {
            if (paragraph.startsWith('### ')) {
              return (
                <h3
                  key={idx}
                  style={{
                    fontSize: '1.45rem',
                    color: 'var(--navy-900)',
                    marginTop: '2.5rem',
                    marginBottom: '1rem',
                  }}
                >
                  {paragraph.replace('### ', '')}
                </h3>
              );
            }
            if (paragraph.startsWith('> ')) {
              return (
                <blockquote
                  key={idx}
                  style={{
                    borderLeft: '4px solid var(--primary-600)',
                    padding: '0.75rem 1.25rem',
                    backgroundColor: 'var(--primary-50)',
                    borderRadius: '0 var(--radius-md) var(--radius-md) 0',
                    margin: '1.75rem 0',
                    color: 'var(--primary-900)',
                    fontStyle: 'italic',
                  }}
                >
                  {paragraph.replace('> ', '')}
                </blockquote>
              );
            }
            if (paragraph.startsWith('- ') || paragraph.startsWith('1. ')) {
              const lines = paragraph.split('\n');
              return (
                <ul
                  key={idx}
                  style={{
                    margin: '1rem 0 1.5rem 1.5rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.5rem',
                  }}
                >
                  {lines.map((line, lIdx) => (
                    <li key={lIdx}>{line.replace(/^[-*]|\d+\.\s*/, '')}</li>
                  ))}
                </ul>
              );
            }
            if (paragraph.trim() === '---') {
              return (
                <hr
                  key={idx}
                  style={{
                    border: 'none',
                    borderTop: '1px solid var(--navy-200)',
                    margin: '2rem 0',
                  }}
                />
              );
            }
            return (
              <p key={idx} style={{ marginBottom: '1.25rem' }}>
                {paragraph}
              </p>
            );
          })}
        </div>

        {/* Author Bio Box */}
        <div
          className="card"
          style={{
            backgroundColor: 'var(--navy-50)',
            padding: '2rem',
            marginBottom: '3rem',
            display: 'flex',
            alignItems: 'center',
            gap: '1.5rem',
            flexWrap: 'wrap',
          }}
        >
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              backgroundColor: 'var(--primary-100)',
              color: 'var(--primary-700)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              fontSize: '1.25rem',
              flexShrink: 0,
            }}
          >
            AH
          </div>
          <div style={{ flex: '1 1 300px' }}>
            <h4 style={{ fontSize: '1.15rem', color: 'var(--navy-900)', marginBottom: '0.25rem' }}>
              Written & Reviewed by {DOCTOR_INFO.name}
            </h4>
            <div style={{ fontSize: '0.85rem', color: 'var(--primary-700)', fontWeight: 600, marginBottom: '0.5rem' }}>
              {DOCTOR_INFO.qualification} • {DOCTOR_INFO.medicalCollege}
            </div>
            <p style={{ fontSize: '0.9rem', color: 'var(--navy-600)', marginBottom: 0 }}>
              Medical doctor practicing with approximately {DOCTOR_INFO.experienceYears.toLowerCase()} of clinical service, committed to clear, evidence-supported community health education.
            </p>
          </div>
        </div>

        {/* Appointment CTA Card */}
        <div
          style={{
            background: 'linear-gradient(135deg, #f0f7ff 0%, #e0effe 100%)',
            border: '1px solid var(--primary-300)',
            borderRadius: 'var(--radius-xl)',
            padding: '2.5rem',
            textAlign: 'center',
          }}
        >
          <CalendarCheck size={36} color="var(--primary-600)" style={{ margin: '0 auto 1rem auto' }} />
          <h3 style={{ fontSize: '1.35rem', color: 'var(--navy-900)', marginBottom: '0.75rem' }}>
            Need Personal Medical Advice?
          </h3>
          <p style={{ fontSize: '0.95rem', color: 'var(--navy-700)', maxWidth: '580px', margin: '0 auto 1.5rem auto' }}>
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

