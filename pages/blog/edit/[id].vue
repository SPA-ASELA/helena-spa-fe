<template>
    <div class="min-h-screen nav-size-box bg-prim-50">
        <div class="ui-sans max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
            <nuxt-link to="/profile" class="inline-flex items-center gap-1 text-sm font-semibold text-prim-900 hover:underline">
                &larr; Back to Dashboard
            </nuxt-link>
            <h1 class="font-aclonica text-2xl sm:text-3xl font-bold text-prim-950 mt-3 mb-4">Edit Blog Post</h1>

            <div v-if="loading" class="bg-white rounded-2xl p-10 text-center text-sm text-gray-500">Loading post...</div>

            <div v-else-if="loadError" class="bg-rose-50 border border-rose-200 rounded-xl p-6 text-sm text-rose-700">
                {{ loadError }}
            </div>

            <form v-else @submit.prevent="savePost('submit')" class="bg-white rounded-2xl shadow-sm border border-prim-100 p-5 sm:p-8 space-y-5">
                <div v-if="postMeta.isLive" class="p-3.5 rounded-lg bg-sky-50 border border-sky-200 text-sky-900 text-sm">
                    <strong>Note:</strong> This post is currently live. Saving changes creates a <strong>pending revision</strong> — the live version stays online until an admin approves your update.
                </div>

                <div v-if="postMeta.status === 'rejected' && postMeta.rejectionReason" class="p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-sm">
                    <strong>Previous admin feedback:</strong> {{ postMeta.rejectionReason }}
                </div>

                <div v-if="errorMsg" class="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm">
                    {{ errorMsg }}
                </div>

                <div>
                    <label for="edit-title" class="block text-sm font-semibold text-prim-950 mb-1.5">Title *</label>
                    <input
                        id="edit-title"
                        v-model="form.title"
                        type="text"
                        required
                        minlength="5"
                        maxlength="180"
                        class="w-full h-11 px-3.5 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-prim-500"
                    />
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label for="edit-category" class="block text-sm font-semibold text-prim-950 mb-1.5">Category *</label>
                        <select
                            id="edit-category"
                            v-model="form.category"
                            required
                            class="w-full h-11 px-3.5 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-prim-500"
                        >
                            <option v-for="cat in categories" :key="cat" :value="cat">{{ cat }}</option>
                        </select>
                    </div>
                    <div>
                        <label for="edit-alt" class="block text-sm font-semibold text-prim-950 mb-1.5">Cover Image Alt Text</label>
                        <input
                            id="edit-alt"
                            v-model="form.imageAlt"
                            type="text"
                            maxlength="200"
                            class="w-full h-11 px-3.5 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-prim-500"
                        />
                    </div>
                </div>

                <div>
                    <label class="block text-sm font-semibold text-prim-950 mb-1.5">Replace Cover Image (optional — JPG, PNG, WebP, max 3MB)</label>
                    <label class="flex flex-col items-center justify-center w-full border-2 border-dashed border-prim-500/70 rounded-xl p-4 cursor-pointer bg-prim-50/40 hover:bg-prim-50 transition-colors">
                        <span class="text-sm font-semibold text-prim-950">{{ coverFile ? coverFile.name : 'Click to replace cover image' }}</span>
                        <input type="file" accept="image/jpeg,image/png,image/webp" @change="onCoverSelected" class="hidden" />
                    </label>
                    <img v-if="coverPreview" :src="coverPreview" :alt="form.imageAlt || form.title" class="mt-3 w-full max-h-72 object-cover rounded-xl border border-prim-100" />
                </div>

                <div>
                    <label for="edit-excerpt" class="block text-sm font-semibold text-prim-950 mb-1.5">Short Summary</label>
                    <textarea
                        id="edit-excerpt"
                        v-model="form.excerpt"
                        rows="2"
                        maxlength="400"
                        class="w-full p-3.5 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-prim-500"
                    ></textarea>
                </div>

                <div>
                    <label class="block text-sm font-semibold text-prim-950 mb-1.5">Article Content *</label>
                    <RichTextEditor v-model="form.content" />
                </div>

                <div class="flex flex-col sm:flex-row gap-3 pt-2">
                    <button
                        v-if="!postMeta.isLive"
                        type="button"
                        :disabled="submitting"
                        @click="savePost('draft')"
                        class="w-full sm:w-auto px-5 py-2.5 rounded-lg border border-prim-700 bg-white text-prim-950 font-semibold text-sm hover:bg-prim-100 disabled:opacity-60"
                    >
                        Save as Draft
                    </button>
                    <button
                        type="submit"
                        :disabled="submitting"
                        class="w-full sm:w-auto px-6 py-2.5 rounded-lg bg-prim-700 hover:bg-prim-900 text-white font-semibold text-sm disabled:opacity-60"
                    >
                        {{ submitting ? 'Submitting...' : postMeta.isLive ? 'Submit Revision for Approval' : 'Submit for Approval' }}
                    </button>
                </div>
            </form>
        </div>
    </div>
</template>

<script setup lang="ts">
import RichTextEditor from '@/components/blog/RichTextEditor.vue';

definePageMeta({
    middleware: ['auth'],
});

useSeoMeta({
    title: 'Edit Blog Post | Helena Spa',
    robots: 'noindex, nofollow',
});

const route = useRoute();
const router = useRouter();
const toast = useToast();
const { apiFetch, getErrorMessage } = useAuth();

const categories = [
    'Wellness & Massage',
    'Ayurveda',
    'Skincare',
    'Ella Travel Guide',
    'Self-Care',
    'Spa Tips',
];

const loading = ref(true);
const loadError = ref('');
const errorMsg = ref('');
const submitting = ref(false);
const coverFile = ref<File | null>(null);
const coverPreview = ref('');

const postMeta = reactive({
    status: '',
    isLive: false,
    rejectionReason: '',
});

const form = reactive({
    title: '',
    category: 'Wellness & Massage',
    excerpt: '',
    imageAlt: '',
    content: '',
});

onMounted(async () => {
    try {
        const post = await apiFetch<any>(`/v1/blogs/my-posts/${route.params.id}`);
        form.title = post.title || '';
        form.category = post.category || 'Wellness & Massage';
        form.excerpt = post.excerpt || '';
        form.imageAlt = post.imageAlt || post.title || '';
        form.content = post.content || '';
        coverPreview.value = post.image || '';
        postMeta.status = post.status;
        postMeta.isLive = !!post.isLive;
        postMeta.rejectionReason = post.rejectionReason || '';
    } catch (err) {
        loadError.value = getErrorMessage(err, 'Could not load this post.');
    } finally {
        loading.value = false;
    }
});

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

const savePost = async (action: 'draft' | 'submit') => {
    errorMsg.value = '';
    submitting.value = true;
    try {
        const fd = new FormData();
        fd.append('title', form.title.trim());
        fd.append('category', form.category);
        fd.append('excerpt', form.excerpt.trim());
        fd.append('imageAlt', (form.imageAlt || form.title).trim());
        fd.append('content', form.content);
        fd.append('action', action);
        if (coverFile.value) {
            fd.append('image', coverFile.value);
        }
        const res = await apiFetch<{ message?: string }>(`/v1/blogs/my-posts/${route.params.id}`, {
            method: 'PATCH',
            body: fd,
        });
        toast.add({ title: res?.message || 'Changes saved.' });
        router.push('/profile');
    } catch (err) {
        errorMsg.value = getErrorMessage(err, 'Failed to save changes.');
    } finally {
        submitting.value = false;
    }
};
</script>
