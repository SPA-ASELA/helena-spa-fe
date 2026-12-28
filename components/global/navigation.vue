<template>
    <transition name="nav-transition">
        <header
            class="drop-shadow-md z-40"
            :class="[isHomePage ? 'bg-white sticky top-0' : 'bg-prim-50 fixed left-0 top-0 right-0']"
        >
            <div class="max-w-[1500px] mx-auto px-4 md:px-8 py-2.5 lg:py-4 flex justify-between items-center gap-4">
                <nuxt-link to="/" class="flex-shrink-0">
                    <img class="w-[88px] lg:w-[100px] h-auto" src="@/assets/images/logo/logo.png" alt="LOGO - Helena Spa" />
                </nuxt-link>

                <!-- Desktop Navigation -->
                <nav class="hidden lg:flex items-center gap-4 xl:gap-7 min-w-0">
                    <nuxt-link
                        v-for="(item, index) in navigations"
                        :key="index"
                        :to="item.link"
                        class="whitespace-nowrap flex-shrink-0"
                    >
                        <div class="flex flex-col items-center">
                            <p class="font-bold text-sm xl:text-[15px] leading-tight">{{ item.titleLg }}</p>
                            <p class="text-[9px] xl:text-[10px] text-prim-700 leading-tight">{{ item.titleSm }}</p>
                        </div>
                    </nuxt-link>

                    <div class="h-7 w-px bg-prim-100 mx-0.5 flex-shrink-0"></div>

                    <template v-if="isAuthenticated">
                        <nuxt-link v-if="isAdmin" to="/admin" class="whitespace-nowrap flex-shrink-0">
                            <div class="flex flex-col items-center">
                                <p class="font-bold text-sm xl:text-[15px] leading-tight">Admin</p>
                                <p class="text-[9px] xl:text-[10px] text-prim-700 leading-tight">moderation</p>
                            </div>
                        </nuxt-link>
                        <nuxt-link
                            to="/profile"
                            class="whitespace-nowrap flex-shrink-0 flex items-center gap-2 px-3 py-1.5 rounded-full bg-prim-100 hover:bg-prim-500/40 text-prim-950 transition-colors"
                        >
                            <img
                                v-if="user?.avatar"
                                :src="user.avatar"
                                :alt="user.name"
                                class="w-6 h-6 rounded-full object-cover flex-shrink-0"
                            />
                            <span class="w-6 h-6 rounded-full bg-prim-700 text-white text-xs font-bold flex items-center justify-center flex-shrink-0" v-else>
                                {{ (user?.name || 'U').slice(0, 1).toUpperCase() }}
                            </span>
                            <span class="text-xs xl:text-sm font-bold max-w-[100px] truncate">{{ user?.name || 'Profile' }}</span>
                        </nuxt-link>
                        <button
                            type="button"
                            @click="handleLogout"
                            class="ui-sans whitespace-nowrap flex-shrink-0 px-3 py-1.5 rounded-full border border-prim-700 text-prim-950 hover:bg-rose-50 hover:border-rose-600 hover:text-rose-700 text-xs xl:text-sm font-semibold transition-colors"
                        >
                            Log Out
                        </button>
                    </template>
                    <nuxt-link
                        v-else
                        to="/login"
                        class="ui-sans whitespace-nowrap flex-shrink-0 px-4 py-1.5 rounded-full bg-prim-700 text-white text-sm font-semibold hover:bg-prim-900 transition-colors"
                    >
                        Login
                    </nuxt-link>
                </nav>

                <!-- Mobile Menu Button -->
                <button
                    type="button"
                    aria-label="Open navigation menu"
                    @click="isMobileSliderVisible = true"
                    class="w-9 h-9 flex-shrink-0 rounded-lg grid lg:hidden place-items-center bg-prim-700 text-white"
                >
                    <UIcon name="i-icon-park-outline:hamburger-button" class="w-6 h-6" />
                </button>
            </div>
        </header>
    </transition>

    <!-- Mobile Drawer -->
    <transition name="slider-transition">
        <div
            v-if="isMobileSliderVisible"
            @click="navigationClose()"
            class="flex lg:hidden justify-end fixed inset-0 bg-[#00000060] z-50"
        >
            <div
                @click.stop
                class="relative max-w-[320px] w-full h-full bg-prim-50 shadow-2xl overflow-y-auto px-6 py-8 flex flex-col"
            >
                <button
                    type="button"
                    aria-label="Close navigation menu"
                    @click="navigationClose()"
                    class="absolute top-4 right-4 p-2 rounded-lg text-prim-950 hover:bg-prim-100"
                >
                    <UIcon name="i-material-symbols:close" class="w-6 h-6 block" />
                </button>

                <div class="flex flex-col items-center gap-4 pt-6 pb-8 border-b border-prim-100">
                    <nuxt-link to="/" @click="navigationClose()">
                        <img class="w-[100px]" src="@/assets/images/logo/logo.png" alt="LOGO - Helena Spa" />
                    </nuxt-link>
                    <div v-if="isAuthenticated" class="flex items-center gap-2.5 bg-white border border-prim-100 rounded-full px-3 py-1.5 max-w-full">
                        <img v-if="user?.avatar" :src="user.avatar" :alt="user.name" class="w-7 h-7 rounded-full object-cover flex-shrink-0" />
                        <span v-else class="w-7 h-7 rounded-full bg-prim-700 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                            {{ (user?.name || 'U').slice(0, 1).toUpperCase() }}
                        </span>
                        <span class="ui-sans text-sm font-semibold text-prim-950 truncate">{{ user?.name }}</span>
                    </div>
                </div>

                <nav class="flex flex-col items-stretch gap-1 py-6 flex-1">
                    <nuxt-link
                        v-for="(item, index) in navigations"
                        :key="index"
                        :to="item.link"
                        @click="navigationClose()"
                        class="px-4 py-3 rounded-lg hover:bg-prim-100 font-bold text-prim-950 text-center"
                    >
                        {{ item.titleLg }}
                    </nuxt-link>

                    <div class="my-3 border-t border-prim-100"></div>

                    <template v-if="isAuthenticated">
                        <nuxt-link
                            to="/profile"
                            @click="navigationClose()"
                            class="px-4 py-3 rounded-lg bg-prim-100 text-prim-950 font-bold text-center"
                        >
                            My Profile &amp; Dashboard
                        </nuxt-link>
                        <nuxt-link
                            to="/blog/write"
                            @click="navigationClose()"
                            class="px-4 py-3 rounded-lg hover:bg-prim-100 text-prim-950 font-bold text-center"
                        >
                            Write a Blog Post
                        </nuxt-link>
                        <nuxt-link
                            v-if="isAdmin"
                            to="/admin"
                            @click="navigationClose()"
                            class="px-4 py-3 rounded-lg bg-prim-950 text-white font-bold text-center"
                        >
                            Admin Panel
                        </nuxt-link>
                        <button
                            type="button"
                            @click="handleLogout"
                            class="ui-sans mt-3 px-4 py-3 rounded-lg border border-rose-500 text-rose-700 hover:bg-rose-50 font-semibold text-center"
                        >
                            Log Out
                        </button>
                    </template>
                    <nuxt-link
                        v-else
                        to="/login"
                        @click="navigationClose()"
                        class="ui-sans px-4 py-3 rounded-lg bg-prim-700 text-white font-semibold text-center hover:bg-prim-900"
                    >
                        Login / Register
                    </nuxt-link>
                </nav>
            </div>
        </div>
    </transition>
