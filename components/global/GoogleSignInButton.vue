<template>
    <div v-if="clientId" class="mt-4">
        <div class="relative flex items-center my-4">
            <div class="flex-grow border-t border-prim-100"></div>
            <span class="mx-3 text-xs text-gray-500 uppercase">or</span>
            <div class="flex-grow border-t border-prim-100"></div>
        </div>
        <div ref="btnRef" class="flex justify-center"></div>
    </div>
</template>

<script setup lang="ts">
const emit = defineEmits<{
    (e: 'credential', idToken: string): void;
}>();

const config = useRuntimeConfig();
const clientId = computed(() => (config.public.googleClientId as string) || '');
const btnRef = ref<HTMLElement | null>(null);

const initGoogle = () => {
    if (!import.meta.client || !clientId.value || !btnRef.value || !(window as any).google?.accounts?.id) return;
    (window as any).google.accounts.id.initialize({
        client_id: clientId.value,
        callback: (response: { credential?: string }) => {
            if (response?.credential) {
                emit('credential', response.credential);
            }
        },
    });
    (window as any).google.accounts.id.renderButton(btnRef.value, {
        theme: 'outline',
        size: 'large',
        width: 300,
    });
};

onMounted(() => {
    if (!clientId.value) return;
    if ((window as any).google?.accounts?.id) {
        initGoogle();
        return;
    }
    const existing = document.querySelector('script[data-google-gsi="true"]');
    if (existing) {
        existing.addEventListener('load', initGoogle, { once: true });
        return;
    }
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.dataset.googleGsi = 'true';
    script.onload = initGoogle;
    document.head.appendChild(script);
});
</script>
