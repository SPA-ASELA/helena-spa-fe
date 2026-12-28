<template>
    <div class="min-h-screen nav-size-box bg-prim-50">
        <div class="px-4 py-10 sm:py-16">
            <div class="ui-sans max-w-md mx-auto bg-white rounded-2xl shadow-md border border-prim-100 p-6 sm:p-8">
                <h1 class="font-aclonica text-2xl font-bold text-prim-950 text-center mb-2">Reset Password</h1>

                <div v-if="done" class="text-center space-y-4 mt-4">
                    <p class="text-emerald-700 text-sm font-medium">Your password has been updated. You can now log in.</p>
                    <nuxt-link to="/login" class="inline-block px-6 py-2.5 rounded-lg bg-prim-700 text-white text-sm font-semibold hover:bg-prim-900">
                        Go to Login
                    </nuxt-link>
                </div>

                <form v-else @submit.prevent="handleSubmit" class="space-y-4 mt-4">
                    <div v-if="errorMsg" class="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm">
                        {{ errorMsg }}
                    </div>
                    <div>
                        <label for="rp-password" class="block text-sm font-semibold text-prim-950 mb-1.5">New Password</label>
                        <div class="relative">
                            <input
                                id="rp-password"
                                v-model="password"
                                :type="showPassword ? 'text' : 'password'"
                                required
                                minlength="8"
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
                    </div>
                    <button
                        type="submit"
                        :disabled="submitting"
                        class="w-full h-11 rounded-lg bg-prim-700 hover:bg-prim-900 disabled:opacity-60 text-white text-sm font-semibold"
                    >
                        {{ submitting ? 'Updating...' : 'Update Password' }}
                    </button>
                </form>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
useSeoMeta({
    title: 'Reset Password | Helena Spa',
    robots: 'noindex, nofollow',
});

const route = useRoute();
const { apiBase, getErrorMessage } = useAuth();
const password = ref('');
const showPassword = ref(false);
const errorMsg = ref('');
const submitting = ref(false);
const done = ref(false);

const handleSubmit = async () => {
    const token = typeof route.query.token === 'string' ? route.query.token : '';
    if (!token) {
        errorMsg.value = 'Missing or invalid reset token.';
        return;
    }
    if (password.value.length < 8 || !/[a-zA-Z]/.test(password.value) || !/\d/.test(password.value)) {
        errorMsg.value = 'Password must be at least 8 characters and include a letter and a number.';
        return;
    }
    errorMsg.value = '';
    submitting.value = true;
    try {
        await $fetch(`${apiBase}/v1/auth/reset-password`, {
            method: 'POST',
            query: { token },
            body: { password: password.value },
        });
        done.value = true;
    } catch (err) {
        errorMsg.value = getErrorMessage(err, 'Password reset link is invalid or expired.');
    } finally {
        submitting.value = false;
    }
};
</script>
