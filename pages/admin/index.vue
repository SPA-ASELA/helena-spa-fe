<template>
    <div class="min-h-screen nav-size-box bg-prim-50">
        <!-- Clear message when logged in with a regular (non-admin) account -->
        <div v-if="!isAdmin" class="ui-sans max-w-lg mx-auto px-4 py-14 sm:py-20">
            <div class="bg-white rounded-2xl shadow-md border border-prim-100 p-6 sm:p-8 text-center space-y-4">
                <div class="w-12 h-12 mx-auto rounded-full bg-amber-100 text-amber-700 flex items-center justify-center text-2xl font-bold">
                    !
                </div>
                <h1 class="font-aclonica text-2xl font-bold text-prim-950">Admin Access Required</h1>
                <p class="text-sm text-gray-600 leading-relaxed">
                    You are currently signed in as <strong>{{ user?.email }}</strong> (role: <code>{{ user?.role || 'user' }}</code>).
                    Only an account with <code>role: "admin"</code> can review and approve blog posts.
                </p>
                <div class="p-3 rounded-lg bg-prim-50 border border-prim-100 text-xs text-prim-950 text-left leading-relaxed">
                    To make this account an admin, update its document in MongoDB (<code>users</code> collection) and set
                    <code>role: "admin"</code>, then log out and log back in.
                </div>
                <div class="flex flex-col sm:flex-row gap-3 justify-center pt-2">
                    <button
                        type="button"
                        @click="switchAccount"
                        class="px-5 py-2.5 rounded-lg bg-prim-700 hover:bg-prim-900 text-white text-sm font-semibold"
                    >
                        Log Out &amp; Switch Account
                    </button>
                    <nuxt-link
                        to="/profile"
                        class="px-5 py-2.5 rounded-lg border border-prim-700 bg-white text-prim-950 text-sm font-semibold hover:bg-prim-100"
                    >
                        Back to Profile
                    </nuxt-link>
                </div>
            </div>
        </div>

        <div v-else class="ui-sans max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
            <!-- Header -->
            <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 class="font-aclonica text-2xl sm:text-3xl font-bold text-prim-950">Admin Panel</h1>
                    <p class="text-sm text-gray-600 mt-1">Review blog submissions, pending revisions, and user accounts.</p>
                </div>
                <div class="flex flex-wrap gap-2.5">
                    <nuxt-link to="/profile" class="px-4 py-2 rounded-lg border border-prim-700 bg-white text-prim-950 text-sm font-semibold hover:bg-prim-100">
                        My Profile
                    </nuxt-link>
                    <button
                        type="button"
                        @click="handleLogout"
                        class="px-4 py-2 rounded-lg border border-rose-500 bg-white text-rose-700 text-sm font-semibold hover:bg-rose-50"
                    >
                        Log Out
                    </button>
                </div>
            </div>

            <!-- Scrollable Tabs on Mobile -->
            <div class="flex gap-2 overflow-x-auto no-scrollbar border-b border-prim-100 pb-3">
                <button
                    v-for="tab in tabs"
                    :key="tab.key"
                    type="button"
                    @click="activeTab = tab.key"
                    class="flex-shrink-0 whitespace-nowrap px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
                    :class="activeTab === tab.key ? 'bg-prim-700 text-white' : 'bg-white text-prim-950 border border-prim-100 hover:bg-prim-100'"
                >
                    {{ tab.label }}
                    <span
                        v-if="tab.count !== undefined"
                        class="ml-1.5 px-1.5 py-0.5 rounded-full text-xs"
                        :class="activeTab === tab.key ? 'bg-white/25 text-white' : 'bg-prim-100 text-prim-950'"
                    >
                        {{ tab.count }}
                    </span>
                </button>
            </div>

            <!-- Pending Posts -->
            <div v-if="activeTab === 'pending'" class="space-y-4">
                <div v-if="loading" class="bg-white rounded-xl p-10 text-center text-sm text-gray-500">Loading...</div>
                <div v-else-if="pendingPosts.length === 0" class="bg-white rounded-xl p-10 text-center text-sm text-gray-500">
                    No pending posts waiting for review.
                </div>
                <div
                    v-for="post in pendingPosts"
                    :key="post.id"
                    class="bg-white rounded-2xl shadow-sm border border-prim-100 p-4 sm:p-5 flex flex-col md:flex-row gap-4 sm:gap-5"
                >
                    <img :src="post.image" :alt="post.title" loading="lazy" class="w-full md:w-44 h-44 md:h-32 object-cover rounded-xl flex-shrink-0" />
                    <div class="flex-1 min-w-0">
                        <div class="flex flex-wrap items-center gap-2 mb-1.5">
                            <StatusBadge :status="post.status" />
                            <span class="text-xs text-gray-600">{{ post.category }}</span>
                            <span class="text-xs text-gray-400 break-all">&bull; by {{ post.authorName }} ({{ post.authorEmail }})</span>
                        </div>
                        <h2 class="text-lg font-bold text-prim-950 break-words">{{ post.title }}</h2>
                        <p class="text-sm text-gray-600 line-clamp-2 mt-1 break-words">{{ post.excerpt }}</p>
                        <div class="flex flex-wrap gap-2 mt-4">
                            <button @click="openPreview(post, false)" class="px-3 py-1.5 rounded-lg border border-prim-700 text-prim-950 text-xs font-semibold hover:bg-prim-100">Preview</button>
                            <button @click="approvePost(post)" class="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700">Approve</button>
                            <button @click="rejectPost(post)" class="px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-semibold hover:bg-amber-700">Reject</button>
                            <button @click="deletePost(post)" class="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700">Delete</button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Pending Revisions -->
            <div v-if="activeTab === 'revisions'" class="space-y-4">
                <div v-if="loading" class="bg-white rounded-xl p-10 text-center text-sm text-gray-500">Loading...</div>
                <div v-else-if="pendingRevisions.length === 0" class="bg-white rounded-xl p-10 text-center text-sm text-gray-500">
                    No pending revisions.
                </div>
                <div
                    v-for="rev in pendingRevisions"
                    :key="rev.id"
                    class="bg-white rounded-2xl shadow-sm border border-prim-100 p-4 sm:p-5 flex flex-col md:flex-row gap-4 sm:gap-5"
                >
                    <img :src="rev.image" :alt="rev.title" loading="lazy" class="w-full md:w-44 h-44 md:h-32 object-cover rounded-xl flex-shrink-0" />
                    <div class="flex-1 min-w-0">
                        <div class="flex flex-wrap items-center gap-2 mb-1.5">
                            <span class="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-sky-100 text-sky-800">Revision</span>
                            <span class="text-xs text-gray-600">{{ rev.category }}</span>
                            <span class="text-xs text-gray-400">&bull; by {{ rev.authorName }}</span>
                        </div>
                        <p class="text-xs text-gray-500 mb-1 break-words">Currently live: <strong>{{ rev.currentTitle }}</strong></p>
                        <h2 class="text-lg font-bold text-prim-950 break-words">Proposed: {{ rev.title }}</h2>
                        <p class="text-sm text-gray-600 line-clamp-2 mt-1 break-words">{{ rev.excerpt }}</p>
                        <div class="flex flex-wrap gap-2 mt-4">
                            <button @click="openPreview(rev, true)" class="px-3 py-1.5 rounded-lg border border-prim-700 text-prim-950 text-xs font-semibold hover:bg-prim-100">Preview Revision</button>
                            <button @click="approveRevision(rev)" class="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700">Approve &amp; Publish</button>
                            <button @click="rejectRevision(rev)" class="px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-semibold hover:bg-amber-700">Reject Revision</button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- All Posts -->
            <div v-if="activeTab === 'all'" class="space-y-4">
                <div class="flex flex-wrap gap-2 items-center">
                    <select v-model="statusFilter" @change="fetchAllPosts" class="h-10 px-3.5 rounded-lg border border-gray-300 bg-white text-gray-900 text-sm">
                        <option value="">All Statuses</option>
                        <option value="approved">Approved</option>
                        <option value="published">Published (legacy)</option>
                        <option value="pending">Pending</option>
                        <option value="draft">Draft</option>
                        <option value="rejected">Rejected</option>
                        <option value="unpublished">Unpublished</option>
                    </select>
                </div>

                <div class="bg-white rounded-2xl shadow-sm border border-prim-100 overflow-x-auto">
                    <table class="min-w-[640px] w-full text-sm">
                        <thead class="bg-prim-100 text-prim-950">
                            <tr>
                                <th class="py-3 px-4 text-left font-semibold">Title</th>
                                <th class="py-3 px-4 text-left font-semibold">Author</th>
                                <th class="py-3 px-4 text-left font-semibold">Category</th>
                                <th class="py-3 px-4 text-left font-semibold">Status</th>
                                <th class="py-3 px-4 text-right font-semibold">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="post in allPosts" :key="post.id" class="border-t border-prim-100/70">
                                <td class="py-3 px-4 font-semibold text-prim-950 max-w-[240px] truncate">{{ post.title }}</td>
                                <td class="py-3 px-4 text-gray-600 whitespace-nowrap">{{ post.authorName }}</td>
                                <td class="py-3 px-4 text-gray-600 whitespace-nowrap">{{ post.category }}</td>
                                <td class="py-3 px-4"><StatusBadge :status="post.status" /></td>
                                <td class="py-3 px-4 text-right whitespace-nowrap space-x-3">
                                    <button @click="openPreview(post, false)" class="text-xs font-semibold text-prim-900 hover:underline">Preview</button>
                                    <button
                                        v-if="post.status !== 'approved' && post.status !== 'published'"
                                        @click="approvePost(post)"
                                        class="text-xs font-semibold text-emerald-700 hover:underline"
                                    >
                                        Approve
                                    </button>
                                    <button
                                        v-if="post.status === 'approved' || post.status === 'published'"
                                        @click="unpublishPost(post)"
                                        class="text-xs font-semibold text-amber-700 hover:underline"
                                    >
                                        Unpublish
                                    </button>
                                    <button @click="deletePost(post)" class="text-xs font-semibold text-rose-700 hover:underline">Delete</button>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- Users -->
            <div v-if="activeTab === 'users'" class="space-y-4">
                <div class="bg-white rounded-2xl shadow-sm border border-prim-100 overflow-x-auto">
                    <table class="min-w-[600px] w-full text-sm">
                        <thead class="bg-prim-100 text-prim-950">
                            <tr>
                                <th class="py-3 px-4 text-left font-semibold">Name</th>
                                <th class="py-3 px-4 text-left font-semibold">Email</th>
                                <th class="py-3 px-4 text-left font-semibold">Role</th>
                                <th class="py-3 px-4 text-left font-semibold">Verified</th>
                                <th class="py-3 px-4 text-left font-semibold">Status</th>
                                <th class="py-3 px-4 text-right font-semibold">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="u in users" :key="u.id" class="border-t border-prim-100/70">
                                <td class="py-3 px-4 font-semibold text-prim-950 whitespace-nowrap">{{ u.name }}</td>
                                <td class="py-3 px-4 text-gray-600">{{ u.email }}</td>
                                <td class="py-3 px-4 uppercase text-xs font-bold">{{ u.role }}</td>
                                <td class="py-3 px-4">{{ u.isEmailVerified ? 'Yes' : 'No' }}</td>
                                <td class="py-3 px-4">
                                    <span
                                        class="px-2 py-0.5 rounded-full text-xs font-semibold"
                                        :class="u.isBlocked ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'"
                                    >
                                        {{ u.isBlocked ? 'Blocked' : 'Active' }}
                                    </span>
                                </td>
                                <td class="py-3 px-4 text-right whitespace-nowrap">
                                    <button
                                        v-if="u.role !== 'admin'"
                                        @click="toggleBlockUser(u)"
                                        class="text-xs font-semibold hover:underline"
                                        :class="u.isBlocked ? 'text-emerald-700' : 'text-rose-700'"
                                    >
                                        {{ u.isBlocked ? 'Unblock' : 'Block' }}
                                    </button>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>

        <!-- Preview Modal -->
        <div v-if="previewItem" @click="previewItem = null" class="ui-sans fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-3 sm:p-6">
            <div @click.stop class="bg-white rounded-2xl max-w-3xl w-full max-h-[88vh] overflow-y-auto p-5 sm:p-6 shadow-2xl">
                <div class="flex items-start justify-between gap-4 mb-4">
                    <div class="min-w-0">
                        <span v-if="previewIsRevision" class="inline-block mb-1 px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-800 text-xs font-semibold">Pending Revision Preview</span>
                        <h2 class="text-xl sm:text-2xl font-bold text-prim-950 break-words">{{ previewItem.title }}</h2>
                        <p class="text-xs text-gray-500 mt-1">{{ previewItem.category }} &bull; by {{ previewItem.authorName }}</p>
                    </div>
                    <button @click="previewItem = null" aria-label="Close preview" class="p-2 rounded-lg hover:bg-gray-100 flex-shrink-0">
                        <UIcon name="i-material-symbols:close" class="w-5 h-5" />
                    </button>
                </div>
                <img :src="previewItem.image" :alt="previewItem.title" class="w-full max-h-72 object-cover rounded-xl mb-5" />
                <div class="prose max-w-none text-gray-800" v-html="previewItem.content"></div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import Swal from 'sweetalert2';
