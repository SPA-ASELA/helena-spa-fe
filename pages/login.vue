<template>
    <div class="min-h-screen nav-size-box bg-prim-50">
        <div class="px-4 py-10 sm:py-16">
            <div class="ui-sans max-w-md mx-auto bg-white rounded-2xl shadow-md border border-prim-100 p-6 sm:p-8">
                <h1 class="font-aclonica text-2xl sm:text-3xl font-bold text-prim-950 text-center mb-2">Welcome Back</h1>
                <p class="text-sm text-gray-600 text-center mb-6">Log in to manage your profile and blog posts.</p>

                <div v-if="errorMsg" class="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm">
                    {{ errorMsg }}
                </div>

                <form @submit.prevent="handleLogin" class="space-y-4">
                    <div>
                        <label for="login-email" class="block text-sm font-semibold text-prim-950 mb-1.5">Email or Username</label>
                        <input
                            id="login-email"
                            v-model="email"
                            type="text"
                            inputmode="email"
                            required
                            autocomplete="username"
                            class="w-full h-11 px-3.5 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-prim-500 focus:border-prim-500"
                            placeholder="you@example.com"
                        />
                    </div>
                    <div>
                        <div class="flex items-center justify-between mb-1.5">
                            <label for="login-password" class="block text-sm font-semibold text-prim-950">Password</label>
                            <nuxt-link to="/forgot-password" class="text-xs font-medium text-prim-900 hover:underline">Forgot password?</nuxt-link>
                        </div>
                        <div class="relative">
                            <input
                                id="login-password"
                                v-model="password"
                                :type="showPassword ? 'text' : 'password'"
                                required
                                autocomplete="current-password"
                                class="w-full h-11 pl-3.5 pr-16 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-prim-500 focus:border-prim-500"
                                placeholder="Enter your password"
                            />
                            <button
                                type="button"
                                @click="showPassword = !showPassword"
                                class="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-gray-500 hover:text-prim-900"
                            >
                                {{ showPassword ? 'Hide' : 'Show' }}
                            </button>
                        </div>
                    </div>

                    <TurnstileWidget ref="turnstileRef" v-model="captchaToken" />

                    <button
                        type="submit"
                        :disabled="submitting"
                        class="w-full h-11 rounded-lg bg-prim-700 hover:bg-prim-900 disabled:opacity-60 text-white text-sm font-semibold transition-colors"
                    >
                        {{ submitting ? 'Signing in...' : 'Log In' }}
                    </button>
                </form>

                <GoogleSignInButton @credential="handleGoogle" />

                <p class="text-center text-sm text-gray-600 mt-6">
                    New here?
                    <nuxt-link to="/register" class="text-prim-900 font-semibold hover:underline">Create an account</nuxt-link>
                </p>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import TurnstileWidget from '@/components/global/TurnstileWidget.vue';
import GoogleSignInButton from '@/components/global/GoogleSignInButton.vue';

useSeoMeta({
    title: 'Login | Helena Spa',
    robots: 'noindex, nofollow',
});

const route = useRoute();
const router = useRouter();
const { login, loginWithGoogle, getErrorMessage, isAuthenticated } = useAuth();

const email = ref('');
const password = ref('');
const showPassword = ref(false);
const captchaToken = ref('');
const errorMsg = ref('');
const submitting = ref(false);
const turnstileRef = ref<{ reset: () => void } | null>(null);

watchEffect(() => {
    if (isAuthenticated.value) {
        const redirect = typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/')
            ? route.query.redirect
            : '/profile';
        router.replace(redirect);
    }
});

const handleLogin = async () => {
    errorMsg.value = '';
    submitting.value = true;
    try {
        await login(email.value.trim(), password.value, captchaToken.value);
    } catch (err) {
        errorMsg.value = getErrorMessage(err, 'Invalid email or password.');
        turnstileRef.value?.reset();
    } finally {
        submitting.value = false;
    }
};

const handleGoogle = async (idToken: string) => {
    errorMsg.value = '';
    submitting.value = true;
    try {
        await loginWithGoogle(idToken);
    } catch (err) {
        errorMsg.value = getErrorMessage(err, 'Google sign-in failed.');
    } finally {
        submitting.value = false;
    }
};
</script>
