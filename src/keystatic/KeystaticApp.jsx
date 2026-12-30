import { Keystatic } from "@keystatic/core/ui";
import config from "../../keystatic.config.js";

export default function KeystaticApp() {
  return (
    <Keystatic
      config={config}
      appSlug={{ envName: "PUBLIC_KEYSTATIC_GITHUB_APP_SLUG", value: import.meta.env.PUBLIC_KEYSTATIC_GITHUB_APP_SLUG }}
    />
  );
}
