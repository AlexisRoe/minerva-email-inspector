import { toast } from "minerva-ui-lib/components/toast";
import type { ByteSource } from "minerva-ui-lib/security";
import { useState } from "react";
import {
  CommandError,
  fetchBytes,
  useHex,
  useReport,
  useSafeBody,
  useSaveAttachmentZip,
} from "@/ipc/queries";
import { strings } from "@/lib/strings";
import {
  type AttachmentCard,
  attachmentCards,
  attachmentLookFor,
  signatureRange,
} from "./attachments-model";
import { type BodyFinding, buildBodyModel } from "./body-model";

const t = strings.attachments;

/** Mirrors `ZIP_PASSWORD` in `src-tauri/src/commands/investigate.rs`. */
export const ZIP_PASSWORD = "infected";

/** The core marks the signature bytes; they stand within the first kilobyte. */
const SIGNATURE_ROWS = 64;

type HexFile = { id: string; name: string; source: ByteSource };

export type HexState = {
  /** The file whose bytes are shown; `null` closes the view. */
  file: HexFile | null;
  /** Offsets of the first and last byte of the file signature. */
  signature: { first: number; last: number } | null;
  close: () => void;
};

/** Bytes of one attachment, one `get_hex` call per page. */
function useHexFile(caseId: string) {
  const [file, setFile] = useState<HexFile | null>(null);
  const head = useHex(
    {
      id: caseId,
      source: { target: "attachment", id: file?.id ?? "" },
      first_row: 0,
      rows: SIGNATURE_ROWS,
    },
    file !== null,
  );
  const state: HexState = {
    file,
    signature: file && !head.isPlaceholderData ? signatureRange(head.data?.rows ?? []) : null,
    close: () => setFile(null),
  };
  return {
    state,
    // Made here, not while rendering: for `HexView` another source object is another file.
    inspect: (c: AttachmentCard) =>
      setFile({
        id: c.id,
        name: c.name,
        source: {
          size: c.size,
          read: (offset, length) =>
            fetchBytes(caseId, { target: "attachment", id: c.id }, offset, length),
        },
      }),
  };
}

/** Everything the Attachments tab shows and does for one case. */
export function useAttachmentsTab(id: string) {
  const report = useReport(id);
  const safeBody = useSafeBody(id);
  const save = useSaveAttachmentZip();
  const hex = useHexFile(id);
  const [filter, setFilter] = useState<string>("all");
  const [selectedN, setSelectedN] = useState<number | null>(null);

  // Numbering matches the Body tab, which orders by body markers.
  const stored = report.data;
  if (stored === undefined || safeBody.isPending) {
    return { ready: false as const, failed: report.isError };
  }

  const all = buildBodyModel(stored.report, safeBody.data ?? "").findings;
  const findings = all.filter((f) => f.attachmentIndexes.length > 0);
  const cards = attachmentCards(stored.report.document.attachments, findings, stored.reputation);
  const selectedFinding = findings.find((f) => f.n === selectedN) ?? null;
  const shown = filter === "all" ? cards : cards.filter((c) => c.id === filter);

  return {
    ready: true as const,
    failed: false,
    cards: shown,
    files: cards.map((c) => ({ id: c.id, name: c.name })),
    filter,
    setFilter: (v: string) => {
      if (v === "all" || cards.some((c) => c.id === v)) setFilter(v);
    },
    findings,
    selectedFinding,
    focused: selectedFinding?.attachmentIndexes ?? [],
    select: (f: BodyFinding) => setSelectedN(f.n),
    clearSelection: () => setSelectedN(null),
    /** "Open in Attachments" from the detail card: show the finding's first attachment. */
    showAttachment: () => {
      const index = selectedFinding?.attachmentIndexes[0];
      const card = cards.find((c) => c.index === index);
      if (card) setFilter(card.id);
    },
    lookFor: attachmentLookFor(cards),
    hex: hex.state,
    inspect: hex.inspect,
    saving: save.isPending ? (save.variables?.attachment ?? null) : null,
    saveZip: (c: AttachmentCard) =>
      save.mutate(
        { id, attachment: c.id },
        {
          onSuccess: (saved) => {
            if (saved)
              toast.add({ title: t.saved, description: t.savedHint(ZIP_PASSWORD), timeout: 0 });
          },
          onError: (e) =>
            toast.add({
              title:
                e instanceof CommandError && e.appError.kind === "not_implemented"
                  ? t.saveUnavailable
                  : t.saveFailed,
              priority: "high",
            }),
        },
      ),
  };
}

export type AttachmentsTab = Extract<ReturnType<typeof useAttachmentsTab>, { ready: true }>;
