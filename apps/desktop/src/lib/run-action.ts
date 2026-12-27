import { toast } from "minerva-ui-lib/components/toast";

/** Runs `work`, toasts `ok` or `failed`. Never puts the error (or any input) into the toast. */
export async function runAction<T>(
  work: () => Promise<T>,
  ok: string | ((result: T) => string),
  failed: string,
): Promise<boolean> {
  try {
    const result = await work();
    toast.add({ title: typeof ok === "string" ? ok : ok(result) });
    return true;
  } catch {
    toast.add({ title: failed, priority: "high" });
    return false;
  }
}