import StatusBadge from '@/components/global/StatusBadge.vue';

definePageMeta({
    middleware: ['admin'],
});

useSeoMeta({
    title: 'Admin Panel | Helena Spa',
    robots: 'noindex, nofollow',
});

const router = useRouter();
const toast = useToast();
const { user, isAdmin, apiFetch, logout, getErrorMessage } = useAuth();

const activeTab = ref<'pending' | 'revisions' | 'all' | 'users'>('pending');
const loading = ref(true);
const statusFilter = ref('');

const pendingPosts = ref<any[]>([]);
const pendingRevisions = ref<any[]>([]);
const allPosts = ref<any[]>([]);
const users = ref<any[]>([]);

const previewItem = ref<any | null>(null);
const previewIsRevision = ref(false);

const tabs = computed(() => [
    { key: 'pending' as const, label: 'Pending Posts', count: pendingPosts.value.length },
    { key: 'revisions' as const, label: 'Revisions', count: pendingRevisions.value.length },
    { key: 'all' as const, label: 'All Posts', count: allPosts.value.length },
    { key: 'users' as const, label: 'Users', count: users.value.length },
]);

const fetchPending = async () => {
    const res = await apiFetch<{ results: any[] }>('/v1/blogs/admin/posts', {
        query: { status: 'pending', limit: 50 },
    });
    pendingPosts.value = res.results || [];
};

