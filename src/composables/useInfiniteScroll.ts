import { nextTick, watch, type Ref } from 'vue';

export function useInfiniteScroll(
  sentinel: Readonly<Ref<Element | null>>,
  loadMore: () => Promise<boolean>,
) {
  let observer: IntersectionObserver | undefined;

  async function loadAndRecheck() {
    const loaded = await loadMore();
    if (!loaded) return;

    await nextTick();
    const element = sentinel.value;
    if (observer && element) {
      observer.unobserve(element);
      observer.observe(element);
    }
  }

  watch(
    sentinel,
    (element, _, onCleanup) => {
      if (!element) return;

      const current = new IntersectionObserver(
        (entries) => {
          if (entries.at(-1)?.isIntersecting) void loadAndRecheck();
        },
        { rootMargin: '0px 0px 100% 0px' },
      );
      current.observe(element);
      observer = current;

      onCleanup(() => {
        current.disconnect();
      });
    },
    { immediate: true },
  );

  return { loadAndRecheck };
}
