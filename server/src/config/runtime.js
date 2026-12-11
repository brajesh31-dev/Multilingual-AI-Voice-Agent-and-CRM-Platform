/** Explicit, credential-free development configuration. Live mode is not released. */
const LOOPBACK = new Set(["127.0.0.1", "::1"]);
const FORBIDDEN = [
  "MONGODB_URI", "VAPI_PRIVATE_KEY", "VAPI_WEBHOOK_SECRET", "GROQ_API_KEY",
  "GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "GOOGLE_REFRESH_TOKEN",
  "VITE_VAPI_PUBLIC_KEY", "VITE_VAPI_ASSISTANT_ID"
];
export function readRuntime(env = process.env) {
  if ((env.SERVER_MODE || "offline") !== "offline") throw new Error("Only offline mode is supported");
  const host = env.SERVER_HOST || "127.0.0.1";
  if (!LOOPBACK.has(host)) throw new Error("Offline server must bind to loopback");
  const rawPort = env.PORT || "8080";
  if (!/^\d+$/.test(rawPort) || Number(rawPort) < 0 || Number(rawPort) > 65535)
    throw new Error("Invalid server port");
  for (const key of FORBIDDEN) if (env[key]) throw new Error("Offline mode rejects provider configuration: " + key);
  const origins = (env.CLIENT_ORIGIN || "http://localhost:5173,http://127.0.0.1:5173").split(",").map(s=>s.trim()).filter(Boolean);
  if (!origins.length) throw new Error("At least one client origin is required");
  for (const origin of origins) {
    const parsed = new URL(origin);
    if (parsed.origin !== origin || !["http:", "https:"].includes(parsed.protocol) ||
        !["localhost","127.0.0.1","[::1]"].includes(parsed.hostname))
      throw new Error("Offline client origin must be a loopback origin");
  }
  return Object.freeze({mode:"offline",host,port:Number(rawPort),origins:Object.freeze([...new Set(origins)])});
}
