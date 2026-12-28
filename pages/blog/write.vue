<template>
    <div class="min-h-screen nav-size-box bg-prim-50">
        <div class="ui-sans max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
            <nuxt-link to="/profile" class="inline-flex items-center gap-1 text-sm font-semibold text-prim-900 hover:underline">
                &larr; Back to Dashboard
            </nuxt-link>
            <h1 class="font-aclonica text-2xl sm:text-3xl font-bold text-prim-950 mt-3 mb-2">Write a Blog Post</h1>
            <p class="text-sm text-gray-600 mb-6">
                Share your wellness story, spa tips, or Ella travel insights. Posts are reviewed by our team before publishing.
            </p>

            <div v-if="!isVerified" class="bg-amber-50 border border-amber-300 rounded-xl p-6 text-amber-900 text-sm space-y-3">
                <p class="font-semibold">Email verification required</p>
                <p>
                    Please verify your email address from your
                    <nuxt-link to="/profile" class="font-semibold underline">profile page</nuxt-link>
                    before writing or submitting blog posts.
                </p>
            </div>

            <form v-else @submit.prevent="submitPost('submit')" class="bg-white rounded-2xl shadow-sm border border-prim-100 p-5 sm:p-8 space-y-5">
                <div v-if="errorMsg" class="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm">
                    {{ errorMsg }}
                </div>

                <div>
                    <label for="post-title" class="block text-sm font-semibold text-prim-950 mb-1.5">Title *</label>
                    <input
                        id="post-title"
                        v-model="form.title"
                        type="text"
                        required
                        minlength="5"
                        maxlength="180"
                        class="w-full h-11 px-3.5 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-prim-500"
                        placeholder="e.g., 5 Ways to Unwind After Hiking Little Adam's Peak"
                    />
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label for="post-category" class="block text-sm font-semibold text-prim-950 mb-1.5">Category *</label>
                        <select
                            id="post-category"
                            v-model="form.category"
                            required
                            class="w-full h-11 px-3.5 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-prim-500"
                        >
                            <option v-for="cat in categories" :key="cat" :value="cat">{{ cat }}</option>
                        </select>
                    </div>
                    <div>
                        <label for="post-alt" class="block text-sm font-semibold text-prim-950 mb-1.5">Cover Image Alt Text</label>
                        <input
                            id="post-alt"
                            v-model="form.imageAlt"
                            type="text"
                            maxlength="200"
                            class="w-full h-11 px-3.5 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-prim-500"
                            placeholder="Describe the cover image for SEO"
                        />
                    </div>
                </div>

                <div>
                    <label class="block text-sm font-semibold text-prim-950 mb-1.5">Cover Image * (JPG, PNG, WebP — max 3MB)</label>
                    <label class="flex flex-col items-center justify-center w-full border-2 border-dashed border-prim-500/70 rounded-xl p-5 cursor-pointer bg-prim-50/40 hover:bg-prim-50 transition-colors">
                        <span class="text-sm font-semibold text-prim-950">{{ coverFile ? coverFile.name : 'Click to choose a cover image' }}</span>
                        <span class="text-xs text-gray-500 mt-1">Recommended: 1200x630px</span>
                        <input type="file" accept="image/jpeg,image/png,image/webp" @change="onCoverSelected" class="hidden" />
                    </label>
                    <img v-if="coverPreview" :src="coverPreview" alt="Cover preview" class="mt-3 w-full max-h-72 object-cover rounded-xl border border-prim-100" />
                </div>

                <div>
                    <label for="post-excerpt" class="block text-sm font-semibold text-prim-950 mb-1.5">Short Summary (optional)</label>
                    <textarea
                        id="post-excerpt"
                        v-model="form.excerpt"
                        rows="2"
                        maxlength="400"
                        class="w-full p-3.5 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-prim-500"
                        placeholder="A 1-2 sentence summary shown on blog cards and search results."
                    ></textarea>
                </div>

                <div>
                    <label class="block text-sm font-semibold text-prim-950 mb-1.5">Article Content *</label>
                    <RichTextEditor v-model="form.content" />
                    <p class="text-xs text-gray-500 mt-1.5">
                        External links automatically include <code>rel="ugc nofollow"</code> for spam protection.
                    </p>
                </div>

                <TurnstileWidget ref="turnstileRef" v-model="captchaToken" />

                <div class="flex flex-col sm:flex-row gap-3 pt-2">
                    <button
                        type="button"
                        :disabled="submitting"
                        @click="submitPost('draft')"
                        class="w-full sm:w-auto px-5 py-2.5 rounded-lg border border-prim-700 bg-white text-prim-950 font-semibold text-sm hover:bg-prim-100 disabled:opacity-60"
                    >
                        Save as Draft
                    </button>
                    <button
                        type="submit"
                        :disabled="submitting"
                        class="w-full sm:w-auto px-6 py-2.5 rounded-lg bg-prim-700 hover:bg-prim-900 text-white font-semibold text-sm disabled:opacity-60"
                    >
                        {{ submitting ? 'Saving...' : 'Submit for Approval' }}
                    </button>
                </div>
            </form>
        </div>
    </div>
