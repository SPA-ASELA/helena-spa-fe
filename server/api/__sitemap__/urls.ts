import { defineEventHandler } from 'h3';
import { blogPosts as staticBlogPosts } from '../../../utils/blogData';

export default defineEventHandler(async () => {
  const config = useRuntimeConfig();
  const API_BASE = `${((config.public.apiBase as string) || 'https://api.helenaspa.lk').replace(/\/+$/, '')}/v1`;

  const dynamicUrls: Array<{ loc: string; changefreq?: string; priority?: number; lastmod?: string }> = [];

  // Approved blog posts from database (fallback to static blogData slugs if DB not seeded yet)
  try {
    const blogData = await $fetch<{ slugs?: Array<{ slug: string; lastmod?: string }> }>(
      `${API_BASE}/blogs/sitemap-slugs`
    );
    const slugs = blogData?.slugs ?? [];
    if (slugs.length > 0) {
      slugs.forEach((item) => {
        dynamicUrls.push({
          loc: `/blog/${item.slug}`,
          changefreq: 'monthly',
          priority: 0.7,
          lastmod: item.lastmod,
        });
      });
    } else {
      throw new Error('empty-blog-slugs');
    }
  } catch {
    staticBlogPosts.forEach((post) => {
      dynamicUrls.push({
        loc: `/blog/${post.slug}`,
        changefreq: 'monthly',
        priority: 0.7,
      });
    });
  }

  // Shop products
  try {
    const data = await $fetch<{ items?: Array<{ _id: string }> }>(`${API_BASE}/store/get-items-user`);
    const items = data?.items ?? (Array.isArray(data) ? data : []);
    items.forEach((item: { _id: string }) => {
      dynamicUrls.push({
        loc: `/shop/${item._id}`,
        changefreq: 'weekly',
        priority: 0.7,
      });
    });
  } catch {
    // Ignore unreachable store API during build
  }

  return dynamicUrls;
});
