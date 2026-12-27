import { expect, test } from "vitest";
import { phishingCase } from "@/demo";
import { createDemoBackend } from "@/demo/backend";
import { mockCommands } from "./bindings";
import { fetchBytes, fetchRawEml } from "./queries";

const { id } = phishingCase;
const RAW = { target: "raw_eml" } as const;

test("fetchBytes: any offset and length, short at the end, nothing past it", async () => {
  mockCommands(createDemoBackend({ storage: localStorage, analysisMs: 1 }));
  const all = await fetchRawEml(id);
  expect(await fetchBytes(id, RAW, 0, 256)).toEqual(all.slice(0, 256));
  expect(await fetchBytes(id, RAW, 256, 256)).toEqual(all.slice(256, 512));
  // Not on a row border.
  expect(await fetchBytes(id, RAW, 10, 20)).toEqual(all.slice(10, 30));
  const last = all.length - 5;
  expect(await fetchBytes(id, RAW, last, 16)).toEqual(all.slice(last));
  expect(await fetchBytes(id, RAW, all.length + 64, 16)).toHaveLength(0);
});

test("fetchBytes: an error of the core rejects", async () => {
  mockCommands({
    ...createDemoBackend({ storage: localStorage, analysisMs: 1 }),
    getHex: () => {
      throw { kind: "not_found" };
    },
  });
  await expect(fetchBytes(id, RAW, 0, 16)).rejects.toThrow();
});
