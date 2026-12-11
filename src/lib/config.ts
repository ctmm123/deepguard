const params = new URLSearchParams(window.location.search);

function httpOrigin(value: string | null): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return /^https?:$/.test(url.protocol) && url.origin === value ? value : null;
  } catch {
    return null;
  }
}

export const embed = params.get("embed") === "1";
export const initialCaseId = Number(params.get("case"));
export const parentOrigin = embed ? httpOrigin(params.get("parentOrigin")) : null;
export const providerKind = import.meta.env.VITE_DG_PROVIDER?.trim() || "mock";
export const apiBase = import.meta.env.VITE_DG_API_BASE?.trim().replace(/\/+$/, "");

if (providerKind !== "mock" && providerKind !== "remote") {
  throw new Error("VITE_DG_PROVIDER must be mock or remote");
}
if (providerKind === "remote" && !apiBase) {
  throw new Error("VITE_DG_API_BASE is required for the remote provider");
}
