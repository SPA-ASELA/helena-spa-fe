<template>
    <div class="nav-size-box bg-prim-50 min-h-screen">
        <div class="container py-10 md:py-16">
            <Title label="Helena Spa Wellness Blog" :size="'xl'" color="prim-dark" :align="'center'" tag="h1" class="mb-4" />
            <p class="text-center text-gray-700 max-w-2xl mx-auto mb-8 font-sans">
                Wellness guides, Ayurvedic spa tips, massage benefits, and Ella travel stories from our therapists and community at our Ayurvedic spa in Ella, Sri Lanka.
            </p>

            <!-- Action & Category Filters -->
            <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-10">
                <div class="flex flex-wrap gap-2 justify-center sm:justify-start">
                    <button
                        v-for="cat in allCategories"
                        :key="cat"
                        type="button"
                        @click="selectCategory(cat)"
                        class="px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-colors"
                        :class="selectedCategory === cat
                            ? 'bg-prim-700 text-white'
                            : 'bg-white text-prim-950 border border-prim-100 hover:bg-prim-100'"
                    >
                        {{ cat }}
                    </button>
                </div>
                <nuxt-link
                    :to="isAuthenticated ? '/blog/write' : '/login?redirect=/blog/write'"
                    class="self-center sm:self-auto px-5 py-2 rounded-full bg-prim-950 text-white text-xs sm:text-sm font-bold hover:opacity-90 whitespace-nowrap"
                >
                    Write a Post
                </nuxt-link>
            </div>

            <!-- Grid -->
            <div v-if="posts.length === 0" class="py-20 text-center text-gray-600 font-sans">
                No articles found in this category yet.
            </div>

            <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                <article
                    v-for="post in posts"
                    :key="post.id || post.slug"
                    class="bg-white rounded-xl overflow-hidden shadow hover:shadow-md transition-shadow flex flex-col"
                >
                    <nuxt-link :to="`/blog/${post.slug}`" class="block">
                        <img
                            :src="post.image"
                            :alt="post.imageAlt || post.title"
                            loading="lazy"
                            width="600"
                            height="320"
                            class="w-full h-52 object-cover"
                        />
                    </nuxt-link>
                    <div class="p-6 flex flex-col flex-1 justify-between">
                        <div>
                            <div class="flex items-center justify-between gap-2 mb-2">
                                <span v-if="post.category" class="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-prim-100 text-prim-950">
                                    {{ post.category }}
                                </span>
                                <time class="text-xs text-prim-900 font-semibold font-sans">{{ post.date }}</time>
                            </div>
                            <h2 class="text-xl font-bold text-gray-900 mb-2 line-clamp-2">
                                <nuxt-link :to="`/blog/${post.slug}`" class="hover:text-prim-900 transition-colors">
                                    {{ post.title }}
                                </nuxt-link>
                            </h2>
                            <p class="text-gray-600 text-sm mb-4 line-clamp-3 font-sans">{{ post.excerpt }}</p>
                        </div>
                        <div class="flex items-center justify-between pt-3 border-t border-prim-100/70">
                            <span class="flex items-center gap-2 text-xs text-gray-600 font-sans">
                                <img
                                    v-if="post.authorAvatar"
                                    :src="post.authorAvatar"
                                    :alt="post.authorName || 'Helena Spa Team'"
                                    loading="lazy"
                                    class="w-6 h-6 rounded-full object-cover"
                                />
                                <span>{{ post.authorName || 'Helena Spa Team' }}</span>
                            </span>
                            <nuxt-link :to="`/blog/${post.slug}`" class="text-sm text-prim-900 font-bold hover:text-prim-700 transition-colors">
                                Read More &rarr;
                            </nuxt-link>
                        </div>
                    </div>
                </article>
            </div>

            <!-- Pagination -->
            <div v-if="totalPages > 1" class="mt-12 flex items-center justify-center gap-2">
                <button
                    type="button"
                    :disabled="currentPage <= 1"
                    @click="goToPage(currentPage - 1)"
                    class="px-4 py-2 rounded-lg bg-white border border-prim-100 text-sm font-bold text-prim-950 disabled:opacity-40 hover:bg-prim-100"
                >
                    &larr; Prev
                </button>
                <span class="px-4 py-2 text-sm font-semibold text-prim-950 font-sans">
                    Page {{ currentPage }} of {{ totalPages }}
                </span>
                <button
                    type="button"
                    :disabled="currentPage >= totalPages"
                    @click="goToPage(currentPage + 1)"
                    class="px-4 py-2 rounded-lg bg-white border border-prim-100 text-sm font-bold text-prim-950 disabled:opacity-40 hover:bg-prim-100"
                >
                    Next &rarr;
                </button>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import Title from '@/components/uiKit/titles/title.vue';