</template>

<script setup>
const route = useRoute();
const router = useRouter();
const { user, isAuthenticated, isAdmin, logout } = useAuth();

const isMobileSliderVisible = ref(false);
const navigations = reactive([
    { titleLg: 'About', titleSm: 'about helena', link: '/about-us' },
    { titleLg: 'Menu', titleSm: 'menu list', link: '/menu-list' },
    { titleLg: 'Prices', titleSm: 'price list', link: '/price-list' },
    { titleLg: 'Contact', titleSm: 'contact us', link: '/contact-us' },
    { titleLg: 'Shop', titleSm: 'our products', link: '/shop' },
    { titleLg: 'Blog', titleSm: 'articles', link: '/blog' },
]);

const isHomePage = computed(() => route.path === '/');

const navigationClose = () => {
    isMobileSliderVisible.value = false;
};

const handleLogout = async () => {
    navigationClose();
    await logout();
    router.push('/');
};

watch(() => route.fullPath, () => {
    navigationClose();
});
</script>

<style scoped>
a {
    color: #703E00;
    transition: color .2s ease-in-out, background-color .2s ease-in-out;
}

a:hover {
    color: #EE8E15;
}

a.bg-prim-700,
a.bg-prim-950 {
    color: #FFFFFF;
}

a.bg-prim-700:hover,
a.bg-prim-950:hover {
    color: #FFFFFF;
}

.router-link-active:not(.bg-prim-700):not(.bg-prim-950) {
    color: #D17B0D;
}

.nav-transition-enter-from,
.nav-transition-leave-to {
    top: -100px;
    opacity: 0;
}

.nav-transition-enter-active,
.nav-transition-leave-active {
    transition: all .25s ease;
}

.slider-transition-enter-from,
.slider-transition-leave-to {
    opacity: 0;
}

.slider-transition-enter-active,
.slider-transition-leave-active {
    transition: opacity .2s ease;
}
</style>