const fetchRevisions = async () => {
    const res = await apiFetch<{ results: any[] }>('/v1/blogs/admin/revisions');
    pendingRevisions.value = res.results || [];
};

const fetchAllPosts = async () => {
    const query: Record<string, any> = { limit: 100 };
    if (statusFilter.value) query.status = statusFilter.value;
    const res = await apiFetch<{ results: any[] }>('/v1/blogs/admin/posts', { query });
    allPosts.value = res.results || [];
};

const fetchUsers = async () => {
    const res = await apiFetch<{ results: any[] }>('/v1/users', { query: { limit: 100 } });
    users.value = res.results || [];
};

const refreshAll = async () => {
    if (!isAdmin.value) {
        loading.value = false;
        return;
    }
    loading.value = true;
    try {
        await Promise.all([fetchPending(), fetchRevisions(), fetchAllPosts(), fetchUsers()]);
    } catch (err) {
        toast.add({ title: getErrorMessage(err, 'Failed to load admin data.'), color: 'red' });
    } finally {
        loading.value = false;
    }
};

onMounted(refreshAll);

watch(isAdmin, (admin) => {
    if (admin) refreshAll();
});

const switchAccount = async () => {
    await logout();
    router.push('/login?redirect=/admin');
};

const openPreview = (item: any, isRevision: boolean) => {
    previewItem.value = item;
    previewIsRevision.value = isRevision;
};

