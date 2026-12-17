import { afterEach, beforeEach, expect, it, vi } from "vitest";

const APK = "2026.12.17.10.00";
const NEW = "2026.12.17.12.00";
const NEWER = "2026.12.17.13.00";

/** Telefon v paměti: soubory appky a odkud se servíruje web. */
const phone = vi.hoisted(() => ({ files: new Map<string, string | undefined>(), path: "public", saved: "" }));

vi.mock("./native", () => ({ isNative: () => true }));
vi.mock("@capacitor/core", () => ({
  WebView: {
    getServerBasePath: async () => ({ path: phone.path }),
    setServerBasePath: async ({ path }: { path: string }) => void (phone.path = path),
    setServerAssetPath: async ({ path }: { path: string }) => void (phone.path = path),
    persistServerBasePath: async () => void (phone.saved = phone.path),
  },
}));
vi.mock("@capacitor/filesystem", () => ({
  Directory: { Data: "DATA" },
  Encoding: { UTF8: "utf8" },
  Filesystem: {
    stat: async ({ path }: { path: string }) => {
      if (!phone.files.has(path)) throw new Error("chybí");
    },
    getUri: async ({ path }: { path: string }) => ({ uri: `file:///data/${path}` }),
    readdir: async () => ({ files: [...new Set([...phone.files.keys()].map((p) => p.split("/")[1]))].map((name) => ({ name })) }),
    rmdir: async ({ path }: { path: string }) => {
      for (const file of [...phone.files.keys()]) if (file.startsWith(`${path}/`)) phone.files.delete(file);
    },
    writeFile: async ({ path, encoding }: { path: string; encoding?: string }) => void phone.files.set(path, encoding),
  },
}));

let storage: Map<string, string>;
let onGitHub: string;
const reload = vi.fn();
const page = { hidden: false, visibilityState: "visible" };

/** Nové načtení stránky webem verze `web`. */
async function load(web: string) {
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_BUNDLE_VERSION", web);
  vi.stubGlobal("window", { location: { reload }, Capacitor: { Plugins: { WebView: (await import("@capacitor/core")).WebView } } });
  return import("./live-update");
}
async function start(web: string) {
  const { markBootSucceeded, startAutoUpdate } = await load(web);
  markBootSucceeded();
  startAutoUpdate();
  await vi.advanceTimersByTimeAsync(500);
}
function setHidden(hidden: boolean) {
  page.hidden = hidden;
  page.visibilityState = hidden ? "hidden" : "visible";
}

beforeEach(() => {
  vi.useFakeTimers();
  reload.mockClear();
  storage = new Map();
  phone.files.clear();
  phone.path = "public";
  onGitHub = NEW;
  setHidden(false);
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => storage.get(k) ?? null,
    setItem: (k: string, v: string) => void storage.set(k, v),
    removeItem: (k: string) => void storage.delete(k),
  });
  vi.stubGlobal("location", { reload });
  vi.stubGlobal("document", Object.assign(page, {
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    querySelectorAll: () => [],
  }));
  vi.stubGlobal("fetch", async (url: string) => new Response(JSON.stringify(
    url.includes("latest.json")
      ? { version: onGitHub, bundle: `https://raw.example/bundle-${onGitHub}.json` }
      : [{ path: "index.html", content: "<html>" }, { path: "logo.png", content: "AAEC", encoding: "base64" }],
  )));
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

it("nový balík se stáhne, při dalším startu nasadí a starý se smaže", async () => {
  await start(APK);
  expect(phone.files).toEqual(new Map([[`bundles/${NEW}/index.html`, "utf8"], [`bundles/${NEW}/logo.png`, undefined]]));
  phone.files.set("bundles/2026.12.16.10.00/index.html", "utf8");

  await start(APK);
  expect(phone.path).toBe(`/data/bundles/${NEW}`);
  expect(phone.saved).toBe(phone.path);
  expect(reload).toHaveBeenCalledOnce();

  await start(NEW);
  expect(reload).toHaveBeenCalledOnce();
  expect([...phone.files.keys()]).toEqual([`bundles/${NEW}/index.html`, `bundles/${NEW}/logo.png`]);
});

it("nové APK se nevrátí ke staršímu staženému balíku", async () => {
  await start(APK);
  await start(APK);
  phone.path = "public";
  await start(NEWER);
  expect(phone.path).toBe("public");
});

it("balík, který appku nespustí, vrátí verzi z APK a znovu se nestáhne", async () => {
  phone.path = `/data/bundles/${NEW}`;
  storage.set("microwins:ota:booting", NEW).set("microwins:ota:current", NEW);
  const { RESCUE_SCRIPT } = await load(NEW);
  new Function(RESCUE_SCRIPT)();

  // Na pozadí Android stránku uspí, ten čas o balíku nic neříká.
  setHidden(true);
  await vi.advanceTimersByTimeAsync(60_000);
  expect(phone.path).toBe(`/data/bundles/${NEW}`);
  setHidden(false);
  await vi.advanceTimersByTimeAsync(11_000);
  expect(phone.path).toBe("public");
  expect(phone.saved).toBe("public");

  await start(APK);
  expect(phone.files.size).toBe(0);
  onGitHub = NEWER;
  await start(APK);
  expect(phone.files.size).toBe(2);
});

it("rozběhnutou appku záchranná brzda nechá být", async () => {
  phone.path = `/data/bundles/${NEW}`;
  storage.set("microwins:ota:booting", NEW);
  const { markBootSucceeded, RESCUE_SCRIPT } = await load(NEW);
  new Function(RESCUE_SCRIPT)();
  markBootSucceeded();
  await vi.advanceTimersByTimeAsync(60_000);
  expect(phone.path).toBe(`/data/bundles/${NEW}`);
});