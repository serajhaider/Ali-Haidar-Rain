import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Search, Clock, Calendar, ArrowRight, Tag, AlertCircle } from 'lucide-react';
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
    <main style={{ paddingBottom: '5rem' }}>
      {/* Header Banner */}
      <section className="page-hero">
        <div className="container">
          <div className="page-hero-copy">
            <div className="section-subtitle">
              <BookOpen size={16} />
              Public Health Education
            </div>
            <h1 style={{ marginBottom: '1rem' }}>Medical & Health Articles</h1>
            <p style={{ fontSize: '1.15rem', color: 'var(--navy-600)', lineHeight: 1.7 }}>
              Evidence-based health knowledge and practical wellness guidance compiled by Dr. Ali Haidar Rain to foster medical literacy in Nepal.
            </p>
          </div>
        </div>
      </section>

      {/* Filter and Search Bar */}
      <section style={{ backgroundColor: '#ffffff', borderBottom: '1px solid var(--navy-200)', padding: '1.5rem 0' }}>
        <div className="container">
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '1rem',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            {/* Search Input */}
            <div
              style={{
                position: 'relative',
                flex: '1 1 280px',
                maxWidth: '420px',
              }}
            >
              <Search
                size={18}
                color="var(--navy-400)"
                style={{
                  position: 'absolute',
                  left: '1rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                }}
              />
              <input
                type="text"
                placeholder="Search health articles, topics..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="form-input"
                style={{ paddingLeft: '2.5rem' }}
                aria-label="Search articles"
              />
            </div>

            {/* Category Pills */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '0.5rem',
                alignItems: 'center',
              }}
            >
              {ARTICLE_CATEGORIES.map((cat) => {
                const isActive = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    style={{
                      padding: '0.4rem 0.9rem',
                      borderRadius: 'var(--radius-full)',
                      border: `1px solid ${isActive ? 'var(--primary-600)' : 'var(--navy-200)'}`,
                      backgroundColor: isActive ? 'var(--primary-600)' : '#ffffff',
                      color: isActive ? '#ffffff' : 'var(--navy-700)',
                      fontSize: '0.85rem',
                      fontWeight: isActive ? 600 : 500,
                      cursor: 'pointer',
                      transition: 'all var(--transition-fast)',
                    }}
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
      <section className="section section-white">
        <div className="container">
          {loading ? (
            <LoadingSpinner message="Loading educational articles..." />
          ) : filteredArticles.length === 0 ? (
            <div
              className="card"
              style={{
                textAlign: 'center',
                padding: '4rem 2rem',
                maxWidth: '600px',
                margin: '0 auto',
              }}
            >
              <BookOpen size={48} color="var(--navy-300)" style={{ margin: '0 auto 1rem auto' }} />
              <h3 style={{ marginBottom: '0.5rem' }}>No articles found</h3>
              <p style={{ color: 'var(--navy-600)', marginBottom: '1.5rem' }}>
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
                <TiltCard
                  as="article"
                  className="card card-interactive"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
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
                      <span className="badge badge-blue">{article.category}</span>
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
                        {article.read_time}
                      </span>
                    </div>

                    <h2
                      style={{
                        fontSize: '1.3rem',
                        marginBottom: '0.85rem',
                        lineHeight: 1.35,
                      }}
                    >
                      <Link
                        to={`/articles/${article.slug}`}
                        style={{ color: 'var(--navy-900)' }}
                      >
                        {article.title}
                      </Link>
                    </h2>

                    <p
                      style={{
                        fontSize: '0.925rem',
                        color: 'var(--navy-600)',
                        lineHeight: 1.6,
                        marginBottom: '1.5rem',
                      }}
                    >
                      {article.excerpt}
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
                    <span style={{ fontSize: '0.825rem', color: 'var(--navy-500)' }}>
                      Author: {article.author_name}
                    </span>
                    <Link
                      to={`/articles/${article.slug}`}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                        fontSize: '0.9rem',
                        fontWeight: 600,
                        color: 'var(--primary-600)',
                      }}
                    >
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

