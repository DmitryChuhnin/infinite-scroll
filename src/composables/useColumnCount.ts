import { ref, watch, type Ref } from 'vue';

export function useColumnCount(grid: Readonly<Ref<HTMLElement | null>>) {
  const columnCount = ref(1);

  watch(
    grid,
    (element, _, onCleanup) => {
      if (!element) return;

      const readColumnCount = () => {
        columnCount.value = getComputedStyle(element).gridTemplateColumns.split(' ').length;
      };
      readColumnCount();
      const observer = new ResizeObserver(readColumnCount);
      observer.observe(element);

      onCleanup(() => {
        observer.disconnect();
      });
    },
    { immediate: true },
  );

  return columnCount;
}
