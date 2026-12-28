<template>
    <div v-if="siteKey" class="my-3 flex justify-center">
        <div ref="containerRef"></div>
    </div>
</template>

<script setup lang="ts">
const emit = defineEmits<{
    (e: 'update:modelValue', token: string): void;
}>();

defineProps<{
    modelValue?: string;
}>();

const config = useRuntimeConfig();
const siteKey = computed(() => (config.public.turnstileSiteKey as string) || '');
const containerRef = ref<HTMLElement | null>(null);
let widgetId: string | null = null;

const reset = () => {
    emit('update:modelValue', '');
    if (import.meta.client && widgetId && (window as any).turnstile) {
        (window as any).turnstile.reset(widgetId);
    }
};

defineExpose({ reset, enabled: computed(() => !!siteKey.value) });

const renderWidget = () => {
    if (!import.meta.client || !siteKey.value || !containerRef.value || !(window as any).turnstile) return;
    if (widgetId) return;
    widgetId = (window as any).turnstile.render(containerRef.value, {
        sitekey: siteKey.value,
        callback: (token: string) => emit('update:modelValue', token),
        'expired-callback': () => emit('update:modelValue', ''),
        'error-callback': () => emit('update:modelValue', ''),
    });
};

onMounted(() => {
    if (!siteKey.value) return;
    if ((window as any).turnstile) {
        renderWidget();
        return;
    }
    const existing = document.querySelector('script[data-turnstile="true"]');
    if (existing) {
        existing.addEventListener('load', renderWidget, { once: true });
        return;
    }
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    script.defer = true;
    script.dataset.turnstile = 'true';
    script.onload = renderWidget;
    document.head.appendChild(script);
});

onBeforeUnmount(() => {
    if (import.meta.client && widgetId && (window as any).turnstile) {
        (window as any).turnstile.remove(widgetId);
        widgetId = null;
    }
});
</script>
