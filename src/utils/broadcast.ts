import type { StudioBroadcastMessage, TeacherSyncState } from '../types';

const CHANNEL_NAME = 'estudio-belen-tv-sync-v1';
const STORAGE_KEY = 'estudio_belen_tv_teacher_state';

export function createStudioChannel(
  onMessage: (msg: StudioBroadcastMessage) => void
): {
  post: (msg: StudioBroadcastMessage) => void;
  close: () => void;
} {
  let channel: BroadcastChannel | null = null;
  if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
    channel = new BroadcastChannel(CHANNEL_NAME);
    channel.onmessage = (event) => {
      if (event.data && typeof event.data === 'object') {
        onMessage(event.data as StudioBroadcastMessage);
      }
    };
  }

  return {
    post(msg: StudioBroadcastMessage) {
      if (msg.type === 'TEACHER_STATE') {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(msg.state));
        } catch {
          // ignore
        }
      }
      channel?.postMessage(msg);
    },
    close() {
      channel?.close();
    },
  };
}

export function loadLastTeacherState(): TeacherSyncState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as TeacherSyncState;
  } catch {
    return null;
  }
}
