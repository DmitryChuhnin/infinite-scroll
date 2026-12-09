import { ref, watch, type Ref } from 'vue';

export function useColumnCount(grid: Readonly<Ref<HTMLElement | null>>) {
  const columnCount = ref(1);

  watch(
    grid,
    (element, _, onCleanup) => {
      if (!element) return;

      const observer = new ResizeObserver(() => {
        columnCount.value = getComputedStyle(element).gridTemplateColumns.split(' ').length;
      });
      observer.observe(element);

      onCleanup(() => {
        observer.disconnect();
      });
    },
    { immediate: true },
  );

  return columnCount;
}
