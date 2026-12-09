<template>
  <li class="user-card">
    <img
      class="user-card__photo"
      :src="user.photoUrl"
      alt=""
      width="128"
      height="128"
      loading="lazy"
      decoding="async"
    />
    <h2
      class="user-card__name"
      dir="auto"
    >
      {{ user.name }}
    </h2>
    <button
      type="button"
      class="user-card__email"
      :aria-label="`Copy email ${user.email}`"
      :title="user.email"
      @click="copyEmail"
    >
      {{ copied ? 'Copied' : user.email }}
    </button>
  </li>
</template>

<script setup lang="ts">
  import { ref } from 'vue';
  import type { User } from '@/api/users';
  import { announce } from '@/announcer';

  const { user } = defineProps<{ user: User }>();

  const copied = ref(false);
  let resetCopied: ReturnType<typeof setTimeout> | undefined;

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(user.email);
    } catch {
      announce('Cannot copy the email.');
      return;
    }

    copied.value = true;
    announce('Email copied');
    clearTimeout(resetCopied);
    resetCopied = setTimeout(() => {
      copied.value = false;
    }, 2000);
  }
</script>

<style scoped>
  .user-card {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.5rem;
    width: 260px;
    padding: 1rem;
    border-radius: 36px;
    background: url('@/assets/images/card-bg.png') no-repeat center;

    &:hover,
    &:has(:focus-visible) {
      box-shadow: 0 0 20px var(--color-glow);
    }
  }

  .user-card__photo {
    width: 100px;
    height: 100px;
    margin-bottom: 28px;
    border-radius: 50%;
    object-fit: cover;
  }

  .user-card__name {
    margin-top: auto;
    font-size: 1.25rem;
    font-weight: 600;
  }

  .user-card__email {
    width: 200px;
    max-width: 100%;
    margin-bottom: auto;
    padding: 1rem;
    overflow: hidden;
    border: 0;
    border-radius: 1.5rem;
    background: var(--color-bg);
    color: inherit;
    font: inherit;
    font-size: 0.8rem;
    text-align: start;
    text-overflow: ellipsis;
    white-space: nowrap;
    cursor: pointer;

    &:focus-visible {
      outline: 2px solid var(--color-text);
      outline-offset: 2px;
    }
  }
</style>
