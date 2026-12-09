<template>
  <TheHeader />
  <main>
    <UserFeed />
  </main>
</template>

<script setup lang="ts">
  import TheHeader from '@/components/TheHeader.vue';
  import UserFeed from '@/components/UserFeed/UserFeed.vue';
</script>

<style lang="scss">
  @use '@/assets/styles/main';
</style>
