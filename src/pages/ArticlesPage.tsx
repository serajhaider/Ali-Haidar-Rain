import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Search, Clock, ArrowRight } from 'lucide-react';
import { Article } from '../types';
import { fetchPublishedArticles } from '../services/articleService';
import { ARTICLE_CATEGORIES, DOCTOR_INFO } from '../lib/constants';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { Reveal } from '../components/motion/Reveal';
import { TiltCard } from '../components/motion/TiltCard';

export const ArticlesPage: React.FC = () => {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  useEffect(() => {
    document.title = `Health & Medical Articles | ${DOCTOR_INFO.name}`;
    window.scrollTo(0, 0);

    fetchPublishedArticles().then((res) => {
      setArticles(res.data);
      setLoading(false);
    });
  }, []);

  const filteredArticles = useMemo(() => {
    return articles.filter((art) => {
      const matchesCategory =
        selectedCategory === 'All' || art.category === selectedCategory;
      const matchesSearch =
        art.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        art.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
        art.content.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [articles, searchQuery, selectedCategory]);

  return (
    <main>
      {/* Header Banner */}
      <section className="page-hero">
        <div className="container">
          <div className="page-hero-copy">
            <div className="section-subtitle">
              <BookOpen size={16} />
              Public Health Education
            </div>
            <h1 style={{ marginBottom: '1rem' }}>Medical &amp; Health Articles</h1>
            <p className="page-hero-lead">
              Evidence-based health knowledge and practical wellness guidance compiled by Dr. Ali Haidar Rain to foster medical literacy in Nepal.
            </p>
          </div>
        </div>
      </section>

      {/* Filter and Search Bar */}
      <section className="articles-toolbar">
        <div className="container">
          <div className="articles-toolbar-row">
            {/* Search Input */}
            <div className="search-wrap">
              <Search size={18} className="search-icon" aria-hidden="true" />
              <input
                type="text"
                placeholder="Search health articles, topics..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="form-input search-input"
                aria-label="Search articles"
              />
            </div>

            {/* Category Pills */}
            <div className="filter-pills">
              {ARTICLE_CATEGORIES.map((cat) => {
                const isActive = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`filter-pill${isActive ? ' is-active' : ''}`}
                    aria-pressed={isActive}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Articles Listing */}
      <section className="articles-listing">
        <div className="container">
          {loading ? (
            <LoadingSpinner message="Loading educational articles..." />
          ) : filteredArticles.length === 0 ? (
            <div className="card empty-state">
              <BookOpen size={48} />
              <h3>No articles found</h3>
              <p>
                No articles matched your search query "{searchQuery}". Try searching for another keyword or select a different category.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                }}
                className="btn btn-secondary"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="article-grid">
              {filteredArticles.map((article, idx) => (
                <Reveal key={article.id} delay={(idx % 3) * 0.06}>
                  <TiltCard as="article" className="card card-interactive article-card">
                    <div>
                      <div className="article-card-top">
                        <span className="badge badge-blue">{article.category}</span>
                        <span className="article-meta">
                          <Clock size={14} />
                          {article.read_time}
                        </span>
                      </div>

                      <h2 className="article-card-title">
                        <Link to={`/articles/${article.slug}`}>{article.title}</Link>
                      </h2>

                      <p className="article-card-excerpt">{article.excerpt}</p>
                    </div>

                    <div className="article-card-footer">
                      <span className="article-author">
                        Author: {article.author_name}
                      </span>
                      <Link to={`/articles/${article.slug}`} className="article-read-link">
                        <span>Read Full Article</span>
                        <ArrowRight size={16} />
                      </Link>
                    </div>
                  </TiltCard>
                </Reveal>
              ))}
            </div>
          )}

        </div>
      </section>
    </main>
  );
};
