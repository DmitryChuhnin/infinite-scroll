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
  import { ref, shallowRef, useTemplateRef } from 'vue';
  import { fetchUsers, type User } from '@/api/users';
  import { announce } from '@/announcer';
  import UserCard from '@/components/UserCard/UserCard.vue';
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
        return false;
      }
      users.value = [...users.value, ...portion];
      nextPortion += 1;
      status.value = 'idle';
      announce(`${portion.length} more users loaded`);
      return true;
    } catch (error) {
      errorMessage.value = error instanceof Error ? error.message : String(error);
      status.value = 'error';
      return false;
    }
  }

  const { loadAndRecheck } = useInfiniteScroll(useTemplateRef('sentinel'), loadNextPortion);
  void loadAndRecheck();

  function retry() {
    status.value = 'idle';
    void loadAndRecheck();
  }

  const columnCount = useColumnCount(useTemplateRef('list'));
  const isInEvenColumn = (index: number) => (index % columnCount.value) % 2 === 1;
</script>

<style scoped>
  .user-feed {
    padding: 1rem;
  }

  .user-feed__list {
    display: grid;
    grid-template-columns: repeat(auto-fill, 260px);
    justify-content: center;
    gap: 1rem;
    list-style: none;
  }

  .user-feed__item {
    position: relative;
    top: 0;
    transition: top 0.3s ease;

    @media (prefers-reduced-motion: reduce) {
      transition: none;
    }
  }

  .user-feed__item--lowered {
    top: 3rem;
  }

  .user-feed__status {
    min-height: 60px;
    margin-top: 3rem;
    padding: 1rem;
    text-align: center;
  }

  .user-feed__error {
    color: var(--color-error);
    margin-bottom: 1rem;
  }

  .user-feed__retry {
    padding: 0.5rem 1.5rem;
    border: 1px solid currentcolor;
    border-radius: 1.5rem;
    background: none;
    color: inherit;
    font: inherit;
    cursor: pointer;
  }
</style>
