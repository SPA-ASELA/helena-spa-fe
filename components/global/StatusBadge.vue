<template>
    <span
        class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize"
        :class="badgeClass"
    >
        {{ displayLabel }}
    </span>
</template>

<script setup lang="ts">
const props = defineProps<{
    status: string;
}>();

const normalized = computed(() => (props.status || '').toLowerCase());

const displayLabel = computed(() => {
    if (normalized.value === 'published') return 'Approved';
    return normalized.value || 'Draft';
});

const badgeClass = computed(() => {
    switch (normalized.value) {
        case 'approved':
        case 'published':
            return 'bg-emerald-100 text-emerald-800';
        case 'pending':
            return 'bg-amber-100 text-amber-800';
        case 'rejected':
            return 'bg-rose-100 text-rose-800';
        case 'unpublished':
            return 'bg-gray-200 text-gray-700';
        default:
            return 'bg-prim-100 text-prim-950';
    }
});
</script>
