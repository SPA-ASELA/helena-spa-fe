<template>
    <div class="min-h-screen nav-size-box bg-prim-50">
        <div class="ui-sans max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6 sm:space-y-8">
            <!-- Header -->
            <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div class="min-w-0">
                    <h1 class="font-aclonica text-2xl sm:text-3xl font-bold text-prim-950">My Profile</h1>
                    <p class="text-sm text-gray-600 mt-1">Manage your account, profile photo, and blog articles.</p>
                </div>
                <div class="flex flex-wrap items-center gap-2.5">
                    <nuxt-link
                        v-if="isAdmin"
                        to="/admin"
                        class="px-4 py-2 rounded-lg bg-prim-950 text-white text-sm font-semibold hover:opacity-90 transition-opacity"
                    >
                        Admin Panel
                    </nuxt-link>
                    <nuxt-link
                        v-if="isVerified"
                        to="/blog/write"
                        class="px-4 py-2 rounded-lg bg-prim-700 text-white text-sm font-semibold hover:bg-prim-900 transition-colors"
                    >
                        + Write Blog Post
                    </nuxt-link>
                    <button
                        type="button"
                        @click="handleLogout"
                        class="px-4 py-2 rounded-lg border border-rose-500 text-rose-700 bg-white text-sm font-semibold hover:bg-rose-50 transition-colors"
                    >
                        Log Out
                    </button>
                </div>
            </div>

            <!-- Unverified email notice -->
            <div
                v-if="user && requireEmailVerification && !isVerified"
                class="p-4 sm:p-5 rounded-xl bg-amber-50 border border-amber-300 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
            >
                <div class="text-sm text-amber-900 leading-relaxed">
                    <p class="font-semibold">Please verify your email address</p>
                    <p class="text-xs sm:text-sm mt-0.5 break-all">
                        We sent a verification link to <strong>{{ user.email }}</strong>. Verify your email to write and submit blog posts.
                    </p>
                </div>
                <button
                    type="button"
                    :disabled="resending"
                    @click="resendVerification"
                    class="self-start sm:self-auto px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors"
                >
                    {{ resending ? 'Sending...' : 'Resend Verification Email' }}
                </button>
            </div>

            <!-- Profile Settings Card -->
            <div class="bg-white rounded-2xl shadow-sm border border-prim-100 p-5 sm:p-6">
                <div class="flex flex-wrap items-center justify-between gap-2 mb-5">
                    <h2 class="font-aclonica text-lg sm:text-xl font-bold text-prim-950">Profile Settings</h2>
                    <span
                        v-if="user"
                        class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold"
                        :class="isVerified ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'"
                    >
                        {{ isVerified ? 'Email Verified' : 'Unverified' }}
                    </span>
                </div>

                <form @submit.prevent="saveProfile" class="grid grid-cols-1 md:grid-cols-[150px_1fr] gap-6 items-start">
                    <div class="flex flex-col items-center gap-3">
                        <div class="w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden bg-prim-100 border-2 border-prim-500 flex items-center justify-center flex-shrink-0">
                            <img
                                v-if="avatarPreview || user?.avatar"
                                :src="avatarPreview || user?.avatar"
                                :alt="user?.name || 'Profile photo'"
                                class="w-full h-full object-cover"
                            />
                            <span v-else class="font-aclonica text-3xl font-bold text-prim-950">
                                {{ (user?.name || 'U').slice(0, 1).toUpperCase() }}
                            </span>
                        </div>
                        <label class="cursor-pointer px-3 py-1.5 rounded-lg border border-prim-700 text-xs font-semibold text-prim-950 hover:bg-prim-100 transition-colors">
                            Change Photo
                            <input type="file" accept="image/jpeg,image/png,image/webp" class="hidden" @change="onAvatarSelected" />
                        </label>
                        <p class="text-[11px] text-gray-500 text-center">JPG, PNG, WebP (max 2MB)</p>
                    </div>

                    <div class="space-y-4 min-w-0">
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label for="prof-name" class="block text-sm font-semibold text-prim-950 mb-1.5">Display Name</label>
                                <input
                                    id="prof-name"
                                    v-model="profileForm.name"
                                    type="text"
                                    required
                                    maxlength="80"
                                    class="w-full h-11 px-3.5 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-prim-500 focus:border-prim-500"
                                />
                            </div>
                            <div>
                                <label for="prof-email" class="block text-sm font-semibold text-prim-950 mb-1.5">Email</label>
                                <input
                                    id="prof-email"
                                    :value="user?.email"
                                    type="email"
                                    disabled
                                    class="w-full h-11 px-3.5 rounded-lg border border-gray-200 bg-gray-100 text-gray-500 cursor-not-allowed"
                                />
                            </div>
                        </div>
                        <div>
                            <label for="prof-bio" class="block text-sm font-semibold text-prim-950 mb-1.5">Short Bio</label>
                            <textarea
                                id="prof-bio"
                                v-model="profileForm.bio"
                                rows="3"
                                maxlength="300"
                                placeholder="Tell readers a little about yourself..."
                                class="w-full p-3.5 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-prim-500 focus:border-prim-500"
                            ></textarea>
                            <p class="text-xs text-gray-500 text-right mt-1">{{ profileForm.bio.length }}/300</p>
                        </div>
                        <button
                            type="submit"
                            :disabled="savingProfile"
                            class="w-full sm:w-auto px-6 py-2.5 rounded-lg bg-prim-700 hover:bg-prim-900 disabled:opacity-60 text-white text-sm font-semibold transition-colors"
                        >
                            {{ savingProfile ? 'Saving...' : 'Save Profile' }}
                        </button>
                    </div>
                </form>
            </div>

            <!-- My Blog Posts -->
            <div class="bg-white rounded-2xl shadow-sm border border-prim-100 p-5 sm:p-6">
                <div class="flex flex-wrap items-center justify-between gap-2 mb-5">
                    <h2 class="font-aclonica text-lg sm:text-xl font-bold text-prim-950">My Blog Posts</h2>
                    <span class="text-xs font-medium text-gray-500 bg-prim-50 px-2.5 py-1 rounded-full">{{ myPosts.length }} total</span>
                </div>

                <div v-if="loadingPosts" class="py-10 text-center text-sm text-gray-500">Loading your posts...</div>

                <div v-else-if="myPosts.length === 0" class="py-10 text-center space-y-3">
                    <p class="text-sm text-gray-600">You haven't written any blog posts yet.</p>
                    <nuxt-link
                        v-if="isVerified"
                        to="/blog/write"
                        class="inline-block px-5 py-2.5 rounded-lg bg-prim-700 text-white text-sm font-semibold hover:bg-prim-900"
                    >
                        Write Your First Post
                    </nuxt-link>
                    <p v-else class="text-xs text-amber-800">Verify your email above to start writing blog posts.</p>
                </div>

                <div v-else class="space-y-4">
                    <article
                        v-for="post in myPosts"
                        :key="post.id"
                        class="flex flex-col sm:flex-row gap-4 p-4 rounded-xl border border-prim-100 bg-prim-50/40"
                    >
                        <img
                            :src="post.image"
                            :alt="post.imageAlt || post.title"
                            loading="lazy"
                            class="w-full sm:w-40 h-40 sm:h-28 object-cover rounded-lg flex-shrink-0"
                        />
                        <div class="flex-1 min-w-0">
                            <div class="flex flex-wrap items-center gap-2 mb-1.5">
                                <StatusBadge :status="post.status" />
                                <span
                                    v-if="post.hasPendingRevision"
                                    class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-sky-100 text-sky-800"
                                >
                                    Revision Pending
                                </span>
                                <span class="text-xs text-gray-600">{{ post.category }}</span>
                                <span class="text-xs text-gray-400">&bull; {{ post.date }}</span>
                            </div>
                            <h3 class="text-base sm:text-lg font-bold text-prim-950 break-words leading-snug">{{ post.title }}</h3>
                            <p class="text-sm text-gray-600 line-clamp-2 mt-1 break-words">{{ post.excerpt }}</p>

                            <p
                                v-if="post.status === 'rejected' && post.rejectionReason"
                                class="mt-2.5 p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800 break-words"
                            >
                                <strong>Admin note:</strong> {{ post.rejectionReason }}
                            </p>
                            <p
                                v-else-if="post.latestRevision?.status === 'rejected' && post.latestRevision?.rejectionReason && !post.hasPendingRevision"
                                class="mt-2.5 p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800 break-words"
                            >
                                <strong>Last revision rejected:</strong> {{ post.latestRevision.rejectionReason }}
                            </p>

                            <div class="flex flex-wrap gap-2 mt-3.5">
                                <nuxt-link
                                    v-if="post.status === 'approved' || post.status === 'published'"
                                    :to="`/blog/${post.slug}`"
                                    class="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold hover:bg-emerald-100"
                                >
                                    View Live
                                </nuxt-link>
                                <nuxt-link
                                    :to="`/blog/edit/${post.id}`"
                                    class="px-3 py-1.5 rounded-lg bg-white text-prim-950 border border-prim-700 text-xs font-semibold hover:bg-prim-100"
                                >
                                    {{ (post.status === 'approved' || post.status === 'published') ? 'Edit (Creates Revision)' : 'Edit' }}
                                </nuxt-link>
                                <button
                                    type="button"
                                    @click="confirmDelete(post)"
                                    class="px-3 py-1.5 rounded-lg bg-white text-rose-700 border border-rose-300 text-xs font-semibold hover:bg-rose-50"
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    </article>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import Swal from 'sweetalert2';
import StatusBadge from '@/components/global/StatusBadge.vue';

