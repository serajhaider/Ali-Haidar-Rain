import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Clock, ArrowRight } from 'lucide-react';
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
                <TiltCard as="article" className="card card-interactive article-card">
                  <div>
                    <div className="article-card-top">
                      <span className="badge badge-blue">{art.category}</span>
                      <span className="article-meta">
                        <Clock size={14} />
                        {art.read_time}
                      </span>
                    </div>

                    <h3 className="article-card-title">
                      <Link to={`/articles/${art.slug}`}>{art.title}</Link>
                    </h3>

                    <p className="article-card-excerpt">{art.excerpt}</p>
                  </div>

                  <div className="article-card-footer">
                    <span className="article-author">By {art.author_name}</span>
                    <Link to={`/articles/${art.slug}`} className="article-read-link">
                      <span>Read Article</span>
                      <ArrowRight size={16} />
                    </Link>
                  </div>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        )}

        <div className="section-cta-center" style={{ marginTop: 0 }}>
          <Link to="/articles" className="btn btn-outline">
            <span>View All Health Articles</span>
            <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </section>
  );
};