const approvePost = async (post: any) => {
    try {
        await apiFetch(`/v1/blogs/admin/posts/${post.id}/approve`, { method: 'PATCH' });
        toast.add({ title: `Approved "${post.title}"` });
        await Promise.all([fetchPending(), fetchAllPosts()]);
    } catch (err) {
        toast.add({ title: getErrorMessage(err), color: 'red' });
    }
};

const rejectPost = async (post: any) => {
    const { value: reason, isConfirmed } = await Swal.fire({
        title: 'Reject Post',
        input: 'textarea',
        inputLabel: 'Reason (sent to the author)',
        inputPlaceholder: 'Explain what needs to be changed...',
        showCancelButton: true,
        inputValidator: (v) => (!v || v.trim().length < 3 ? 'Please enter a short reason.' : null),
    });
    if (!isConfirmed || !reason) return;
    try {
        await apiFetch(`/v1/blogs/admin/posts/${post.id}/reject`, {
            method: 'PATCH',
            body: { reason: reason.trim() },
        });
        toast.add({ title: 'Post rejected and author notified.' });
        await Promise.all([fetchPending(), fetchAllPosts()]);
    } catch (err) {
        toast.add({ title: getErrorMessage(err), color: 'red' });
    }
};

const unpublishPost = async (post: any) => {
    try {
        await apiFetch(`/v1/blogs/admin/posts/${post.id}/unpublish`, { method: 'PATCH' });
        toast.add({ title: 'Post unpublished.' });
        await fetchAllPosts();
    } catch (err) {
        toast.add({ title: getErrorMessage(err), color: 'red' });
    }
};

