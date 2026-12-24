import { createFileRoute } from "@tanstack/react-router";
import { CookieAdminPage } from "../components/CookieAdminPage";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { name: "robots", content: "noindex, nofollow" },
      { title: "Cookie & Attribution Console — Buildicy Admin" },
    ],
  }),
  component: CookieAdminPage,
});
