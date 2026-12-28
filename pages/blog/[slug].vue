<template>
    <div class="nav-size-box bg-prim-50 min-h-screen">
        <div class="px-4 py-8 md:py-14">
        <article v-if="post" class="max-w-4xl mx-auto bg-white p-5 sm:p-8 md:p-12 rounded-2xl shadow">
            <nuxt-link to="/blog" class="text-sm font-bold text-prim-900 hover:text-prim-700 mb-6 inline-block">&larr; Back to Blog</nuxt-link>

            <img
                :src="post.image"
                :alt="post.imageAlt || post.title"
                width="1200"
                height="630"
                class="w-full h-64 md:h-[480px] object-cover rounded-lg mb-8"
            />

            <div class="flex flex-wrap items-center gap-3 mb-4 text-sm font-sans">
                <span v-if="post.category" class="px-3 py-0.5 rounded-full bg-prim-100 text-prim-950 font-semibold text-xs">
                    {{ post.category }}
                </span>
                <time :datetime="isoPublishedDate" class="text-prim-900 font-semibold">{{ post.date }}</time>
                <span class="text-gray-300">|</span>
                <span class="flex items-center gap-2 text-gray-700">
                    <img
                        v-if="post.authorAvatar"
                        :src="post.authorAvatar"
                        :alt="post.authorName || 'Helena Spa Team'"
                        loading="lazy"
                        class="w-6 h-6 rounded-full object-cover"
                    />
                    <span>By <strong>{{ post.authorName || 'Helena Spa Team' }}</strong></span>
                </span>
            </div>

            <h1 class="text-3xl md:text-5xl font-bold text-gray-900 mb-8 leading-tight">{{ post.title }}</h1>

            <div class="prose prose-lg max-w-none text-gray-700 font-sans blog-content" v-html="post.content"></div>

            <!-- Author bio -->
            <div v-if="post.authorBio" class="mt-10 p-5 rounded-xl bg-prim-50 border border-prim-100 flex items-center gap-4">
                <img
                    v-if="post.authorAvatar"
                    :src="post.authorAvatar"
                    :alt="post.authorName"
                    loading="lazy"
                    class="w-14 h-14 rounded-full object-cover flex-shrink-0"
                />
                <div class="font-sans">
                    <p class="font-bold text-prim-950 text-sm">About {{ post.authorName }}</p>
                    <p class="text-gray-700 text-sm mt-1">{{ post.authorBio }}</p>
                </div>
            </div>
        </article>

        <div v-else class="container text-center py-32">
            <h1 class="text-2xl font-bold text-gray-900 mb-4">Post not found</h1>
            <nuxt-link to="/blog" class="text-prim-900 font-bold underline">Return to Blog</nuxt-link>
        </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { blogPosts as staticBlogPosts } from '@/utils/blogData';

const route = useRoute();
const config = useRuntimeConfig();
const slug = computed(() => String(route.params.slug || ''));
const apiBase = ((config.public.apiBase as string) || 'https://api.helenaspa.lk').replace(/\/+$/, '');

const { data: post } = await useAsyncData(
    () => `blog-post-${slug.value}`,
    async () => {
        try {
            return await $fetch<any>(`${apiBase}/v1/blogs/get-blog-by-slug/${encodeURIComponent(slug.value)}`);
        } catch {
            // Safe fallback to static seed data while database migration completes
            const fallback = staticBlogPosts.find((p) => p.slug === slug.value);
            if (!fallback) return null;
            return {
                ...fallback,
                category: 'Wellness & Massage',
                imageAlt: fallback.title,
                authorName: 'Helena Spa Team',
                authorAvatar: '',
                authorBio: '',
                isUserGenerated: false,
            };
        }
    }
);

const isoPublishedDate = computed(() => {
    if (!post.value) return '';
    if (post.value.publishedAt) return new Date(post.value.publishedAt).toISOString();
    const parsed = new Date(post.value.date);
    return Number.isNaN(parsed.getTime()) ? '' : parsed.toISOString();
});

const canonicalUrl = computed(() => `https://helenaspa.lk/blog/${slug.value}`);

useSeoMeta({
    title: () => post.value ? `${post.value.title} | Helena Spa` : 'Post Not Found | Helena Spa',
    description: () => post.value?.excerpt || post.value?.title || 'Wellness article from Helena Spa in Ella, Sri Lanka.',
    ogTitle: () => post.value?.title || 'Helena Spa Blog',
    ogDescription: () => post.value?.excerpt || post.value?.title || '',
    ogImage: () => post.value?.image || 'https://helenaspa.lk/assets/home/banners/1.webp',
    ogType: 'article',
    ogUrl: canonicalUrl,
    robots: () => post.value ? 'index, follow' : 'noindex, nofollow',
});

useHead(() => ({
    link: post.value ? [{ rel: 'canonical', href: canonicalUrl.value }] : [],
}));

useSchemaOrg(() =>
    post.value
        ? [
              {
                  '@type': 'BlogPosting',
                  headline: post.value.title,
                  description: post.value.excerpt || post.value.title,
                  image: [post.value.image],
                  datePublished: isoPublishedDate.value || undefined,
                  dateModified: post.value.updatedAt ? new Date(post.value.updatedAt).toISOString() : isoPublishedDate.value || undefined,
                  author: {
                      '@type': post.value.isUserGenerated ? 'Person' : 'Organization',
                      name: post.value.authorName || 'Helena Spa Team',
                  },
                  publisher: {
                      '@type': 'Organization',
                      name: 'Helena Spa',
                      url: 'https://helenaspa.lk',
                      logo: {
                          '@type': 'ImageObject',
                          url: 'https://helenaspa.lk/assets/home/banners/1.webp',
                      },
                  },
                  mainEntityOfPage: {
                      '@type': 'WebPage',
                      '@id': canonicalUrl.value,
                  },
              },
          ]
        : []
);
</script>

<style scoped>
.blog-content :deep(h2) {
    font-size: 1.5rem;
    font-weight: 700;
    margin: 2rem 0 0.75rem;
    color: #111827;
}
.blog-content :deep(h3) {
    font-size: 1.25rem;
    font-weight: 700;
    margin: 1.5rem 0 0.5rem;
    color: #1f2937;
}
.blog-content :deep(p) {
    margin-bottom: 1rem;
    line-height: 1.75;
}
.blog-content :deep(ul) {
    list-style: disc;
    padding-left: 1.5rem;
    margin-bottom: 1rem;
}
.blog-content :deep(ol) {
    list-style: decimal;
    padding-left: 1.5rem;
    margin-bottom: 1rem;
}
.blog-content :deep(a) {
    color: #d17b0d;
    text-decoration: underline;
}
.blog-content :deep(blockquote) {
    border-left: 4px solid #ee8e15;
    padding-left: 1rem;
    font-style: italic;
    color: #4b5563;
    margin: 1.25rem 0;
}
.blog-content :deep(*) {
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
}
</style>
