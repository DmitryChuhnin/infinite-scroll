<template>
  <TheHeader />
  <main>
    <UserFeed />
  </main>
  <p
    class="visually-hidden"
    aria-live="polite"
  >
    {{ announcement }}
  </p>
</template>

<script setup lang="ts">
  import { announcement } from '@/announcer';
  import TheHeader from '@/components/TheHeader.vue';
  import UserFeed from '@/components/UserFeed.vue';
</script>