definePageMeta({
    middleware: ['auth'],
});

useSeoMeta({
    title: 'My Profile | Helena Spa',
    robots: 'noindex, nofollow',
});

const router = useRouter();
const toast = useToast();
const { user, isAdmin, isVerified, requireEmailVerification, apiFetch, logout, refreshMe, sendVerificationEmail, getErrorMessage } = useAuth();

const profileForm = reactive({
    name: '',
    bio: '',
});
const avatarFile = ref<File | null>(null);
const avatarPreview = ref('');
const savingProfile = ref(false);
const resending = ref(false);
const loadingPosts = ref(true);
const myPosts = ref<any[]>([]);

const syncProfileForm = () => {
    if (user.value) {
        profileForm.name = user.value.name || '';
        profileForm.bio = user.value.bio || '';
    }
};

watch(user, (next, prev) => {
    if (next && !prev) syncProfileForm();
});

const fetchMyPosts = async () => {
    loadingPosts.value = true;
    try {
        const res = await apiFetch<{ results: any[] }>('/v1/blogs/my-posts');
        myPosts.value = res.results || [];
    } catch (err) {
        toast.add({ title: getErrorMessage(err, 'Failed to load your posts.'), color: 'red' });
    } finally {
        loadingPosts.value = false;
    }
};

