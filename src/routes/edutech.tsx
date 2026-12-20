import { createFileRoute } from "@tanstack/react-router";
import { EduTechPage } from "../components/EduTechPage";

export const Route = createFileRoute("/edutech")({
  head: () => ({
    meta: [
      { name: "robots", content: "noindex, nofollow" },
      { title: "Buildicy EduTech — Industry-Academia Training & Innovation Partner" },
      {
        name: "description",
        content:
          "Bridging Education & Industry Through Technology. Buildicy EduTech partners with colleges for semester-based industry training, AI & GenAI workshops, hackathons, and talent pipelines — 600+ students trained at Kumaraguru Institute.",
      },
      {
        property: "og:title",
        content: "Buildicy EduTech — Bridging Education & Industry Through Technology",
      },
      {
        property: "og:description",
        content:
          "600+ students trained at Kumaraguru Institute. Semester-based industry training, AI Agents, Full-Stack engineering, hackathons, and internship pipelines for institutions.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://www.buildicy.com/edutech" },
    ],
    links: [
      { rel: "preload", as: "image", href: "/edutech/IMG_9529.webp", type: "image/webp" },
      { rel: "canonical", href: "https://www.buildicy.com/edutech" },
      { rel: "alternate", href: "https://www.buildicy.com/edutech", hreflang: "x-default" },
      { rel: "alternate", href: "https://www.buildicy.com/edutech", hreflang: "en" },
    ],
  }),
  component: EduTechPage,
});
