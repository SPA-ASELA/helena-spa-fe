<template>
    <div class="py-20 md:py-32 bg-prim-50">
        <div class="container bg-white p-8 md:p-14 rounded-xl shadow">
            <Title label="Terms & Conditions" :size="'xl'" color="prim-dark" :align="'center'" class="mb-10" tag="h1" />
            <div class="prose max-w-none text-gray-700 font-sans space-y-4">
                <p><strong>Last updated:</strong> December 24, 2026</p>
                <p>Welcome to Helena Spa (<code>helenaspa.lk</code>). These Terms &amp; Conditions govern your use of our website, user accounts, blog publishing features, and spa services.</p>

                <h2 class="text-xl font-bold mt-6 mb-2 text-prim-950">1. Booking &amp; Cancellation</h2>
                <p>By accessing this website you agree to these terms. Spa appointment cancellations should be made at least 24 hours in advance. Please advise us of any health conditions, allergies, or injuries prior to your treatment.</p>

                <h2 class="text-xl font-bold mt-6 mb-2 text-prim-950">2. User Accounts &amp; Security</h2>
                <ul class="list-disc pl-5 space-y-1">
                    <li>You must provide accurate information when creating an account and verify your email address before submitting blog content.</li>
                    <li>You are responsible for keeping your password confidential and for all activity under your account.</li>
                    <li>All new accounts are assigned the standard user role. Attempted unauthorized access, privilege escalation, or abuse of our platform is strictly prohibited.</li>
                    <li>Helena Spa may suspend or block any account that violates these terms, posts spam, or engages in harmful behavior.</li>
                </ul>

                <h2 class="text-xl font-bold mt-6 mb-2 text-prim-950">3. User-Generated Blog Content &amp; Moderation</h2>
                <ul class="list-disc pl-5 space-y-1">
                    <li>You retain ownership of the original articles you write, and by submitting a post you grant Helena Spa a non-exclusive, worldwide, royalty-free license to host, display, format, and promote it on <code>helenaspa.lk</code>.</li>
                    <li>All user posts and edits to already-published posts are subject to administrator review and approval before going live. Helena Spa reserves the right to approve, reject (with a reason), unpublish, or remove any content at its sole discretion.</li>
                    <li>You may not submit unlawful, defamatory, plagiarized, sexually explicit, malicious, or deceptive content, or use posts solely for spam or link building.</li>
                    <li>Links inside user-submitted articles automatically carry <code>rel="ugc nofollow"</code> attributes.</li>
                    <li>Uploaded images must be JPG, PNG, or WebP files that you have the legal right to share.</li>
                </ul>

                <h2 class="text-xl font-bold mt-6 mb-2 text-prim-950">4. Intellectual Property</h2>
                <p>Except for user-submitted articles, Helena Spa owns the intellectual property rights for all branding, design, text, photos, and materials on this website.</p>

                <h2 class="text-xl font-bold mt-6 mb-2 text-prim-950">5. Disclaimer</h2>
                <p>Articles contributed by community authors reflect the authors' own opinions and do not constitute medical advice. Please consult a qualified healthcare professional before starting any new wellness or Ayurvedic therapy if you have medical concerns.</p>

                <h2 class="text-xl font-bold mt-6 mb-2 text-prim-950">6. Contact Us</h2>
                <p>If you have any questions about these Terms &amp; Conditions, please email <a href="mailto:dilanwijesundara1989@gmail.com" class="text-prim-900 underline">dilanwijesundara1989@gmail.com</a>.</p>
            </div>
        </div>
    </div>
</template>

<script setup>
import Title from '@/components/uiKit/titles/title.vue';

useSeoMeta({
    title: 'Terms & Conditions | Helena Spa Ella',
    description: 'Terms and Conditions of Helena Spa covering bookings, user accounts, blog submissions, moderation, and site usage.',
    ogTitle: 'Terms & Conditions | Helena Spa Ella',
    ogDescription: 'Terms and Conditions of Helena Spa.',
    ogImage: 'https://helenaspa.lk/assets/home/banners/1.webp',
    ogUrl: 'https://helenaspa.lk/terms-conditions',
});

useHead({
    link: [{ rel: 'canonical', href: 'https://helenaspa.lk/terms-conditions' }],
});

useSchemaOrg([
    defineWebPage({
        name: 'Terms & Conditions - Helena Spa',
        description: 'Terms and Conditions of Helena Spa.',
    })
]);
</script>
