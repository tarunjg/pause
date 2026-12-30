import { makeGenericAPIRouteHandler } from "@keystatic/core/api/generic";
import keystaticConfig from "../../keystatic.config.js";

const handler = makeGenericAPIRouteHandler(
  { config: keystaticConfig },
  { slugEnvName: "PUBLIC_KEYSTATIC_GITHUB_APP_SLUG" },
);

function requestUrl(req) {
  const host = req.headers["x-forwarded-host"] || req.headers.host;
  const proto = req.headers["x-forwarded-proto"] || "https";
  return `${proto}://${host}${req.url}`;
}

async function readJson(req) {
  if (req.body && typeof req.body === "object") return req.body;
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString("utf8");
  return raw ? JSON.parse(raw) : {};
}

export default async function keystaticApi(req, res) {
  const response = await handler({
    method: req.method,
    url: requestUrl(req),
    headers: {
      get(name) {
        const value = req.headers[name.toLowerCase()];
        return Array.isArray(value) ? value[0] : value || null;
      },
    },
    json: () => readJson(req),
  });

  res.statusCode = response.status || 200;
  if (response.headers) {
    const headers = response.headers;
    if (typeof headers.forEach === "function") headers.forEach((value, key) => res.setHeader(key, value));
    else Object.entries(headers).forEach(([key, value]) => res.setHeader(key, value));
  }
  if (response.body == null) return res.end();
  return res.end(typeof response.body === "string" ? response.body : Buffer.from(response.body));
}
