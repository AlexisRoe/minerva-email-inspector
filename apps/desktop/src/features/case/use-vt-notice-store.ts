import { createAppStore } from "minerva-ui-lib/store";

type VtNoticeState = { acknowledged: boolean; acknowledge: () => void };

/** Whether the VirusTotal notice was confirmed this session; shown before the first lookup. */
export const useVtNoticeStore = createAppStore<VtNoticeState>("vt-notice", (set) => ({
  acknowledged: false,
  acknowledge: () => set({ acknowledged: true }),
}));
