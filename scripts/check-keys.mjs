// Reports only HTTP status codes for the configured API keys; never prints the keys.
import "./env.mjs";

const key = process.env.ANTHROPIC_API_KEY ?? "";

const asApiKey = await fetch("https://api.anthropic.com/v1/models", {
  headers: { "x-api-key": key, "anthropic-version": "2023-06-01" },
});
console.log("Anthropic as API key (x-api-key):", asApiKey.status, asApiKey.ok ? "OK" : (await asApiKey.json()).error?.message);

const asBearer = await fetch("https://api.anthropic.com/v1/models", {
  headers: { Authorization: `Bearer ${key}`, "anthropic-version": "2023-06-01" },
});
console.log("Anthropic as bearer token:", asBearer.status, asBearer.ok ? "OK" : (await asBearer.json()).error?.message);
