<template>
    <div>
        <UNotifications />
        <NavigationBar v-if="!isHomePage" />
        <SeasonalGreeting />
        <div>
            <slot />
        </div>
        <Footer />
    </div>
</template>

<script setup>
import NavigationBar from '@/components/global/navigation.vue';
import Footer from '@/components/global/footer.vue';
import SeasonalGreeting from '@/components/global/SeasonalGreeting.vue';

const route = useRoute();

const isHomePage = computed(() => route.path === '/');

useSeoMeta({
  ogType: 'website',
  ogSiteName: 'Helena Spa',
  twitterCard: 'summary_large_image',
})

useSchemaOrg([
  defineOrganization({
    name: 'Helena Spa',
    logo: 'https://helenaspa.lk/assets/home/banners/1.webp',
    url: 'https://helenaspa.lk',
  }),
  {
    '@type': 'DaySpa',
    name: 'Helena Spa',
    url: 'https://helenaspa.lk',
    description: 'Ayurvedic spa in Ella, Sri Lanka offering therapeutic massage in Ella, Shirodhara, facials, and herbal steam baths.',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'No.55/1, Bandarawela Road, Ella Town',
      addressLocality: 'Ella',
      addressRegion: 'Uva Province',
      postalCode: '90090',
      addressCountry: 'LK',
    },
    telephone: '+94 77 669 9488',
    priceRange: '$$', // TODO: Confirm exact price range with owner
    image: 'https://helenaspa.lk/assets/home/banners/1.webp',
    // TODO: Add exact openingHoursSpecification and hasMap / geo once owner confirms exact coordinates & hours
  },
])

</script>