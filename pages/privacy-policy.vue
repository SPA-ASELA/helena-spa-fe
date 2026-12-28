<template>
    <div class="py-20 md:py-32 bg-prim-50">
        <div class="container bg-white p-8 md:p-14 rounded-xl shadow">
            <Title label="Privacy Policy" :size="'xl'" color="prim-dark" :align="'center'" class="mb-10" tag="h1" />
            <div class="prose max-w-none text-gray-700 font-sans space-y-4">
                <p><strong>Last updated:</strong> December 24, 2026</p>
                <p>Welcome to Helena Spa (<code>helenaspa.lk</code>). This Privacy Policy outlines how we collect, use, store, and safeguard your information when you visit our website, create an account, submit blog articles, or book our spa services in Ella, Sri Lanka.</p>

                <h2 class="text-xl font-bold mt-6 mb-2 text-prim-950">1. Information We Collect</h2>
                <ul class="list-disc pl-5 space-y-1">
                    <li><strong>Account &amp; Profile Information:</strong> When you register or sign in with Google, we collect your name, email address, encrypted password (for local accounts), optional profile photo, and optional short bio.</li>
                    <li><strong>User-Submitted Blog Content:</strong> Drafts, submitted posts, revisions, cover images, and moderation status/feedback.</li>
                    <li><strong>Bookings, Orders &amp; Inquiries:</strong> Name, contact details, delivery address, and booking preferences submitted through our forms.</li>
                    <li><strong>Security &amp; Technical Data:</strong> IP address and browser signals used for rate limiting, abuse prevention, and Cloudflare Turnstile CAPTCHA verification.</li>
                </ul>

                <h2 class="text-xl font-bold mt-6 mb-2 text-prim-950">2. How We Use Your Information</h2>
                <ul class="list-disc pl-5 space-y-1">
                    <li>To create, verify, and secure your user account (including email verification and password resets).</li>
                    <li>To display your public author name, profile photo, and bio alongside your approved blog posts.</li>
                    <li>To notify administrators of new blog submissions and notify authors when posts or revisions are approved or rejected.</li>
                    <li>To fulfill and manage spa bookings, product orders, and customer inquiries.</li>
                    <li>To detect spam, prevent unauthorized access, and enforce our community terms.</li>
                </ul>

                <h2 class="text-xl font-bold mt-6 mb-2 text-prim-950">3. Third-Party Services &amp; Advertising</h2>
                <p>We use trusted third-party services to operate our website, including cloud image storage (Cloudinary), transactional email delivery, Google Sign-In (optional), Cloudflare Turnstile (CAPTCHA protection), Google Analytics, and Google AdSense. These providers process data according to their own privacy policies.</p>

                <h2 class="text-xl font-bold mt-6 mb-2 text-prim-950">4. Public Content &amp; Retention</h2>
                <p>Approved blog posts and their associated author name, profile photo, and bio are publicly visible and indexed by search engines. Draft, pending, and rejected posts are kept private to you and site administrators. You may edit or delete your own posts from your profile dashboard at any time. To request full account deletion, please contact us using the details below.</p>

                <h2 class="text-xl font-bold mt-6 mb-2 text-prim-950">5. Cookies &amp; Local Storage</h2>
                <p>We use essential browser storage to keep you signed in and to remember UI preferences (such as dismissing the seasonal greeting banner). Analytics and advertising partners may also set cookies subject to their policies.</p>

                <h2 class="text-xl font-bold mt-6 mb-2 text-prim-950">6. Contact Us</h2>
                <p>If you have questions or requests regarding your personal data, please email us at <a href="mailto:dilanwijesundara1989@gmail.com" class="text-prim-900 underline">dilanwijesundara1989@gmail.com</a> or write to:</p>
                <p class="mt-2 text-sm italic">
                    Helena Spa<br>
                    No.55/1, Bandarawela Road, Ella Town, Ella, Sri Lanka
                </p>
            </div>
        </div>
    </div>
</template>

<script setup>
import Title from '@/components/uiKit/titles/title.vue';

useSeoMeta({
    title: 'Privacy Policy | Helena Spa Ella',
    description: 'Privacy Policy of Helena Spa. Learn how we collect, use, and protect your account, booking, and user content information.',
    ogTitle: 'Privacy Policy | Helena Spa Ella',
    ogDescription: 'Privacy Policy of Helena Spa. Learn how we collect, use, and protect your information.',
    ogImage: 'https://helenaspa.lk/assets/home/banners/1.webp',
    ogUrl: 'https://helenaspa.lk/privacy-policy',
});

useHead({
    link: [{ rel: 'canonical', href: 'https://helenaspa.lk/privacy-policy' }],
});

useSchemaOrg([
    defineWebPage({
        name: 'Privacy Policy - Helena Spa',
        description: 'Privacy Policy of Helena Spa.',
    })
]);
</script>