</template>

<script setup lang="ts">
import RichTextEditor from '@/components/blog/RichTextEditor.vue';
import TurnstileWidget from '@/components/global/TurnstileWidget.vue';

definePageMeta({
    middleware: ['auth'],
});

useSeoMeta({
    title: 'Write Blog Post | Helena Spa',
    robots: 'noindex, nofollow',
});

const router = useRouter();
const toast = useToast();
const { isVerified, apiFetch, getErrorMessage } = useAuth();

const categories = ref([
    'Wellness & Massage',
    'Ayurveda',
    'Skincare',
    'Ella Travel Guide',
    'Self-Care',
    'Spa Tips',
]);

const form = reactive({
    title: '',
    category: 'Wellness & Massage',
    excerpt: '',
    imageAlt: '',
    content: '',
});
const coverFile = ref<File | null>(null);
const coverPreview = ref('');
const captchaToken = ref('');
const errorMsg = ref('');
const submitting = ref(false);
const turnstileRef = ref<{ reset: () => void } | null>(null);

const onCoverSelected = (event: Event) => {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        toast.add({ title: 'Only JPG, PNG, and WebP images are allowed.', color: 'red' });
        input.value = '';
        return;
    }
    if (file.size > 3 * 1024 * 1024) {
        toast.add({ title: 'Cover image must be smaller than 3MB.', color: 'red' });
        input.value = '';
        return;
    }
    coverFile.value = file;
    coverPreview.value = URL.createObjectURL(file);
};

const submitPost = async (action: 'draft' | 'submit') => {
    errorMsg.value = '';
    if (form.title.trim().length < 5) {
        errorMsg.value = 'Please enter a title of at least 5 characters.';
        return;
    }
    if (!coverFile.value) {
        errorMsg.value = 'Please upload a cover image.';
        return;
    }
    const plain = form.content.replace(/<[^>]+>/g, '').trim();
    if (plain.length < 20) {
        errorMsg.value = 'Please write at least a short paragraph before saving.';
        return;
    }

    submitting.value = true;
    try {
        const fd = new FormData();
        fd.append('title', form.title.trim());
        fd.append('category', form.category);
        fd.append('excerpt', form.excerpt.trim());
        fd.append('imageAlt', (form.imageAlt || form.title).trim());
        fd.append('content', form.content);
        fd.append('action', action);
        fd.append('image', coverFile.value);
        if (captchaToken.value) {
            fd.append('captchaToken', captchaToken.value);
        }
        await apiFetch('/v1/blogs/my-posts', {
            method: 'POST',
            body: fd,
        });
        toast.add({
            title: action === 'submit'
                ? 'Post submitted! Our team will review it shortly.'
                : 'Draft saved.',
        });
        router.push('/profile');
    } catch (err) {
        errorMsg.value = getErrorMessage(err, 'Failed to save post.');
        turnstileRef.value?.reset();
    } finally {
        submitting.value = false;
    }
};
</script>