import { blogPosts as staticBlogPosts } from '@/utils/blogData';

const DEFAULT_CATEGORIES = [
    'Wellness & Massage',
    'Ayurveda',
    'Skincare',
    'Ella Travel Guide',
    'Self-Care',
    'Spa Tips',
];

const route = useRoute();
const router = useRouter();
const config = useRuntimeConfig();
const { isAuthenticated } = useAuth();
const apiBase = ((config.public.apiBase as string) || 'https://api.helenaspa.lk').replace(/\/+$/, '');

const selectedCategory = computed(() => (typeof route.query.category === 'string' && route.query.category ? route.query.category : 'All'));
const currentPage = computed(() => Math.max(1, Number(route.query.page) || 1));

const { data: blogRes } = await useAsyncData(
    () => `public-blogs-${selectedCategory.value}-${currentPage.value}`,
    async () => {
        try {
            const res = await $fetch<{
                results: any[];
                page: number;
                limit: number;
                totalPages: number;
                totalResults: number;
                categories?: string[];
            }>(`${apiBase}/v1/blogs/public`, {
                query: {
                    page: currentPage.value,
                    limit: 9,
                    category: selectedCategory.value === 'All' ? '' : selectedCategory.value,
                },
            });
            // Keep static posts visible until DB seed has been run
            if (!res?.results?.length && selectedCategory.value === 'All' && currentPage.value === 1) {
                throw new Error('empty-fallback');
            }
            return res;
        } catch {
            const sorted = [...staticBlogPosts]
                .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                .map((p) => ({
                    ...p,
                    category: 'Wellness & Massage',
                    authorName: 'Helena Spa Team',
                    authorAvatar: '',
                    imageAlt: p.title,
                }));
            const filtered = selectedCategory.value === 'All'
                ? sorted
                : sorted.filter((p) => p.category === selectedCategory.value);
            const limit = 9;
            const totalPages = Math.max(1, Math.ceil(filtered.length / limit));
            const page = Math.min(currentPage.value, totalPages);
            return {
                results: filtered.slice((page - 1) * limit, page * limit),
                page,
                limit,
                totalPages,
                totalResults: filtered.length,
                categories: DEFAULT_CATEGORIES,
            };
        }
    },
    { watch: [selectedCategory, currentPage] }
);

const posts = computed(() => blogRes.value?.results || []);
const totalPages = computed(() => blogRes.value?.totalPages || 1);
const allCategories = computed(() => ['All', ...(blogRes.value?.categories?.length ? blogRes.value.categories : DEFAULT_CATEGORIES)]);

const selectCategory = (cat: string) => {
    router.push({
        path: '/blog',
        query: cat === 'All' ? {} : { category: cat },
    });
};

const goToPage = (page: number) => {
    const query: Record<string, any> = {};
    if (selectedCategory.value !== 'All') query.category = selectedCategory.value;
    if (page > 1) query.page = page;
    router.push({ path: '/blog', query });
    if (import.meta.client) window.scrollTo({ top: 0, behavior: 'smooth' });
};

const canonicalUrl = computed(() => {
    if (currentPage.value > 1 && selectedCategory.value === 'All') {
        return `https://helenaspa.lk/blog?page=${currentPage.value}`;
    }
    return 'https://helenaspa.lk/blog';
});

useSeoMeta({
    title: 'Wellness Blog | Ayurvedic Spa & Massage Tips in Ella – Helena Spa',
    description: 'Explore Ayurvedic wellness tips, massage guides, skincare advice, and Ella travel stories from Helena Spa, your trusted spa in Ella, Sri Lanka.',
    ogTitle: 'Wellness Blog | Helena Spa Ella',
    ogDescription: 'Explore Ayurvedic wellness tips, massage guides, skincare advice, and Ella travel stories from Helena Spa.',
    ogImage: 'https://helenaspa.lk/assets/home/banners/1.webp',
    ogUrl: canonicalUrl,
});

useHead(() => ({
    link: [{ rel: 'canonical', href: canonicalUrl.value }],
}));
</script>
