<template>
  <div class="user-card">
    <div class="user-card__image-wrapper">
      <img
        :src="user.picture.large"
        :alt="fullName"
        class="image"
        loading="lazy"
      />
    </div>

    <div class="user-card__content">
      <h3
        class="name"
        :dir="textDirection"
      >
        {{ fullName }}
      </h3>
      <button
        type="button"
        class="email"
        @click="copyToClipboard(user.email)"
      >
        {{ user.email }}
      </button>
    </div>
  </div>
</template>
<script setup lang="ts">
  import { computed } from 'vue';
  import type { UserCardProps } from './types';
  import { copyToClipboard } from '@/utils/helpers.ts';

  /**
   * Component props definition
   * @property {User} user - User object containing personal information
   */
  const props = defineProps<UserCardProps>();

  /**
   * Computed property that combines first and last name
   * @returns {string} Full name of the user
   */
  const fullName = computed(() => `${props.user.name.first} ${props.user.name.last}`);

  /**
   * Determines text direction based on presence of Arabic characters
   * Used for proper display of Arabic names
   * @returns {string} 'rtl' for Arabic text, 'ltr' for other languages
   */
  const textDirection = computed(() => {
    // Arabic Unicode range: \u0600-\u06FF
    const hasArabic = /[\u0600-\u06FF]/.test(fullName.value);
    return hasArabic ? 'rtl' : 'ltr';
  });

  /**
   * External utility function for copying text to clipboard
   * @function copyToClipboard
   * @param {string} text - Text to be copied to clipboard
   * @returns {Promise<void>}
   */
</script>
<style scoped>
  .user-card {
    background: url('@/assets/images/card-bg.png') no-repeat center center;
    width: 260px;
    border-radius: 36px;
    overflow: hidden;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: 1.5rem;
    padding: 1rem;

    &:hover {
      box-shadow: 0 0 20px var(--color-glow);
    }
  }

  .user-card__image-wrapper {
    width: 100px;
    aspect-ratio: 1;
    overflow: hidden;
    border-radius: 50%;
    margin-bottom: 12px;

    .image {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center;
    }
  }

  .user-card__content {
    width: 100%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: 0.5rem;
    flex: 1;

    .name {
      font-size: 1.25rem;
      font-weight: 600;

      &[dir='rtl'] {
        text-align: right;
      }
    }

    .email {
      width: 200px;
      max-width: 100%;
      background: var(--color-bg);
      color: inherit;
      font: inherit;
      border: 0;
      text-align: start;
      padding: 1rem;
      border-radius: 1.5rem;
      font-size: 0.8rem;
      cursor: pointer;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }
</style>
