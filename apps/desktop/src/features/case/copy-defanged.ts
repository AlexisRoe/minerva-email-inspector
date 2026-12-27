import { toast } from "minerva-ui-lib/components/toast";
import { strings } from "@/lib/strings";

/** Copies a defanged indicator (or other plain text) and confirms with a toast. */
export async function copyDefanged(
  text: string,
  copied: string = strings.body.copied,
): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
    toast.add({ title: copied });
  } catch {
    toast.add({ title: strings.body.copyFailed, priority: "high" });
  }
}