onMounted(async () => {
    await refreshMe();
    syncProfileForm();
    await fetchMyPosts();
});

const onAvatarSelected = (event: Event) => {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        toast.add({ title: 'Only JPG, PNG, and WebP images are allowed.', color: 'red' });
        input.value = '';
        return;
    }
    if (file.size > 2 * 1024 * 1024) {
        toast.add({ title: 'Profile photo must be smaller than 2MB.', color: 'red' });
        input.value = '';
        return;
    }
    avatarFile.value = file;
    avatarPreview.value = URL.createObjectURL(file);
};

const saveProfile = async () => {
    savingProfile.value = true;
    try {
        const fd = new FormData();
        fd.append('name', profileForm.name.trim());
        fd.append('bio', profileForm.bio.trim());
        if (avatarFile.value) {
            fd.append('avatar', avatarFile.value);
        }
        const updated = await apiFetch('/v1/users/me', {
            method: 'PATCH',
            body: fd,
        });
        user.value = updated;
        avatarFile.value = null;
        avatarPreview.value = '';
        toast.add({ title: 'Profile updated successfully.' });
    } catch (err) {
        toast.add({ title: getErrorMessage(err, 'Failed to update profile.'), color: 'red' });
    } finally {
        savingProfile.value = false;
    }
};

const resendVerification = async () => {
    resending.value = true;
    try {
        await sendVerificationEmail();
        toast.add({ title: 'Verification email sent! Please check your inbox.' });
    } catch (err) {
        toast.add({ title: getErrorMessage(err, 'Could not send verification email.'), color: 'red' });
    } finally {
        resending.value = false;
    }
};

const confirmDelete = async (post: any) => {
    const result = await Swal.fire({
        title: 'Delete this post?',
        text: `"${post.title}" will be permanently removed.`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#CB3F59',
        confirmButtonText: 'Yes, delete it',
    });
    if (!result.isConfirmed) return;

    try {
        await apiFetch(`/v1/blogs/my-posts/${post.id}`, { method: 'DELETE' });
        myPosts.value = myPosts.value.filter((p) => p.id !== post.id);
        toast.add({ title: 'Post deleted.' });
    } catch (err) {
        toast.add({ title: getErrorMessage(err, 'Failed to delete post.'), color: 'red' });
    }
};

const handleLogout = async () => {
    await logout();
    router.push('/');
};
</script>
