import { supabase } from '../lib/supabase';
import { Article, ArticleInput } from '../types';

export const fetchPublishedArticles = async (): Promise<{
  success: boolean;
  data: Article[];
  error?: string;
}> => {
  try {
    const { data, error } = await supabase
      .from('articles')
      .select('*')
      .eq('is_published', true)
      .order('published_at', { ascending: false });

    if (error) {
      return { success: false, data: [], error: error.message };
    }
    return { success: true, data: data || [] };
  } catch (err: any) {
    return { success: false, data: [], error: err.message };
  }
};

export const fetchArticleBySlug = async (
  slug: string
): Promise<{ success: boolean; data?: Article; error?: string }> => {
  try {
    const { data, error } = await supabase
      .from('articles')
      .select('*')
      .eq('slug', slug)
      .single();

    if (error || !data) {
      return { success: false, error: error?.message || 'Article not found' };
    }
    return { success: true, data };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
};

export const fetchAllArticles = async (): Promise<{
  success: boolean;
  data: Article[];
  error?: string;
}> => {
  try {
    const { data, error } = await supabase
      .from('articles')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      return { success: false, data: [], error: error.message };
    }
    return { success: true, data: data || [] };
  } catch (err: any) {
    return { success: false, data: [], error: err.message };
  }
};

export const createNewArticle = async (
  input: ArticleInput
): Promise<{ success: boolean; data?: Article; error?: string }> => {
  const slug =
    input.slug ||
    input.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');

  try {
    const { data, error } = await supabase
      .from('articles')
      .insert([
        {
          title: input.title.trim(),
          slug,
          excerpt: input.excerpt.trim(),
          content: input.content.trim(),
          category: input.category || 'General Medicine',
          read_time: input.read_time || '4 min read',
          author_name: input.author_name || 'Dr. Ali Haidar Rain, MBBS',
          cover_image: input.cover_image || null,
          is_published: input.is_published ?? true,
          published_at: input.is_published ? new Date().toISOString() : null,
        },
      ])
      .select()
      .single();

    if (error) return { success: false, error: error.message };
    return { success: true, data };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
};

export const updateArticle = async (
  id: string,
  input: Partial<ArticleInput>
): Promise<{ success: boolean; error?: string }> => {
  try {
    const updateData: any = { ...input, updated_at: new Date().toISOString() };
    if (input.is_published === true) {
      updateData.published_at = new Date().toISOString();
    }
    const { error } = await supabase.from('articles').update(updateData).eq('id', id);
    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
};

export const deleteArticle = async (
  id: string
): Promise<{ success: boolean; error?: string }> => {
  try {
    const { error } = await supabase.from('articles').delete().eq('id', id);
    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
};
