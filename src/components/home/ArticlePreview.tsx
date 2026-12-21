import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Calendar, Clock, ArrowRight } from 'lucide-react';
import { Article } from '../../types';
import { fetchPublishedArticles } from '../../services/articleService';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { Reveal } from '../motion/Reveal';
import { TiltCard } from '../motion/TiltCard';

export const ArticlePreview: React.FC = () => {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPublishedArticles().then((res) => {
      setArticles(res.data.slice(0, 3));
      setLoading(false);
    });
  }, []);

  return (
    <section className="section section-white">
      <div className="container">
        <Reveal className="section-header">
          <div className="section-subtitle">
            <BookOpen size={16} />
            Health Education
          </div>
          <h2 className="section-title">Latest Medical Insights & Guidance</h2>
          <p className="section-desc">
            Evidence-based health education written to empower patients with knowledge on preventive health, lifestyle, and wellness.
          </p>
        </Reveal>

        {loading ? (
          <LoadingSpinner message="Loading latest health articles..." />
        ) : (
          <div className="article-grid">
            {articles.map((art, idx) => (
              <Reveal key={art.id} delay={idx * 0.06}>
              <TiltCard
                as="article"
                className="card card-interactive"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  padding: '1.75rem',
                  height: '100%',
                }}
              >
                <div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: '1rem',
                    }}
                  >
                    <span className="badge badge-blue">{art.category}</span>
                    <span
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                        fontSize: '0.8rem',
                        color: 'var(--navy-500)',
                      }}
                    >
                      <Clock size={14} />
                      {art.read_time}
                    </span>
                  </div>

                  <h3
                    style={{
                      fontSize: '1.25rem',
                      marginBottom: '0.75rem',
                      lineHeight: 1.35,
                    }}
                  >
                    <Link
                      to={`/articles/${art.slug}`}
                      style={{ color: 'var(--navy-900)' }}
                    >
                      {art.title}
                    </Link>
                  </h3>

                  <p
                    style={{
                      fontSize: '0.925rem',
                      color: 'var(--navy-600)',
                      lineHeight: 1.6,
                      marginBottom: '1.25rem',
                    }}
                  >
                    {art.excerpt}
                  </p>
                </div>

                <div
                  style={{
                    borderTop: '1px solid var(--navy-100)',
                    paddingTop: '1rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <span style={{ fontSize: '0.8rem', color: 'var(--navy-500)' }}>
                    By {art.author_name}
                  </span>
                  <Link
                    to={`/articles/${art.slug}`}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      fontSize: '0.9rem',
                      fontWeight: 600,
                      color: 'var(--primary-600)',
                    }}
                  >
                    <span>Read Article</span>
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </TiltCard>
              </Reveal>
            ))}
          </div>
        )}

        <div style={{ textAlign: 'center' }}>
          <Link to="/articles" className="btn btn-outline">
            <span>View All Health Articles</span>
            <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </section>
  );
};

