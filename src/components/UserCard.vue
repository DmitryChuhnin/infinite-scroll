<template>
  <li
    class="user-card"
    :class="`user-card--cover-${cover}`"
  >
    <img
      class="user-card__photo"
      :src="photoFailed ? photoPlaceholder : user.photoUrl"
      alt=""
      width="128"
      height="128"
      draggable="false"
      loading="lazy"
      decoding="async"
      @error="photoFailed = true"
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
      :class="{ 'user-card__email--copied': copyState === 'copied' }"
      :aria-label="`Copy email ${user.email}`"
      :title="copyState === 'copied' ? 'Copied' : user.email"
      @click="copyEmail"
    >
      {{ user.email }}
    </button>
    <span
      v-if="copyState === 'selected'"
      class="user-card__hint"
      aria-hidden="true"
    >
      Copy it manually.
    </span>
  </li>
</template>

<script setup lang="ts">
  import { ref } from 'vue';
  import type { User } from '@/api/users';
  import { announce } from '@/announcer';
  import photoPlaceholder from '@/assets/images/photo-placeholder.svg';

  const { user, cover } = defineProps<{ user: User; cover: number }>();

  const photoFailed = ref(false);
  const copyState = ref<'idle' | 'copied' | 'selected'>('idle');
  let resetCopyState: ReturnType<typeof setTimeout> | undefined;

  async function copyEmail(event: MouseEvent) {
    const button = event.currentTarget as HTMLButtonElement;
    try {
      await navigator.clipboard.writeText(user.email);
      copyState.value = 'copied';
      announce('Email copied');
    } catch {
      selectEmail(button);
      copyState.value = 'selected';
      announce('Cannot copy the email. The email is selected, copy it manually.');
    }
    clearTimeout(resetCopyState);
    resetCopyState = setTimeout(() => {
      copyState.value = 'idle';
    }, 2200);
  }

  function selectEmail(button: HTMLButtonElement) {
    const selection = getSelection();
    if (!selection) return;

    const range = document.createRange();
    range.selectNodeContents(button);
    selection.removeAllRanges();
    selection.addRange(range);
  }
</script>

<style scoped>
  .user-card {
    display: flex;
    flex-direction: column;
    min-height: var(--card-min-height);
    padding: 5px 5px 17px;
    border: 1px solid var(--color-card-edge);
    border-radius: var(--radius-card);
    background: var(--color-card);
    box-shadow: var(--shadow-card);
    color: var(--color-card-title);
    transition: box-shadow var(--duration-hover) ease;
    color-scheme: light;
    contain: layout style;

    &::before {
      content: '';
      height: 122px;
      border-radius: 20px 20px 12px 12px;
      background: var(--color-cover) no-repeat center / cover;
    }

    &:hover,
    &:has(:focus-visible) {
      box-shadow: var(--shadow-card-raised);
    }

    @media (prefers-reduced-motion: reduce) {
      transition: none;
    }
  }

  .user-card--cover-1::before {
    background-image: url('@/assets/covers/01-coral-cobalt.avif');
  }

  .user-card--cover-2::before {
    background-image: url('@/assets/covers/02-mint-blue.avif');
  }

  .user-card--cover-3::before {
    background-image: url('@/assets/covers/03-marigold-brick.avif');
  }

  .user-card--cover-4::before {
    background-image: url('@/assets/covers/04-sage-forest.avif');
  }

  .user-card--cover-5::before {
    background-image: url('@/assets/covers/05-ice-cobalt.avif');
  }

  .user-card--cover-6::before {
    background-image: url('@/assets/covers/06-terracotta-cream.avif');
  }

  .user-card--cover-7::before {
    background-image: url('@/assets/covers/07-mauve-plum.avif');
  }

  .user-card--cover-8::before {
    background-image: url('@/assets/covers/08-lemon-ochre.avif');
  }

  .user-card--cover-9::before {
    background-image: url('@/assets/covers/09-aqua-teal.avif');
  }

  .user-card--cover-10::before {
    background-image: url('@/assets/covers/10-coral-blush.avif');
  }

  .user-card--cover-11::before {
    background-image: url('@/assets/covers/11-graphite-pistachio.avif');
  }

  .user-card--cover-12::before {
    background-image: url('@/assets/covers/12-ochre-violet.avif');
  }

  .user-card--cover-13::before {
    background-image: url('@/assets/covers/13-ivory-moss.avif');
  }

  .user-card__photo {
    width: 82px;
    height: 82px;
    margin: -41px 0 0 13px;
    border: 3px solid var(--color-card);
    border-radius: 50%;
    background: var(--color-photo);
    object-fit: cover;
    user-select: none;
  }

  .user-card__name {
    display: -webkit-box;
    margin: auto 11px 10px;
    padding-top: 8px;
    overflow: hidden;
    font: 700 var(--card-name-size) / 1.05 var(--font-display);
    letter-spacing: -0.055em;
    text-align: left;
    overflow-wrap: anywhere;
    text-wrap: balance;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;

    &:dir(rtl) {
      margin-bottom: 7px;
      padding-block: 0 3px;
      line-height: 1.18;
      letter-spacing: normal;
    }
  }

  .user-card__email {
    margin: 0 11px;
    padding: 11px 34px 11px 11px;
    border: 1px solid var(--color-field-edge);
    border-radius: var(--radius-field);
    overflow: hidden;
    background: url('@/assets/icons/copy.svg') no-repeat right 10px center / 16px var(--color-field);
    color: var(--color-field-text);
    font: 500 12px/1.34 var(--font-mono);
    letter-spacing: -0.035em;
    text-align: start;
    text-overflow: ellipsis;
    white-space: nowrap;
    cursor: pointer;
    user-select: text;

    @media (hover: hover) {
      &:hover {
        background-color: var(--color-field-hover);
      }
    }

    &:focus-visible {
      outline: 2px solid var(--color-focus);
      outline-offset: 2px;
    }

    @media (pointer: coarse) {
      min-height: 48px;
    }
  }

  .user-card__email--copied {
    background-image: url('@/assets/icons/check.svg');
  }

  .user-card__hint {
    position: absolute;
    top: 141px;
    right: 17px;
    padding: 4px 8px;
    border-radius: 6px;
    background: var(--color-card);
    box-shadow: 0 1px 4px #121a1433;
    color: var(--color-field-text);
    font: 500 12px/1.3 var(--font-text);
  }
</style>
