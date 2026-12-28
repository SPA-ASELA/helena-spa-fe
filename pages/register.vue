<template>
    <div class="min-h-screen nav-size-box bg-prim-50">
        <div class="px-4 py-10 sm:py-16">
            <div class="ui-sans max-w-md mx-auto bg-white rounded-2xl shadow-md border border-prim-100 p-6 sm:p-8">
                <h1 class="font-aclonica text-2xl sm:text-3xl font-bold text-prim-950 text-center mb-2">Create Account</h1>
                <p class="text-sm text-gray-600 text-center mb-6">Join Helena Spa to share wellness stories and spa tips.</p>

                <div v-if="errorMsg" class="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm">
                    {{ errorMsg }}
                </div>

                <form @submit.prevent="handleRegister" class="space-y-4">
                    <div>
                        <label for="reg-name" class="block text-sm font-semibold text-prim-950 mb-1.5">Full Name</label>
                        <input
                            id="reg-name"
                            v-model="name"
                            type="text"
                            required
                            minlength="2"
                            maxlength="80"
                            autocomplete="name"
                            class="w-full h-11 px-3.5 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-prim-500 focus:border-prim-500"
                            placeholder="Your full name"
                        />
                    </div>
                    <div>
                        <label for="reg-email" class="block text-sm font-semibold text-prim-950 mb-1.5">Email</label>
                        <input
                            id="reg-email"
                            v-model="email"
                            type="email"
                            required
                            autocomplete="email"
                            class="w-full h-11 px-3.5 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-prim-500 focus:border-prim-500"
                            placeholder="you@example.com"
                        />
                    </div>
                    <div>
                        <label for="reg-password" class="block text-sm font-semibold text-prim-950 mb-1.5">Password</label>
                        <div class="relative">
                            <input
                                id="reg-password"
                                v-model="password"
                                :type="showPassword ? 'text' : 'password'"
                                required
                                minlength="8"
                                autocomplete="new-password"
                                class="w-full h-11 pl-3.5 pr-16 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-prim-500 focus:border-prim-500"
                                placeholder="Min 8 chars, letters & numbers"
                            />
                            <button
                                type="button"
                                @click="showPassword = !showPassword"
                                class="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-gray-500 hover:text-prim-900"
                            >
                                {{ showPassword ? 'Hide' : 'Show' }}
                            </button>
                        </div>
                        <p class="text-xs text-gray-500 mt-1">At least 8 characters, including 1 letter and 1 number.</p>
                    </div>

                    <TurnstileWidget ref="turnstileRef" v-model="captchaToken" />

                    <p class="text-xs text-gray-500 leading-relaxed">
                        By creating an account, you agree to our
                        <nuxt-link to="/terms-conditions" class="text-prim-900 underline">Terms &amp; Conditions</nuxt-link>
                        and
                        <nuxt-link to="/privacy-policy" class="text-prim-900 underline">Privacy Policy</nuxt-link>.
                    </p>

                    <button
                        type="submit"
                        :disabled="submitting"
                        class="w-full h-11 rounded-lg bg-prim-700 hover:bg-prim-900 disabled:opacity-60 text-white text-sm font-semibold transition-colors"
                    >
                        {{ submitting ? 'Creating account...' : 'Sign Up' }}
                    </button>
                </form>

                <GoogleSignInButton @credential="handleGoogle" />

                <p class="text-center text-sm text-gray-600 mt-6">
                    Already have an account?
                    <nuxt-link to="/login" class="text-prim-900 font-semibold hover:underline">Log in</nuxt-link>
                </p>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import TurnstileWidget from '@/components/global/TurnstileWidget.vue';
import GoogleSignInButton from '@/components/global/GoogleSignInButton.vue';

useSeoMeta({
    title: 'Register | Helena Spa',
    robots: 'noindex, nofollow',
});

const router = useRouter();
const toast = useToast();
const { register, loginWithGoogle, requireEmailVerification, getErrorMessage, isAuthenticated } = useAuth();

const name = ref('');
const email = ref('');
const password = ref('');
const showPassword = ref(false);
const captchaToken = ref('');
const errorMsg = ref('');
const submitting = ref(false);
const turnstileRef = ref<{ reset: () => void } | null>(null);

watchEffect(() => {
    if (isAuthenticated.value) {
        router.replace('/profile');
    }
});

const handleRegister = async () => {
    errorMsg.value = '';
    if (name.value.trim().length < 2) {
        errorMsg.value = 'Please enter your full name (at least 2 characters).';
        return;
    }
    if (password.value.length < 8 || !/[a-zA-Z]/.test(password.value) || !/\d/.test(password.value)) {
        errorMsg.value = 'Password must be at least 8 characters and include a letter and a number.';
        return;
    }
    submitting.value = true;
    try {
        await register(name.value.trim(), email.value.trim(), password.value, captchaToken.value);
        toast.add({
            title: requireEmailVerification.value
                ? 'Account created! Please check your email to verify your address.'
                : 'Account created! Welcome to Helena Spa.',
        });
        router.push('/profile');
    } catch (err) {
        errorMsg.value = getErrorMessage(err, 'Registration failed.');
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
        router.push('/profile');
    } catch (err) {
        errorMsg.value = getErrorMessage(err, 'Google sign-in failed.');
    } finally {
        submitting.value = false;
    }
};
</script>
