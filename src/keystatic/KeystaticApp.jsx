import { Keystatic } from "@keystatic/core/ui";
import config from "../../keystatic.config.js";

export default function KeystaticApp() {
  if (import.meta.env.PROD && !import.meta.env.PUBLIC_KEYSTATIC_GITHUB_APP_SLUG) {
    return (
      <main style={{ padding: "48px 24px", fontFamily: "Satoshi, Inter, system-ui, sans-serif" }}>
        <p>The editor is coming soon.</p>
      </main>
    );
  }
  return (
    <Keystatic
      config={config}
      appSlug={{ envName: "PUBLIC_KEYSTATIC_GITHUB_APP_SLUG", value: import.meta.env.PUBLIC_KEYSTATIC_GITHUB_APP_SLUG }}
    />
  );
}
