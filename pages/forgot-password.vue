<template>
    <div class="min-h-screen nav-size-box bg-prim-50">
        <div class="px-4 py-10 sm:py-16">
            <div class="ui-sans max-w-md mx-auto bg-white rounded-2xl shadow-md border border-prim-100 p-6 sm:p-8">
                <h1 class="font-aclonica text-2xl font-bold text-prim-950 text-center mb-2">Forgot Password</h1>
                <p class="text-sm text-gray-600 text-center mb-6">Enter your email and we will send you a password reset link.</p>

                <div v-if="sent" class="p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm text-center">
                    If an account exists with that email, a reset link has been sent. Please check your inbox.
                </div>

                <form v-else @submit.prevent="handleSubmit" class="space-y-4">
                    <div v-if="errorMsg" class="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm">
                        {{ errorMsg }}
                    </div>
                    <div>
                        <label for="fp-email" class="block text-sm font-semibold text-prim-950 mb-1.5">Email</label>
                        <input
                            id="fp-email"
                            v-model="email"
                            type="email"
                            required
                            class="w-full h-11 px-3.5 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-prim-500 focus:border-prim-500"
                            placeholder="you@example.com"
                        />
                    </div>
                    <TurnstileWidget ref="turnstileRef" v-model="captchaToken" />
                    <button
                        type="submit"
                        :disabled="submitting"
                        class="w-full h-11 rounded-lg bg-prim-700 hover:bg-prim-900 disabled:opacity-60 text-white text-sm font-semibold"
                    >
                        {{ submitting ? 'Sending...' : 'Send Reset Link' }}
                    </button>
                </form>

                <p class="text-center text-sm text-gray-600 mt-6">
                    <nuxt-link to="/login" class="text-prim-900 font-semibold hover:underline">&larr; Back to Login</nuxt-link>
                </p>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import TurnstileWidget from '@/components/global/TurnstileWidget.vue';

useSeoMeta({
    title: 'Forgot Password | Helena Spa',
    robots: 'noindex, nofollow',
});

const { apiBase, getErrorMessage } = useAuth();
const email = ref('');
const captchaToken = ref('');
const errorMsg = ref('');
const submitting = ref(false);
const sent = ref(false);
const turnstileRef = ref<{ reset: () => void } | null>(null);

const handleSubmit = async () => {
    errorMsg.value = '';
    submitting.value = true;
    try {
        await $fetch(`${apiBase}/v1/auth/forgot-password`, {
            method: 'POST',
            body: { email: email.value.trim(), captchaToken: captchaToken.value },
        });
        sent.value = true;
    } catch (err) {
        errorMsg.value = getErrorMessage(err);
        turnstileRef.value?.reset();
    } finally {
        submitting.value = false;
    }
};
</script>
