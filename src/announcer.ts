import { ref } from 'vue';

const EMPTY_REGION_MS = 100;

export const announcement = ref('');
const pendingMessages = new Set<string>();
let announceTimer: ReturnType<typeof setTimeout> | undefined;

export function announce(message: string) {
  pendingMessages.add(message);
  announcement.value = '';
  clearTimeout(announceTimer);
  announceTimer = setTimeout(() => {
    announcement.value = [...pendingMessages].join(' ');
    pendingMessages.clear();
  }, EMPTY_REGION_MS);
}
