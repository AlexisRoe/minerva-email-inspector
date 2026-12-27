import { createAppStore } from "minerva-ui-lib/store";

type LastCaseState = { id: string | null; setId: (id: string | null) => void };

/** Case the user came from; lets Settings/Accounts keep showing its menu. UI-only, not persisted. */
export const useLastCaseStore = createAppStore<LastCaseState>("last-case", (set) => ({
  id: null,
  setId: (id) => set({ id }),
}));
