import { getStore } from "@netlify/blobs";
import crypto from "node:crypto";

const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json", "cache-control": "no-store" } });
const sha = (s) => crypto.createHash("sha256").update(String(s)).digest();
const USER = () => process.env.ADMIN_USER || "admin";
const PASS = () => process.env.ADMIN_PASSWORD || "Valspe00";
const KEY = () => process.env.AUTH_SECRET || "fb:" + USER() + ":" + PASS();
const sign = (t) => crypto.createHmac("sha256", KEY()).update(t).digest("hex");
const eq = (a, b) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && crypto.timingSafeEqual(x, y); };
const authed = (req) => {
  const [e, s] = (req.headers.get("authorization") || "").replace("Bearer ", "").split(".");
  return !!(e && s && +e > Date.now() && eq(sign(e), s));
};

export default async (req) => {
  const path = new URL(req.url).pathname.replace(/^\/api\/?/, "");
  const store = getStore("rayssa");

  if (path === "content" && req.method === "GET") return J(await store.get("content", { type: "json" }));

  if (path === "content" && req.method === "PUT") {
    if (!authed(req)) return J({ error: "unauthorized" }, 401);
    const txt = await req.text();
    if (txt.length > 300000) return J({ error: "too large" }, 413);
    let d; try { d = JSON.parse(txt); } catch { return J({ error: "bad json" }, 400); }
    if (!d.cfg || !Array.isArray(d.services) || !Array.isArray(d.gallery) || !Array.isArray(d.tests)) return J({ error: "invalid" }, 400);
    await store.setJSON("content", d);
    return J({ ok: true });
  }

  if (path === "login" && req.method === "POST") {
    let u = "", pw = ""; try { const b = await req.json(); u = b.user || ""; pw = b.password || ""; } catch {}
    const okU = crypto.timingSafeEqual(sha(u), sha(USER()));
    const okP = crypto.timingSafeEqual(sha(pw), sha(PASS()));
    if (!(okU && okP)) {
      await new Promise((r) => setTimeout(r, 1000));
      return J({ error: "invalid" }, 401);
    }
    const exp = Date.now() + 12 * 3600e3;
    return J({ token: exp + "." + sign("" + exp) });
  }

  if (path === "upload" && req.method === "POST") {
    if (!authed(req)) return J({ error: "unauthorized" }, 401);
    const type = req.headers.get("content-type") || "";
    if (!/^image\/(jpeg|png|webp)$/.test(type)) return J({ error: "tipo inválido" }, 415);
    const buf = await req.arrayBuffer();
    if (buf.byteLength > 5 * 1024 * 1024) return J({ error: "too large" }, 413);
    const id = crypto.randomBytes(8).toString("hex");
    await store.set("img/" + id, buf, { metadata: { type } });
    return J({ url: "/api/img/" + id });
  }

  if (path.startsWith("img/") && req.method === "GET") {
    const id = path.slice(4);
    if (!/^[a-f0-9]{16}$/.test(id)) return J({ error: "not found" }, 404);
    const r = await store.getWithMetadata("img/" + id, { type: "arrayBuffer" });
    if (!r) return J({ error: "not found" }, 404);
    return new Response(r.data, { headers: { "content-type": r.metadata?.type || "image/jpeg", "cache-control": "public, max-age=31536000, immutable" } });
  }

  return J({ error: "not found" }, 404);
};

export const config = { path: "/api/*" };
