<template>
  <section class="user-feed">
    <ul
      ref="list"
      class="user-feed__list"
      role="list"
      aria-label="Users"
      :aria-busy="status === 'loading'"
    >
      <UserCard
        v-for="(user, index) in users"
        :key="user.id"
        :user="user"
        :cover="coverNumber(index)"
        class="user-feed__item"
        :class="{ 'user-feed__item--lowered': isInEvenColumn(index) }"
      />
    </ul>

    <div
      ref="sentinel"
      class="user-feed__status"
    >
      <p v-if="status === 'loading'">
        {{ users.length === 0 ? 'Loading users…' : 'Loading more users…' }}
      </p>
      <div
        v-else-if="status === 'error'"
        role="alert"
      >
        <p class="user-feed__error">{{ errorMessage }}</p>
        <button
          ref="retryButton"
          type="button"
          class="user-feed__retry"
          @click="retry"
        >
          Try again
        </button>
      </div>
      <p v-else-if="status === 'end'">You have seen all users.</p>
    </div>
  </section>
</template>

<script setup lang="ts">
  import { nextTick, ref, shallowRef, useTemplateRef } from 'vue';
  import { errorMessages, fetchUsers, UsersApiError, type User } from '@/api/users';
  import { announce } from '@/announcer';
  import { coverNumber } from '@/covers';
  import UserCard from '@/components/UserCard.vue';
  import { useColumnCount } from '@/composables/useColumnCount';
  import { useInfiniteScroll } from '@/composables/useInfiniteScroll';

  type Status = 'idle' | 'loading' | 'error' | 'end';

  const users = shallowRef<User[]>([]);
  const status = ref<Status>('idle');
  const errorMessage = ref('');
  let nextPortion = 1;

  async function loadNextPortion(): Promise<boolean> {
    if (status.value !== 'idle') return false;

    status.value = 'loading';
    try {
      const portion = await fetchUsers(nextPortion);
      if (portion.length === 0) {
        status.value = 'end';
        announce('You have seen all users.');
        return false;
      }
      users.value = [...users.value, ...portion];
      nextPortion += 1;
      status.value = 'idle';
      announce(
        users.value.length === portion.length
          ? `${portion.length} users loaded`
          : `${portion.length} more users loaded`,
      );
      return true;
    } catch (error) {
      errorMessage.value = error instanceof UsersApiError ? error.message : errorMessages.server;
      status.value = 'error';
      return false;
    }
  }

  const { loadAndRecheck } = useInfiniteScroll(useTemplateRef('sentinel'), loadNextPortion);
  void loadAndRecheck();

  const list = useTemplateRef('list');
  const retryButton = useTemplateRef('retryButton');

  async function retry() {
    const firstNewCard = users.value.length;
    status.value = 'idle';
    await loadAndRecheck();
    await nextTick();
    const userMovedFocus = document.activeElement !== document.body;
    if (userMovedFocus) return;

    const newCard = list.value?.querySelectorAll('li')[firstNewCard];
    if (newCard) newCard.tabIndex = -1;
    (newCard ?? retryButton.value)?.focus({ preventScroll: true });
  }

  const columnCount = useColumnCount(list);
  const isInEvenColumn = (index: number) => (index % columnCount.value) % 2 === 1;
</script>

<style scoped>
  .user-feed {
    padding: 20px var(--page-gutter) 36px;
  }

  .user-feed__list {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(var(--card-min-width), 100%), 1fr));
    gap: var(--feed-gap);
    list-style: none;
  }

  .user-feed__item {
    position: relative;

    &:focus-visible {
      outline: 2px solid var(--color-focus-on-page);
      outline-offset: 3px;
    }
  }

  .user-feed__item--lowered {
    top: var(--feed-offset);
  }

  .user-feed__status {
    display: grid;
    place-items: center;
    min-height: 60px;
    margin-top: calc(var(--feed-offset) + 24px);
    text-align: center;
  }

  .user-feed__error {
    margin-bottom: 12px;
    color: var(--color-error);
  }

  .user-feed__retry {
    padding: 9px 18px;
    border: 1px solid var(--color-card-edge);
    border-radius: 10px;
    background: var(--color-card);
    box-shadow: var(--shadow-card);
    color: var(--color-card-title);
    font: 600 14px/1.2 var(--font-text);
    cursor: pointer;

    &:hover {
      box-shadow: var(--shadow-card-raised);
    }

    &:focus-visible {
      outline: 2px solid var(--color-focus-on-page);
      outline-offset: 3px;
    }

    @media (pointer: coarse) {
      min-height: 48px;
    }
  }
</style>