const deletePost = async (post: any) => {
    const res = await Swal.fire({
        title: 'Delete post permanently?',
        text: `"${post.title}" will be deleted.`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#CB3F59',
        confirmButtonText: 'Delete',
    });
    if (!res.isConfirmed) return;
    try {
        await apiFetch(`/v1/blogs/delete-blog/${post.id}`, { method: 'DELETE' });
        toast.add({ title: 'Post deleted.' });
        await Promise.all([fetchPending(), fetchRevisions(), fetchAllPosts()]);
    } catch (err) {
        toast.add({ title: getErrorMessage(err), color: 'red' });
    }
};

const approveRevision = async (rev: any) => {
    try {
        await apiFetch(`/v1/blogs/admin/revisions/${rev.id}/approve`, { method: 'PATCH' });
        toast.add({ title: 'Revision approved and published!' });
        await Promise.all([fetchRevisions(), fetchAllPosts()]);
    } catch (err) {
        toast.add({ title: getErrorMessage(err), color: 'red' });
    }
};

const rejectRevision = async (rev: any) => {
    const { value: reason, isConfirmed } = await Swal.fire({
        title: 'Reject Revision',
        input: 'textarea',
        inputLabel: 'Reason (sent to the author)',
        inputPlaceholder: 'Explain why the edit was not approved...',
        showCancelButton: true,
        inputValidator: (v) => (!v || v.trim().length < 3 ? 'Please enter a short reason.' : null),
    });
    if (!isConfirmed || !reason) return;
    try {
        await apiFetch(`/v1/blogs/admin/revisions/${rev.id}/reject`, {
            method: 'PATCH',
            body: { reason: reason.trim() },
        });
        toast.add({ title: 'Revision rejected.' });
        await fetchRevisions();
    } catch (err) {
        toast.add({ title: getErrorMessage(err), color: 'red' });
    }
};

const toggleBlockUser = async (u: any) => {
    try {
        await apiFetch(`/v1/users/${u.id}/block`, {
            method: 'PATCH',
            body: { isBlocked: !u.isBlocked },
        });
        toast.add({ title: u.isBlocked ? 'User unblocked.' : 'User blocked.' });
        await fetchUsers();
    } catch (err) {
        toast.add({ title: getErrorMessage(err), color: 'red' });
    }
};

const handleLogout = async () => {
    await logout();
    router.push('/');
};
</script>
