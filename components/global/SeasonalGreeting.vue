<template>
    <ClientOnly>
        <div v-if="isVisible" class="seasonal-greeting-root" role="region" aria-label="Seasonal greeting">
            <!-- Lightweight GPU-composited snow layer (disabled on reduced motion) -->
            <div class="snow-layer pointer-events-none fixed inset-0 z-30 overflow-hidden" aria-hidden="true">
                <span
                    v-for="flake in snowflakes"
                    :key="flake.id"
                    class="snowflake"
                    :style="{
                        left: `${flake.left}%`,
                        width: `${flake.size}px`,
                        height: `${flake.size}px`,
                        opacity: flake.opacity,
                        animationDuration: `${flake.duration}s`,
                        animationDelay: `${flake.delay}s`,
                        '--drift': `${flake.drift}px`,
                    }"
                />
            </div>

            <!-- Compact, non-blocking festive card (stays clear of bottom AdSense anchor ads) -->
            <transition name="greeting-slide">
                <div
                    class="fixed top-[84px] lg:top-[108px] right-3 left-3 sm:left-auto sm:right-5 sm:w-[330px] z-40 rounded-xl border border-prim-500/70 bg-prim-950/95 text-prim-50 shadow-xl backdrop-blur-sm px-4 py-3.5"
                >
                    <div class="flex items-start gap-3">
                        <div class="flex-shrink-0 text-xl leading-none select-none mt-0.5" aria-hidden="true">
                            &#10052;&#65039;
                        </div>
                        <div class="flex-1 min-w-0">
                            <p class="text-sm font-bold text-prim-500 leading-snug">
                                Merry Christmas &amp; Happy New Year 2027
                            </p>
                            <p class="text-xs text-prim-100/90 mt-1 leading-relaxed">
                                Wishing you warmth, peace &amp; wellness from all of us at Helena Spa, Ella.
                            </p>
                        </div>
                        <button
                            type="button"
                            @click="dismiss"
                            aria-label="Close seasonal greeting"
                            class="flex-shrink-0 -mt-1 -mr-1 p-1.5 rounded-md text-prim-100/80 hover:text-white hover:bg-white/10 transition-colors focus:outline-none focus:ring-2 focus:ring-prim-500"
                        >
                            <UIcon name="i-material-symbols:close" class="w-4 h-4 block" />
                        </button>
                    </div>
                </div>
            </transition>
        </div>
    </ClientOnly>
</template>

<script setup lang="ts">
// Window: 20 Dec 2026 00:00:00 to 5 Jan 2027 23:59:59.999 Asia/Colombo (UTC+05:30)
const SEASON_START_UTC = Date.UTC(2026, 11, 19, 18, 30, 0);
const SEASON_END_UTC = Date.UTC(2027, 0, 5, 18, 29, 59, 999);
const STORAGE_KEY = 'helena_seasonal_greeting_2026_2027_closed';

const isVisible = ref(false);

// Deterministic snowflake positions/timings so rendering is lightweight & predictable
const snowflakes = [
    { id: 1, left: 4, size: 4, opacity: 0.7, duration: 11, delay: -2, drift: 18 },
    { id: 2, left: 11, size: 6, opacity: 0.5, duration: 15, delay: -6, drift: -16 },
    { id: 3, left: 18, size: 3, opacity: 0.8, duration: 9, delay: -1, drift: 12 },
    { id: 4, left: 26, size: 5, opacity: 0.6, duration: 13, delay: -8, drift: -20 },
    { id: 5, left: 33, size: 4, opacity: 0.65, duration: 12, delay: -4, drift: 15 },
    { id: 6, left: 41, size: 6, opacity: 0.45, duration: 16, delay: -10, drift: -14 },
    { id: 7, left: 49, size: 3, opacity: 0.75, duration: 10, delay: -3, drift: 10 },
    { id: 8, left: 57, size: 5, opacity: 0.55, duration: 14, delay: -7, drift: -18 },
    { id: 9, left: 65, size: 4, opacity: 0.7, duration: 11, delay: -5, drift: 20 },
    { id: 10, left: 73, size: 6, opacity: 0.5, duration: 15, delay: -9, drift: -12 },
    { id: 11, left: 81, size: 3, opacity: 0.75, duration: 10, delay: -2, drift: 16 },
    { id: 12, left: 88, size: 5, opacity: 0.6, duration: 13, delay: -11, drift: -20 },
    { id: 13, left: 95, size: 4, opacity: 0.65, duration: 12, delay: -6, drift: 12 },
    { id: 14, left: 22, size: 4, opacity: 0.5, duration: 14, delay: -12, drift: -10 },
];

const isWithinSeason = (nowMs: number) => nowMs >= SEASON_START_UTC && nowMs <= SEASON_END_UTC;

const dismiss = () => {
    isVisible.value = false;
    try {
        localStorage.setItem(STORAGE_KEY, '1');
    } catch {
        // Ignore storage errors (private mode / blocked storage)
    }
};

onMounted(() => {
    if (!isWithinSeason(Date.now())) return;
    try {
        if (localStorage.getItem(STORAGE_KEY) === '1') return;
    } catch {
        // Continue showing once if localStorage is unavailable
    }
    // Defer slightly after initial paint so LCP/FCP are never impacted
    const show = () => {
        isVisible.value = true;
    };
    if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
        (window as Window & { requestIdleCallback: (cb: () => void, opts?: { timeout: number }) => void }).requestIdleCallback(show, { timeout: 1500 });
    } else {
        setTimeout(show, 300);
    }
});
</script>

<style scoped>
.snowflake {
    position: absolute;
    top: -12px;
    border-radius: 9999px;
    background: #ffffff;
    box-shadow: 0 0 4px rgba(255, 255, 255, 0.6);
    will-change: transform;
    animation-name: snowfall;
    animation-timing-function: linear;
    animation-iteration-count: infinite;
}

@keyframes snowfall {
    0% {
        transform: translate3d(0, -12px, 0);
    }
    50% {
        transform: translate3d(var(--drift, 16px), 52vh, 0);
    }
    100% {
        transform: translate3d(0, 105vh, 0);
    }
}

.greeting-slide-enter-active,
.greeting-slide-leave-active {
    transition: opacity 0.25s ease, transform 0.25s ease;
}

.greeting-slide-enter-from,
.greeting-slide-leave-to {
    opacity: 0;
    transform: translateY(-8px);
}

@media (prefers-reduced-motion: reduce) {
    .snow-layer {
        display: none;
    }
}
</style>
