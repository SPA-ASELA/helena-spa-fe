<template>
    <div class="min-h-screen nav-size-box bg-prim-50">
        <div class="px-4 py-12 sm:py-20">
            <div class="ui-sans max-w-md mx-auto bg-white rounded-2xl shadow-md border border-prim-100 p-6 sm:p-8 text-center">
                <h1 class="font-aclonica text-2xl font-bold text-prim-950 mb-4">Email Verification</h1>

                <div v-if="status === 'loading'" class="py-4 space-y-2">
                    <div class="w-8 h-8 mx-auto rounded-full border-4 border-prim-100 border-t-prim-700 animate-spin"></div>
                    <p class="text-sm text-gray-600">Verifying your email address...</p>
                </div>

                <div v-else-if="status === 'success'" class="space-y-5">
                    <div class="w-12 h-12 mx-auto rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-2xl font-bold">
                        &#10003;
                    </div>
                    <p class="text-emerald-800 text-sm font-medium">
                        Your email address has been verified! You can now write and submit blog posts.
                    </p>
                    <nuxt-link
                        :to="isAuthenticated ? '/profile' : '/login'"
                        class="inline-block px-6 py-2.5 rounded-lg bg-prim-700 text-white text-sm font-semibold hover:bg-prim-900"
                    >
                        {{ isAuthenticated ? 'Go to My Profile' : 'Log In to Continue' }}
                    </nuxt-link>
                </div>

                <div v-else class="space-y-5">
                    <div class="w-12 h-12 mx-auto rounded-full bg-rose-100 text-rose-700 flex items-center justify-center text-2xl font-bold">
                        !
                    </div>
                    <p class="text-rose-700 text-sm">{{ message }}</p>
                    <div class="flex flex-col sm:flex-row gap-3 justify-center">
                        <button
                            v-if="isAuthenticated"
                            type="button"
                            :disabled="resending"
                            @click="resend"
                            class="px-5 py-2.5 rounded-lg bg-amber-600 text-white text-sm font-semibold hover:bg-amber-700 disabled:opacity-60"
                        >
                            {{ resending ? 'Sending...' : 'Resend Link' }}
                        </button>
                        <nuxt-link
                            :to="isAuthenticated ? '/profile' : '/login'"
                            class="px-5 py-2.5 rounded-lg bg-prim-700 text-white text-sm font-semibold hover:bg-prim-900"
                        >
                            {{ isAuthenticated ? 'Back to Profile' : 'Go to Login' }}
                        </nuxt-link>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
useSeoMeta({
    title: 'Verify Email | Helena Spa',
    robots: 'noindex, nofollow',
});

const route = useRoute();
const toast = useToast();
const { apiBase, initAuth, refreshMe, sendVerificationEmail, isAuthenticated, getErrorMessage } = useAuth();
const status = ref<'loading' | 'success' | 'error'>('loading');
const message = ref('This verification link is invalid or has expired.');
const resending = ref(false);

onMounted(async () => {
    await initAuth();
    const token = typeof route.query.token === 'string' ? route.query.token : '';
    if (!token) {
        status.value = 'error';
        message.value = 'No verification token found in the link.';
        return;
    }
    try {
        await $fetch(`${apiBase}/v1/auth/verify-email`, {
            method: 'POST',
            query: { token },
        });
        if (isAuthenticated.value) {
            await refreshMe();
        }
        status.value = 'success';
    } catch (err) {
        message.value = getErrorMessage(err, 'This verification link is invalid or has expired. Please request a new one.');
        status.value = 'error';
    }
});

const resend = async () => {
    resending.value = true;
    try {
        await sendVerificationEmail();
        toast.add({ title: 'A new verification email has been sent. Please check your inbox.' });
    } catch (err) {
        toast.add({ title: getErrorMessage(err, 'Could not resend verification email.'), color: 'red' });
    } finally {
        resending.value = false;
    }
};
</script>
