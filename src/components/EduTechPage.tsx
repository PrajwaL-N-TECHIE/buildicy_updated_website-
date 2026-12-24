import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Mail,
  MessageCircle,
  Send,
  X,
} from "lucide-react";
import { Navbar } from "./Navbar";
import { getBrandLogoSrc, useChristmasMode } from "../lib/festive";
import { AuditBookingModal } from "./AuditBookingModal";
import { generateContactEmailHtml } from "../lib/email-templates";
import {
  formatAttributionSummary,
  identifyPixelVisitor,
  trackPixelEvent,
} from "../lib/cookies";
import {
  AgentSparkLogo,
  CloudAwsLogo,
  DockerLogo,
  GitHubLogo,
  NextJsLogo,
  NodeJsLogo,
  OpenAILogo,
  PostgresLogo,
  PythonLogo,
  ReactLogo,
  TailwindLogo,
  TypeScriptLogo,
} from "./TechLogos";

interface OfferingItem {
  id: string;
  number: string;
  title: string;
  tag: string;
  duration: string;
  summary: string;
  highlights: string[];
  outcome: string;
  image: string;
}

const CORE_OFFERINGS: OfferingItem[] = [
  {
    id: "semester-training",
    number: "01",
    title: "Semester-Based Industry Training",
    tag: "Curriculum Track",
    duration: "3–6 Months",
    summary:
      "Credit-aligned engineering cohorts embedded directly into the academic calendar. Students work like a product engineering team from week one.",
    highlights: [
      "Weekly industry sprints & live code reviews",
      "Production Git workflows & system architecture",
      "End-of-semester live product showcase",
    ],
    outcome: "Graduates leave with deployed repositories instead of static slide decks.",
    image: "/edutech/IMG_0171-thumb.webp",
  },
  {
    id: "ai-genai-workshops",
    number: "02",
    title: "AI & Generative AI Workshops",
    tag: "Intensive Bootcamp",
    duration: "2–5 Days",
    summary:
      "Hands-on workshops demystifying LLMs, prompt engineering, RAG pipelines, and applied generative AI for modern software builders.",
    highlights: [
      "LLM API integration & structured outputs",
      "Vector search & retrieval-augmented apps",
      "Live build-along with Buildicy engineers",
    ],
    outcome: "Every participant ships a working AI micro-application before the session ends.",
    image: "/edutech/IMG_0200-thumb.webp",
  },
  {
    id: "fullstack-engineering",
    number: "03",
    title: "Full-Stack & Software Engineering Training",
    tag: "Core Engineering",
    duration: "8–16 Weeks",
    summary:
      "End-to-end modern web and backend engineering covering React, TypeScript, Python, REST/RPC APIs, databases, and cloud deployment.",
    highlights: [
      "Frontend architecture with React & TypeScript",
      "Scalable Python & Node backend services",
      "Cloud hosting, CI/CD & observability basics",
    ],
    outcome: "Bridges the gap between academic syntax and production-grade software.",
    image: "/edutech/IMG_0202-thumb.webp",
  },
  {
    id: "ai-agents",
    number: "04",
    title: "AI Agents & Emerging Technology Programs",
    tag: "Frontier Tech",
    duration: "4–8 Weeks",
    summary:
      "Deep-dive programs on autonomous AI agents, tool-calling architectures, voice AI, and multi-step workflow automation.",
    highlights: [
      "Tool-use & multi-agent orchestration",
      "Automated business & campus workflows",
      "Evaluation, guardrails & latency tuning",
    ],
    outcome: "Prepares students for the next wave of AI-native engineering roles.",
    image: "/edutech/IMG_9821-thumb.webp",
  },
  {
    id: "hackathons",
    number: "05",
    title: "Hackathons, Ideathons & Innovation Challenges",
    tag: "Campus Events",
    duration: "24–48 Hours",
    summary:
      "End-to-end problem statement curation, technical mentorship, and judging for high-energy campus hackathons and ideathons.",
    highlights: [
      "Real industry problem statements",
      "On-floor architecture & pitch mentoring",
      "Demo day evaluation & winner fast-tracking",
    ],
    outcome: "Turns campus auditoriums into rapid prototyping studios.",
    image: "/edutech/IMG_9837-thumb.webp",
  },
  {
    id: "project-mentorship",
    number: "06",
    title: "Real-World Project Development & Mentorship",
    tag: "Capstone Studio",
    duration: "1–2 Semesters",
    summary:
      "Direct 1-on-team mentorship from practicing engineers to take final-year and pre-final-year capstones from idea to live deployment.",
    highlights: [
      "Architecture & database schema reviews",
      "UI/UX polish & performance audits",
      "Demo-ready storytelling & documentation",
    ],
    outcome: "Elevates student capstones into portfolio-grade case studies.",
    image: "/edutech/IMG_9847-thumb.webp",
  },
  {
    id: "internships-talent",
    number: "07",
    title: "Internship & Talent Identification Opportunities",
    tag: "Talent Pipeline",
    duration: "Ongoing",
    summary:
      "Continuous talent scouting across cohorts and hackathons, connecting standout student builders with internships and real-world engineering tracks.",
    highlights: [
      "Performance-based internship shortlisting",
      "Real client & studio product exposure",
      "Direct technical interview readiness",
    ],
    outcome: "Creates a merit-first bridge from campus classrooms to industry teams.",
    image: "/edutech/79d48e9a-b527-4020-a5bb-2d5629d89fc5-thumb.webp",
  },
];

const TECH_MARQUEE_ROW_1 = [
  { name: "Generative AI & LLMs", Logo: OpenAILogo, color: "text-slate-900" },
  { name: "React", Logo: ReactLogo, color: "" },
  { name: "Python", Logo: PythonLogo, color: "" },
  { name: "TypeScript", Logo: TypeScriptLogo, color: "" },
  { name: "Next.js", Logo: NextJsLogo, color: "" },
  { name: "Node.js", Logo: NodeJsLogo, color: "" },
  { name: "AI Agents", Logo: AgentSparkLogo, color: "" },
  { name: "Cloud & AWS", Logo: CloudAwsLogo, color: "" },
];

const TECH_MARQUEE_ROW_2 = [
  { name: "Docker & Containers", Logo: DockerLogo, color: "" },
  { name: "PostgreSQL", Logo: PostgresLogo, color: "" },
  { name: "Tailwind CSS", Logo: TailwindLogo, color: "" },
  { name: "GitHub & CI/CD", Logo: GitHubLogo, color: "text-slate-900" },
  { name: "RAG Pipelines", Logo: OpenAILogo, color: "text-purple-600" },
  { name: "Backend Engineering", Logo: NodeJsLogo, color: "" },
  { name: "Full Stack Systems", Logo: ReactLogo, color: "" },
  { name: "Autonomous Workflows", Logo: AgentSparkLogo, color: "" },
];

const HERO_SLIDES = [
  {
    src: "/edutech/IMG_9529.webp",
    alt: "Buildicy mentors guiding student teams in a hands-on campus session",
  },
  {
    src: "/edutech/IMG_0200.webp",
    alt: "Students building real-world AI and software applications during a Buildicy EduTech workshop",
  },
  {
    src: "/edutech/IMG_0171.webp",
    alt: "Engineering cohort collaborating during a Buildicy industry training sprint",
  },
  {
    src: "/edutech/IMG_0202.webp",
    alt: "Full-stack coding lab at Kumaraguru Institute",
  },
  {
    src: "/edutech/IMG_9837.webp",
    alt: "Student team presenting their project architecture on demo day",
  },
];

const CAMPUS_GALLERY = [
  {
    src: "/edutech/IMG_9529-thumb.webp",
    caption: "1-on-1 team mentoring & sprint review",
    tag: "Kumaraguru Institute",
  },
  {
    src: "/edutech/IMG_0200-thumb.webp",
    caption: "Hands-on AI & full-stack lab session",
    tag: "Kumaraguru Institute",
  },
  {
    src: "/edutech/IMG_0171-thumb.webp",
    caption: "Collaborative cohort sprint in progress",
    tag: "600+ Students",
  },
  {
    src: "/edutech/IMG_9821-thumb.webp",
    caption: "Live engineering mentorship & Q&A",
    tag: "Industry Mentors",
  },
  {
    src: "/edutech/IMG_9837-thumb.webp",
    caption: "Student team pitching live architecture",
    tag: "Demo Day",
  },
  {
    src: "/edutech/IMG_0202-thumb.webp",
    caption: "Real-world software builds on laptops",
    tag: "Practical Labs",
  },
  {
    src: "/edutech/IMG_9847-thumb.webp",
    caption: "Ideathon & capstone presentation",
    tag: "Innovation Challenge",
  },
  {
    src: "/edutech/IMG_8750-thumb.webp",
    caption: "Interactive problem-solving workshop",
    tag: "Campus Cohort",
  },
  {
    src: "/edutech/79d48e9a-b527-4020-a5bb-2d5629d89fc5-thumb.webp",
    caption: "Team showcase & peer code review",
    tag: "Talent Pipeline",
  },
];

interface EditorialDispatch {
  id: string;
  issue: string;
  category: string;
  readTime: string;
  title: string;
  excerpt: string;
  thumb: string;
  image: string;
  body: string[];
  takeaways: string[];
}

const EDITORIAL_DISPATCHES: EditorialDispatch[] = [
  {
    id: "kumaraguru-600",
    issue: "01",
    category: "Institutional Impact",
    readTime: "4 min read",
    title: "How We Trained 600+ Students at Kumaraguru Institute to Ship Real Software",
    excerpt:
      "Moving beyond textbook syntax: how structured sprints, live debugging, and real problem statements turned classroom sessions into an engineering studio.",
    thumb: "/edutech/IMG_0171-thumb.webp",
    image: "/edutech/IMG_0171.webp",
    body: [
      "Traditional campus workshops often end with a slide deck and a certificate — leaving students unsure how real software is built, tested, and shipped in industry.",
      "Across our engagement with Kumaraguru Institute, Buildicy partnered with faculty and student coordinators to train 600+ students through hands-on, project-first cohorts.",
      "Instead of passive lectures, every session centered on live system building: writing clean frontend interfaces, wiring backend APIs, integrating AI workflows, and presenting working demos on stage.",
    ],
    takeaways: [
      "600+ students trained across practical engineering & AI tracks",
      "Team-based sprints mirroring real startup product cycles",
      "Live stage pitches evaluating architecture, UX, and execution",
    ],
  },
  {
    id: "ai-agents-campus",
    issue: "02",
    category: "Curriculum Design",
    readTime: "3 min read",
    title: "Teaching AI Agents & Generative AI Without the Hype",
    excerpt:
      "Why we focus on tool-calling, structured outputs, evaluation, and full-stack integration rather than surface-level prompt tricks.",
    thumb: "/edutech/IMG_0200-thumb.webp",
    image: "/edutech/IMG_0200.webp",
    body: [
      "Generative AI is reshaping every software engineering role, yet most campus curricula still treat AI as isolated theory or simple chat prompts.",
      "Our AI & GenAI workshops teach students how LLMs actually fit into production systems — from structured JSON outputs and API orchestration to building autonomous agents that solve real operational workflows.",
      "Students leave with mental models they can apply immediately in hackathons, capstones, and technical interviews.",
    ],
    takeaways: [
      "Hands-on LLM integration inside real React & Python apps",
      "Understanding agent loops, tool use, and failure modes",
      "Practical deployment & cost/latency awareness",
    ],
  },
  {
    id: "hackathons-talent",
    issue: "03",
    category: "Talent Pipeline",
    readTime: "3 min read",
    title: "From Campus Hackathons to Production Internships",
    excerpt:
      "How ideathons and semester-long mentorship help institutions and industry identify high-agency builders early.",
    thumb: "/edutech/IMG_9837-thumb.webp",
    image: "/edutech/IMG_9837.webp",
    body: [
      "Resumes rarely capture how a student thinks under pressure, collaborates in a team, or debugs an unfamiliar codebase.",
      "Through Buildicy-mentored hackathons, ideathons, and 3–6 month semester cohorts, we observe students building real products end-to-end.",
      "High-performing builders are fast-tracked into internship opportunities and real-world project mentorship — giving colleges stronger placement outcomes and giving teams proven talent.",
    ],
    takeaways: [
      "Real-world problem statements curated with industry context",
      "Direct mentor feedback during 24–48 hour build sprints",
      "Merit-based internship & talent identification pipeline",
    ],
  },
];

const PARTNERSHIP_TYPES = [
  "Semester-Based Industry Training (3–6 Months)",
  "AI & Generative AI Workshop",
  "Full-Stack & Software Engineering Program",
  "Hackathon / Ideathon Collaboration",
  "Department MoU & Talent Pipeline",
];

const WHATSAPP_EDUTECH_URL = `https://wa.me/919150890205?text=${encodeURIComponent(
  "Hi Buildicy EduTech team, we'd like to discuss an institutional partnership / training program for our college."
)}`;

export function EduTechPage() {
  const christmasMode = useChristmasMode();
  const [auditModalOpen, setAuditModalOpen] = useState(false);
  const [activeOfferingId, setActiveOfferingId] = useState<string>(CORE_OFFERINGS[0].id);
  const [selectedDispatch, setSelectedDispatch] = useState<EditorialDispatch | null>(null);
  const [heroSlideIdx, setHeroSlideIdx] = useState(0);
  const [loadedSlides, setLoadedSlides] = useState<number[]>([0]);
  const [trainedCount, setTrainedCount] = useState(600);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const heroParallaxRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  // Preload next hero slide gently after initial paint and as slides advance
  useEffect(() => {
    const nextIdx = (heroSlideIdx + 1) % HERO_SLIDES.length;
    const t = window.setTimeout(() => {
      setLoadedSlides((prev) => (prev.includes(nextIdx) ? prev : [...prev, nextIdx]));
    }, heroSlideIdx === 0 && loadedSlides.length === 1 ? 650 : 50);
    return () => window.clearTimeout(t);
  }, [heroSlideIdx, loadedSlides.length]);

  // Auto-advance hero image every 4.5s
  useEffect(() => {
    const timer = window.setInterval(() => {
      setHeroSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, []);

  // Zero-re-render GPU scroll progress bar & subtle hero image parallax
  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const doc = document.documentElement;
        const scrollable = doc.scrollHeight - window.innerHeight;
        const progress = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
        if (progressBarRef.current) {
          progressBarRef.current.style.transform = `scaleX(${progress})`;
        }
        if (heroParallaxRef.current) {
          const offset = Math.min(48, window.scrollY * 0.08);
          heroParallaxRef.current.style.transform = `translate3d(0, ${offset}px, 0) scale(1.06)`;
        }
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Count-up animation for 600+ students when stats enter viewport
  useEffect(() => {
    const el = statsRef.current;
    if (!el) return;
    let frameId = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        observer.disconnect();
        const duration = 1100;
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          setTrainedCount(Math.round(eased * 600));
          if (t < 1) frameId = window.requestAnimationFrame(tick);
        };
        setTrainedCount(0);
        frameId = window.requestAnimationFrame(tick);
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      if (frameId) window.cancelAnimationFrame(frameId);
    };
  }, []);

  // Partnership Enquiry Form State
  const [institution, setInstitution] = useState("");
  const [contactName, setContactName] = useState("");
  const [roleOrDept, setRoleOrDept] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [programType, setProgramType] = useState(PARTNERSHIP_TYPES[0]);
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Scroll reveal observer
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const els = root.querySelectorAll(
      ".reveal, .reveal-left, .reveal-right, .reveal-scale, .reveal-zoom, .reveal-blur, .reveal-flip"
    );
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const activeOffering =
    CORE_OFFERINGS.find((o) => o.id === activeOfferingId) || CORE_OFFERINGS[0];

  const handlePartnerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!institution.trim()) {
      toast.error("Please enter your college or institution name");
      return;
    }
    if (!contactName.trim()) {
      toast.error("Please enter your name");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      toast.error("Please enter a valid institutional or work email");
      return;
    }

    setIsSubmitting(true);
    identifyPixelVisitor(email);
    trackPixelEvent("edutech_enquiry_submitted", {
      institution,
      programType,
    });

    const composedMessage = [
      `Institution: ${institution}`,
      roleOrDept ? `Department / Role: ${roleOrDept}` : null,
      phone ? `Phone / WhatsApp: ${phone}` : null,
      `Program Interest: ${programType}`,
      message.trim() ? `\nNotes:\n${message.trim()}` : null,
      `\n[Attribution] ${formatAttributionSummary()}`,
    ]
      .filter(Boolean)
      .join("\n");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: `${contactName} (${institution})`,
          email,
          service: `EduTech: ${programType}`,
          message: composedMessage,
          html: generateContactEmailHtml({
            clientName: `${contactName} — ${institution}`,
            clientEmail: email,
            serviceNeeded: `EduTech Partnership: ${programType}`,
            message: composedMessage,
            submittedAt: new Date().toLocaleString(),
          }),
        }),
      });

      if (res.ok) {
        setIsSubmitted(true);
        toast.success("Partnership enquiry received!", {
          description: "Our EduTech team will reach out within 24 hours.",
        });
        return;
      }
      throw new Error("Server error");
    } catch {
      try {
        const fd = new FormData();
        fd.append("_subject", `EduTech Partnership Enquiry — ${institution}`);
        fd.append("_template", "table");
        fd.append("_captcha", "false");
        fd.append("institution", institution);
        fd.append("contact_name", contactName);
        fd.append("email", email);
        fd.append("program_type", programType);
        fd.append("message", composedMessage);

        const fallbackRes = await fetch("https://formsubmit.co/ajax/hello@buildicy.com", {
          method: "POST",
          body: fd,
        });
        if (fallbackRes.ok) {
          setIsSubmitted(true);
          toast.success("Partnership enquiry received!");
          return;
        }
      } catch {
        // handled below
      }
      toast.error("Could not send enquiry right now", {
        description: "Please email hello@buildicy.com or message us on WhatsApp.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      ref={rootRef}
      className="min-h-screen bg-[#faf8f5] text-slate-900 font-sans antialiased selection:bg-purple-600 selection:text-white overflow-x-hidden"
    >
      {/* Official Buildicy Fixed Header */}
      <Navbar onOpenAudit={() => setAuditModalOpen(true)} activeRoute="edutech" />

      {/* Minimalist GPU Scroll Progress Bar */}
      <div className="fixed inset-x-0 top-20 z-40 h-[2px] bg-slate-200/60 pointer-events-none">
        <div
          ref={progressBarRef}
          className="h-full bg-purple-600 origin-left will-change-transform"
          style={{ transform: "scaleX(0)" }}
        />
      </div>

      <main className="pt-24 sm:pt-28">
        {/* ============================================================
            1. MINIMALIST EDITORIAL MASTHEAD + HERO (01/08)
           ============================================================ */}
        <section className="mx-auto max-w-[1320px] px-5 sm:px-8 md:px-10 pt-6 pb-16 sm:pb-24">
          {/* Bold Editorial Masthead + Outlined Sub-headline + Partner Lockup */}
          <div className="mb-10 sm:mb-12 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <h1 className="font-display text-5xl sm:text-7xl md:text-8xl lg:text-[6.25rem] font-extrabold tracking-tight leading-[0.95] text-slate-900">
                buildicy <span className="text-purple-600">edutech.</span>
              </h1>
              <p
                className="mt-4 font-display text-2xl sm:text-4xl md:text-5xl font-bold tracking-tight leading-[1.12] text-transparent"
                style={{
                  WebkitTextStroke: "1.2px #334155",
                }}
              >
                Bridging Education &amp; Industry Through Technology.
              </p>
            </div>

            {/* Above-the-fold Kumaraguru Official Tie-Up Pill */}
            <div className="inline-flex items-center gap-4 self-start lg:self-end rounded-2xl border border-slate-200 bg-white px-4 py-3 shrink-0">
              <img
                src="/edutech/kumaraguru-kct.webp"
                alt="Kumaraguru College of Technology"
                width={165}
                height={44}
                decoding="async"
                className="h-10 sm:h-11 w-auto object-contain"
              />
              <div className="border-l border-slate-200 pl-3.5 text-left">
                <div className="text-[10px] font-mono uppercase tracking-widest text-purple-600 font-semibold">
                  Academic Partner
                </div>
                <div className="text-xs font-semibold text-slate-900">
                  600+ Students Trained
                </div>
              </div>
            </div>
          </div>

          {/* Clean Numbered Hero Feature Card (01/08) with Auto-Changing Slides */}
          <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-900 group">
            <div className="relative aspect-[16/10] sm:aspect-[16/8] lg:aspect-[16/7] w-full overflow-hidden">
              <div
                ref={heroParallaxRef}
                className="absolute inset-0 will-change-transform"
                style={{ transform: "translate3d(0, 0px, 0) scale(1.06)" }}
              >
                {HERO_SLIDES.map((slide, idx) => {
                  const shouldRender = idx === heroSlideIdx || loadedSlides.includes(idx);
                  if (!shouldRender) return null;
                  return (
                    <img
                      key={slide.src}
                      src={slide.src}
                      alt={slide.alt}
                      width={1440}
                      height={1080}
                      loading={idx === 0 ? "eager" : "lazy"}
                      decoding="async"
                      fetchPriority={idx === 0 ? "high" : "low"}
                      className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-1000 ease-in-out brightness-[0.72] ${
                        idx === heroSlideIdx ? "opacity-100" : "opacity-0 pointer-events-none"
                      }`}
                    />
                  );
                })}
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent" />

              {/* Top-left Issue Counter & Top-right Slide Dots */}
              <div className="absolute top-5 left-5 sm:top-8 sm:left-8 flex items-center gap-3 z-10">
                <span className="font-mono text-2xl sm:text-4xl font-bold tracking-tight text-white">
                  01<span className="text-white/50">/08</span>
                </span>
              </div>
              <div className="absolute top-6 right-5 sm:top-9 sm:right-8 flex items-center gap-2 z-10">
                {HERO_SLIDES.map((slide, idx) => (
                  <button
                    key={slide.src}
                    type="button"
                    aria-label={`Show hero photo ${idx + 1}`}
                    onClick={() => {
                      if (!loadedSlides.includes(idx)) {
                        setLoadedSlides((prev) => [...prev, idx]);
                      }
                      setHeroSlideIdx(idx);
                    }}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      idx === heroSlideIdx
                        ? "w-6 bg-white"
                        : "w-2 bg-white/45 hover:bg-white/75"
                    }`}
                  />
                ))}
              </div>

              {/* Bottom Editorial Overlay */}
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-10 md:p-12 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                <div className="max-w-2xl">
                  <h2 className="font-display text-2xl sm:text-4xl md:text-[2.75rem] font-bold tracking-tight text-white leading-tight">
                    Turning Campuses Into Practical Engineering Studios.
                  </h2>
                  <p className="mt-3 text-sm sm:text-base text-slate-200 leading-relaxed max-w-xl">
                    We partner with colleges and engineering departments to deliver semester-based
                    industry training, AI &amp; GenAI workshops, hackathons, and direct talent
                    pipelines.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <a
                    href="#partner-form"
                    className="inline-flex items-center gap-2 rounded-full bg-white text-slate-900 hover:bg-purple-600 hover:text-white px-6 py-3.5 text-sm font-semibold transition-colors"
                  >
                    Partner With Us
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                  <a
                    href="#offerings"
                    className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-black/30 hover:bg-white/10 backdrop-blur-sm px-5 py-3.5 text-sm font-semibold text-white transition-colors"
                  >
                    Explore Programs
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            2. IMPACT: 600+ STUDENTS TRAINED AT KUMARAGURU INSTITUTE
           ============================================================ */}
        <section className="section-perf border-t border-slate-200 bg-white py-16 sm:py-24">
          <div className="mx-auto max-w-[1320px] px-5 sm:px-8 md:px-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-14 reveal">
              <div className="lg:col-span-7">
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-purple-600 mb-3">
                  02 / Institutional Proof
                </p>
                <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.08]">
                  600+ Students Trained at Kumaraguru Institute.
                </h2>
              </div>
              <div className="lg:col-span-5">
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  No passive theory slides. Practicing engineers mentoring student teams directly in
                  classrooms, labs, and demo days — shipping full-stack apps and AI workflows.
                </p>
              </div>
            </div>

            {/* Official Kumaraguru Institutional Tie-Up Banner */}
            <div className="mb-10 rounded-2xl border border-slate-200 bg-[#faf8f5] p-5 sm:p-7 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                <div className="flex items-center gap-2.5">
                  <img
                    src={getBrandLogoSrc(christmasMode)}
                    alt="Buildicy"
                    width={40}
                    height={36}
                    loading="lazy"
                    decoding="async"
                    className="h-8 sm:h-9 w-auto object-contain"
                  />
                  <span className="font-display text-lg font-bold text-slate-900">Buildicy</span>
                </div>
                <span className="font-mono text-sm text-slate-400">×</span>
                <img
                  src="/edutech/kumaraguru-kct.webp"
                  alt="Kumaraguru College of Technology"
                  width={209}
                  height={56}
                  loading="lazy"
                  decoding="async"
                  className="h-11 sm:h-14 w-auto object-contain"
                />
              </div>
              <div className="flex flex-col sm:items-end">
                <span className="text-xs font-mono text-slate-600 font-semibold">
                  600+ Students Trained · Coimbatore
                </span>
              </div>
            </div>

            {/* Minimalist Hairline Stat Grid */}
            <div
              ref={statsRef}
              className="grid grid-cols-2 lg:grid-cols-4 border-y border-slate-200 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 mb-14"
            >
              {[
                {
                  metric: `${trainedCount}+`,
                  label: "Students Trained",
                  sub: "Kumaraguru Institute",
                },
                {
                  metric: "3–6 Mo",
                  label: "Semester Tracks",
                  sub: "Credit-aligned sprints",
                },
                {
                  metric: "100%",
                  label: "Hands-On Builds",
                  sub: "Deployed repositories",
                },
                {
                  metric: "B2B",
                  label: "College MoUs",
                  sub: "Department-level scale",
                },
              ].map((stat, idx) => (
                <div
                  key={stat.label}
                  className={`reveal-flip stagger-${idx + 1} py-7 px-4 sm:px-6 first:pl-0`}
                >
                  <div className="font-display text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight tabular-nums">
                    {stat.metric}
                  </div>
                  <div className="mt-2 text-sm font-semibold text-purple-600">{stat.label}</div>
                  <div className="mt-0.5 text-xs font-mono text-slate-500">{stat.sub}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Clean Campus Photo Strip Marquee */}
          <div className="relative w-full overflow-hidden">
            <div className="flex w-max gap-5 animate-carousel-left">
              {[...CAMPUS_GALLERY, ...CAMPUS_GALLERY].map((item, index) => (
                <figure
                  key={`${item.src}-${index}`}
                  className="group w-[280px] sm:w-[350px] shrink-0"
                >
                  <div className="aspect-[16/10] overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                    <img
                      src={item.src}
                      alt={item.caption}
                      width={720}
                      height={540}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <figcaption className="mt-2.5 flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-slate-700 truncate">{item.caption}</span>
                    <span className="shrink-0 font-mono text-[11px] text-purple-600">
                      {item.tag}
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* ============================================================
            3. MINIMALIST TECHNOLOGY MARQUEE
           ============================================================ */}
        <section className="section-perf py-12 sm:py-16 border-y border-slate-200 bg-[#faf8f5] overflow-hidden">
          <div className="mx-auto max-w-[1320px] px-5 sm:px-8 md:px-10 mb-6 flex items-center justify-between">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-purple-600">
              03 / Technologies We Teach
            </span>
            <span className="hidden sm:inline font-mono text-xs text-slate-400">
              INDUSTRY STACK
            </span>
          </div>

          <div className="relative flex overflow-hidden py-2">
            <div className="flex w-max items-center gap-4 animate-carousel-left">
              {[...TECH_MARQUEE_ROW_1, ...TECH_MARQUEE_ROW_1, ...TECH_MARQUEE_ROW_1].map(
                (tech, i) => {
                  const Icon = tech.Logo;
                  return (
                    <div
                      key={`r1-${i}`}
                      className="flex items-center gap-3 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm sm:text-base font-display font-semibold text-slate-900 whitespace-nowrap"
                    >
                      <Icon className={`w-5 h-5 shrink-0 ${tech.color}`} />
                      <span>{tech.name}</span>
                    </div>
                  );
                }
              )}
            </div>
          </div>

          <div className="relative flex overflow-hidden py-2 mt-2">
            <div className="flex w-max items-center gap-4 animate-carousel-right">
              {[...TECH_MARQUEE_ROW_2, ...TECH_MARQUEE_ROW_2, ...TECH_MARQUEE_ROW_2].map(
                (tech, i) => {
                  const Icon = tech.Logo;
                  return (
                    <div
                      key={`r2-${i}`}
                      className="flex items-center gap-2.5 rounded-full border border-slate-200/80 bg-white/70 px-4 py-2 text-xs sm:text-sm font-mono text-slate-700 whitespace-nowrap"
                    >
                      <Icon className={`w-4 h-4 shrink-0 ${tech.color}`} />
                      <span>{tech.name}</span>
                    </div>
                  );
                }
              )}
            </div>
          </div>
        </section>

        {/* ============================================================
            4. WHAT WE OFFER (7 CORE OFFERINGS - CLEAN EDITORIAL INDEX)
           ============================================================ */}
        <section
          id="offerings"
          className="section-perf mx-auto max-w-[1320px] px-5 sm:px-8 md:px-10 py-20 sm:py-28"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 reveal">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-purple-600 mb-3">
                04 / What We Offer
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-slate-900">
                Seven Pillars of Industry-First Education.
              </h2>
            </div>
            <p className="max-w-md text-sm sm:text-base text-slate-600 leading-relaxed">
              Designed exclusively for colleges, universities, and engineering departments — not
              generic retail courses.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Left Minimalist Numbered Index */}
            <div className="lg:col-span-6 border-t border-slate-200">
              {CORE_OFFERINGS.map((offering) => {
                const isActive = offering.id === activeOffering.id;
                return (
                  <button
                    key={offering.id}
                    type="button"
                    onClick={() => setActiveOfferingId(offering.id)}
                    className={`w-full text-left border-b border-slate-200 py-4 sm:py-5 px-2 transition-colors cursor-pointer flex items-center justify-between gap-4 ${
                      isActive ? "bg-white" : "hover:bg-white/60"
                    }`}
                  >
                    <div className="flex items-baseline gap-4 min-w-0">
                      <span
                        className={`font-mono text-xs font-bold shrink-0 ${
                          isActive ? "text-purple-600" : "text-slate-400"
                        }`}
                      >
                        {offering.number}
                      </span>
                      <div className="min-w-0">
                        <div
                          className={`font-display text-base sm:text-lg font-bold truncate ${
                            isActive ? "text-slate-900" : "text-slate-700"
                          }`}
                        >
                          {offering.title}
                        </div>
                        <div className="text-xs font-mono text-slate-500 mt-0.5">
                          {offering.tag} · {offering.duration}
                        </div>
                      </div>
                    </div>
                    <ArrowRight
                      className={`w-4 h-4 shrink-0 transition-transform ${
                        isActive ? "text-purple-600 translate-x-0.5" : "text-slate-300"
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {/* Right Clean Editorial Detail Card */}
            <div className="lg:col-span-6 lg:sticky lg:top-28">
              <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
                <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
                  <img
                    src={activeOffering.image}
                    alt={activeOffering.title}
                    width={720}
                    height={450}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-all duration-500"
                  />
                </div>

                <div className="p-6 sm:p-8">
                  <div className="flex items-center gap-3 text-xs font-mono text-purple-600 mb-2">
                    <span>PROGRAM {activeOffering.number} / 07</span>
                    <span>·</span>
                    <span className="text-slate-500">{activeOffering.duration}</span>
                  </div>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                    {activeOffering.title}
                  </h3>
                  <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
                    {activeOffering.summary}
                  </p>

                  <div className="mt-6 space-y-2.5 border-t border-slate-100 pt-5">
                    {activeOffering.highlights.map((h) => (
                      <div key={h} className="flex items-start gap-2.5 text-sm text-slate-700">
                        <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
                        <span>{h}</span>
                      </div>
                    ))}
                  </div>

                  <p className="mt-5 text-xs sm:text-sm font-medium text-slate-900 bg-[#faf8f5] border border-slate-200 rounded-xl p-3.5">
                    Outcome: {activeOffering.outcome}
                  </p>

                  <div className="mt-6 flex items-center justify-between gap-4">
                    <a
                      href="#partner-form"
                      onClick={() => setProgramType(activeOffering.title)}
                      className="inline-flex items-center gap-2 rounded-full bg-slate-900 hover:bg-purple-600 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white transition-colors"
                    >
                      Request This Program
                      <ArrowRight className="w-4 h-4" />
                    </a>
                    <span className="text-xs font-mono text-slate-400">
                      Tailored per department
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            5. ALTERNATING EDITORIAL SPREADS (CRECONTENT STYLE, LIGHT)
           ============================================================ */}
        <section className="section-perf border-t border-slate-200 bg-white py-20 sm:py-28">
          <div className="mx-auto max-w-[1320px] px-5 sm:px-8 md:px-10 space-y-24 sm:space-y-32">
            {/* Spread 05: Industry-Oriented Learning */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
              <div className="lg:col-span-6 reveal-left">
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
                  <img
                    src="/edutech/IMG_0202-thumb.webp"
                    alt="Students coding and building full-stack projects during Buildicy practical lab"
                    width={720}
                    height={540}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[4/3] w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                  />
                </div>
              </div>

              <div className="lg:col-span-6 reveal-right">
                <span className="font-mono text-xs uppercase tracking-[0.2em] text-purple-600">
                  05 / Industry-Oriented Learning
                </span>
                <h2 className="mt-3 font-display text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.08]">
                  Practical Implementation Over Rote Memorization.
                </h2>
                <p className="mt-5 text-base text-slate-600 leading-relaxed">
                  Employers hire builders who can architect systems, debug production issues, and
                  ship AI-enabled software. Every Buildicy cohort replaces passive lectures with
                  live engineering sprints.
                </p>
                <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-6 border-t border-slate-200 pt-6">
                  {[
                    {
                      title: "Live Product Sprints",
                      desc: "Students build and deploy real web apps, APIs, and AI agents in teams.",
                    },
                    {
                      title: "Modern AI Tooling",
                      desc: "Hands-on fluency with LLMs, prompt workflows, and AI-assisted coding.",
                    },
                    {
                      title: "Code & Architecture Reviews",
                      desc: "Direct feedback from practicing engineers on clean, maintainable code.",
                    },
                    {
                      title: "Demo Day Culture",
                      desc: "Every cohort ends with live product demos in front of mentors and peers.",
                    },
                  ].map((item) => (
                    <div key={item.title}>
                      <h3 className="font-display font-bold text-slate-900 text-base">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Spread 06: Institutional Partnerships */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
              <div className="lg:col-span-6 order-2 lg:order-1 reveal-left">
                <span className="font-mono text-xs uppercase tracking-[0.2em] text-purple-600">
                  06 / Institutional Partnerships
                </span>
                <h2 className="mt-3 font-display text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.08]">
                  College &amp; Department-Level Collaboration.
                </h2>
                <p className="mt-5 text-base text-slate-600 leading-relaxed">
                  We integrate seamlessly with engineering colleges, autonomous institutions, and
                  departments (CSE, AI&amp;DS, IT, ECE) to elevate student readiness without
                  disrupting academic schedules.
                </p>

                <ul className="mt-7 space-y-3 border-t border-slate-200 pt-6">
                  {[
                    "Structured MoUs for semester-long or annual training tracks",
                    "Department-specific syllabi tailored to 2nd, 3rd, and final-year cohorts",
                    "Co-hosted campus hackathons, ideathons, and innovation labs",
                    "Dedicated technical mentors & measurable cohort skill reports",
                  ].map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-3 text-sm sm:text-base text-slate-700"
                    >
                      <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0 mt-1" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-8">
                  <a
                    href="#partner-form"
                    className="inline-flex items-center gap-2 rounded-full bg-slate-900 hover:bg-purple-600 px-6 py-3 text-sm font-semibold text-white transition-colors"
                  >
                    Schedule an Institutional Call
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                </div>
              </div>

              <div className="lg:col-span-6 order-1 lg:order-2 reveal-right">
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
                  <img
                    src="/edutech/IMG_9821-thumb.webp"
                    alt="Buildicy mentor engaging directly with engineering students in a classroom workshop"
                    width={540}
                    height={720}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[4/3] w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                  />
                </div>
              </div>
            </div>

            {/* Spread 07: Talent Development & Internship Pipeline */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
              <div className="lg:col-span-6 reveal-left">
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
                  <img
                    src="/edutech/IMG_9847-thumb.webp"
                    alt="Student engineering team presenting their project on stage"
                    width={720}
                    height={540}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[4/3] w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                  />
                </div>
              </div>

              <div className="lg:col-span-6 reveal-right">
                <span className="font-mono text-xs uppercase tracking-[0.2em] text-purple-600">
                  07 / Talent Development
                </span>
                <h2 className="mt-3 font-display text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.08]">
                  From Campus Cohorts to Real Internships.
                </h2>
                <p className="mt-5 text-base text-slate-600 leading-relaxed">
                  Our workshops and semester programs double as a merit-driven talent discovery
                  engine. Standout students earn internship pathways, live project apprenticeships,
                  and direct mentorship into industry engineering roles.
                </p>

                <div className="mt-8 border-t border-slate-200 divide-y divide-slate-200">
                  {[
                    {
                      step: "01",
                      title: "Build & Ship in Cohorts",
                      desc: "Students demonstrate problem-solving, code quality, and teamwork across real sprints.",
                    },
                    {
                      step: "02",
                      title: "Top Builder Identification",
                      desc: "Mentors evaluate execution velocity, ownership, and system thinking.",
                    },
                    {
                      step: "03",
                      title: "Internship & Industry Fast-Track",
                      desc: "High-potential talent gets direct access to internships and studio builds.",
                    },
                  ].map((stage) => (
                    <div key={stage.step} className="py-4 flex items-start gap-4">
                      <span className="font-mono text-xs font-bold text-purple-600 pt-1">
                        {stage.step}
                      </span>
                      <div>
                        <div className="font-display font-bold text-slate-900">{stage.title}</div>
                        <p className="text-sm text-slate-600 mt-0.5">{stage.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            6. EDITORIAL DISPATCHES ("BLOGS" SECTION — CRECONTENT STYLE)
           ============================================================ */}
        <section className="section-perf border-t border-slate-200 bg-[#faf8f5] py-20 sm:py-28">
          <div className="mx-auto max-w-[1320px] px-5 sm:px-8 md:px-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12 reveal">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-purple-600 mb-2">
                  Field Notes &amp; Case Dispatches
                </p>
                <h2 className="font-display text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-900">
                  Blogs &amp;{" "}
                  <span
                    className="text-transparent"
                    style={{ WebkitTextStroke: "1.2px #0f172a" }}
                  >
                    Dispatches.
                  </span>
                </h2>
              </div>
              <p className="text-xs font-mono text-slate-500 uppercase tracking-wider">
                Click any story to read
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
              {EDITORIAL_DISPATCHES.map((post, idx) => (
                <article
                  key={post.id}
                  onClick={() => setSelectedDispatch(post)}
                  className={`reveal stagger-${idx + 1} group cursor-pointer rounded-2xl border border-slate-200 bg-white overflow-hidden flex flex-col justify-between hover:border-purple-400 hover:-translate-y-1 transition-all duration-300`}
                >
                  <div>
                    <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
                      <img
                        src={post.thumb}
                        alt={post.title}
                        width={720}
                        height={450}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    </div>

                    <div className="p-6">
                      <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 mb-3">
                        <span className="text-purple-600 font-semibold">
                          {post.issue} · {post.category}
                        </span>
                        <span>{post.readTime}</span>
                      </div>
                      <h3 className="font-display text-xl font-bold text-slate-900 leading-snug group-hover:text-purple-600 transition-colors">
                        {post.title}
                      </h3>
                      <p className="mt-3 text-sm text-slate-600 leading-relaxed">{post.excerpt}</p>
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-2 flex items-center justify-between text-xs font-mono text-slate-900 group-hover:text-purple-600 transition-colors">
                    <span>Read Dispatch</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ============================================================
            7. CTA & INSTITUTIONAL PARTNERSHIP ENQUIRY FORM (08/08)
           ============================================================ */}
        <section
          id="partner-form"
          className="section-perf border-t border-slate-200 bg-white py-20 sm:py-28"
        >
          <div className="mx-auto max-w-[1320px] px-5 sm:px-8 md:px-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              {/* Left CTA Column */}
              <div className="lg:col-span-5 reveal-left">
                <span className="font-mono text-xs uppercase tracking-[0.2em] text-purple-600">
                  08 / Partner With Us
                </span>
                <h2 className="mt-4 font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.08]">
                  Let&apos;s Build the Next Generation of Industry-Ready Talent.
                </h2>
                <p className="mt-5 text-base text-slate-600 leading-relaxed">
                  Bring semester-long engineering tracks, AI &amp; GenAI workshops, or high-impact
                  hackathons to your campus. Tell us about your department goals and we&apos;ll
                  prepare a tailored program blueprint.
                </p>

                <div className="mt-8 space-y-3">
                  <a
                    href={WHATSAPP_EDUTECH_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-[#faf8f5] hover:border-purple-400 p-4 transition-colors group"
                  >
                    <div className="flex items-center gap-3">
                      <MessageCircle className="w-5 h-5 text-emerald-600" />
                      <div>
                        <div className="text-sm font-semibold text-slate-900">
                          Quick WhatsApp Connect
                        </div>
                        <div className="text-xs font-mono text-slate-500">+91 91508 90205</div>
                      </div>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-purple-600 transition-colors" />
                  </a>

                  <a
                    href="mailto:hello@buildicy.com?subject=Buildicy%20EduTech%20Institutional%20Partnership"
                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-[#faf8f5] hover:border-purple-400 p-4 transition-colors group"
                  >
                    <div className="flex items-center gap-3">
                      <Mail className="w-5 h-5 text-purple-600" />
                      <div>
                        <div className="text-sm font-semibold text-slate-900">
                          Direct Studio Email
                        </div>
                        <div className="text-xs font-mono text-slate-500">hello@buildicy.com</div>
                      </div>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-purple-600 transition-colors" />
                  </a>
                </div>
              </div>

              {/* Right Clean Light Form */}
              <div className="lg:col-span-7 reveal-right">
                <div className="rounded-2xl border border-slate-200 bg-[#faf8f5] p-6 sm:p-10">
                  {isSubmitted ? (
                    <div className="py-12 text-center space-y-4">
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-purple-100 text-purple-600">
                        <CheckCircle2 className="w-6 h-6" />
                      </div>
                      <h3 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                        Partnership Enquiry Sent
                      </h3>
                      <p className="text-sm sm:text-base text-slate-600 max-w-md mx-auto">
                        Thank you, <strong className="text-slate-900">{contactName}</strong>. Our
                        EduTech team has received your enquiry for{" "}
                        <strong className="text-purple-600">{institution}</strong> and will respond
                        within 24 hours.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setIsSubmitted(false);
                          setMessage("");
                        }}
                        className="mt-4 inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-5 py-2.5 text-xs font-semibold text-slate-800 hover:border-slate-900 cursor-pointer"
                      >
                        Send Another Enquiry
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handlePartnerSubmit} className="space-y-5">
                      <div className="border-b border-slate-200 pb-4">
                        <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                          Institutional Partnership Enquiry
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          For Colleges, Universities, Placement Cells &amp; Student Chapters
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-mono uppercase tracking-wider text-slate-600 mb-1.5">
                            College / Institution Name *
                          </label>
                          <input
                            type="text"
                            value={institution}
                            onChange={(e) => setInstitution(e.target.value)}
                            placeholder="e.g. Kumaraguru Institute"
                            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-purple-600 focus:outline-none"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-mono uppercase tracking-wider text-slate-600 mb-1.5">
                            Your Name *
                          </label>
                          <input
                            type="text"
                            value={contactName}
                            onChange={(e) => setContactName(e.target.value)}
                            placeholder="Dr. / Prof. / Coordinator Name"
                            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-purple-600 focus:outline-none"
                            required
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-mono uppercase tracking-wider text-slate-600 mb-1.5">
                            Official Email *
                          </label>
                          <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="name@college.edu"
                            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-purple-600 focus:outline-none"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-mono uppercase tracking-wider text-slate-600 mb-1.5">
                            Phone / WhatsApp
                          </label>
                          <input
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="+91 98765 43210"
                            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-purple-600 focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-mono uppercase tracking-wider text-slate-600 mb-1.5">
                            Department / Designation
                          </label>
                          <input
                            type="text"
                            value={roleOrDept}
                            onChange={(e) => setRoleOrDept(e.target.value)}
                            placeholder="e.g. HOD CSE / Placement Officer"
                            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-purple-600 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-mono uppercase tracking-wider text-slate-600 mb-1.5">
                            Program Interest
                          </label>
                          <select
                            value={programType}
                            onChange={(e) => setProgramType(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 focus:border-purple-600 focus:outline-none"
                          >
                            {PARTNERSHIP_TYPES.map((t) => (
                              <option key={t} value={t}>
                                {t}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-mono uppercase tracking-wider text-slate-600 mb-1.5">
                          Cohort Size &amp; Goals
                        </label>
                        <textarea
                          rows={3}
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          placeholder="Tell us the approximate student count, target semester/dates, and focus areas (AI, Full-Stack, Hackathon)..."
                          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-purple-600 focus:outline-none"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-slate-900 hover:bg-purple-600 disabled:opacity-60 px-6 py-3.5 text-sm font-semibold text-white transition-colors cursor-pointer"
                      >
                        <Send className="w-4 h-4" />
                        {isSubmitting ? "Submitting Enquiry..." : "Partner With Us"}
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Minimalist Buildicy Footer */}
      <footer className="border-t border-slate-200 bg-[#faf8f5] py-10">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 md:px-10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-slate-500">
          <div className="flex items-center gap-3">
            <span className="font-display text-base font-bold text-slate-900">Buildicy EduTech</span>
            <span>·</span>
            <span>Coimbatore, India</span>
          </div>
          <div className="flex items-center gap-6">
            <Link to="/" className="hover:text-purple-600 transition-colors">
              Studio Home
            </Link>
            <Link to="/contact" className="hover:text-purple-600 transition-colors">
              Contact
            </Link>
          </div>
        </div>
      </footer>

      {/* Clean Light Editorial Dispatch Reader Modal */}
      {selectedDispatch && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4 sm:p-6"
          onClick={() => setSelectedDispatch(null)}
        >
          <div
            className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedDispatch(null)}
              aria-label="Close dispatch"
              className="absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-900 hover:bg-slate-900 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="aspect-[16/9] w-full overflow-hidden bg-slate-100">
              <img
                src={selectedDispatch.image}
                alt={selectedDispatch.title}
                decoding="async"
                className="h-full w-full object-cover"
              />
            </div>

            <div className="p-6 sm:p-8 space-y-5">
              <div className="flex items-center gap-3 text-xs font-mono text-purple-600">
                <span>DISPATCH {selectedDispatch.issue}</span>
                <span>·</span>
                <span>{selectedDispatch.category}</span>
                <span>·</span>
                <span className="text-slate-400">{selectedDispatch.readTime}</span>
              </div>

              <h3 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 leading-tight">
                {selectedDispatch.title}
              </h3>

              <div className="space-y-4 text-sm sm:text-base text-slate-600 leading-relaxed">
                {selectedDispatch.body.map((paragraph, i) => (
                  <p key={i}>{paragraph}</p>
                ))}
              </div>

              <div className="rounded-xl border border-slate-200 bg-[#faf8f5] p-5 space-y-2.5">
                <div className="font-mono text-[11px] uppercase tracking-widest text-purple-600">
                  Key Takeaways
                </div>
                {selectedDispatch.takeaways.map((t) => (
                  <div key={t} className="flex items-start gap-2.5 text-sm text-slate-800">
                    <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
                    <span>{t}</span>
                  </div>
                ))}
              </div>

              <div className="pt-2 flex justify-end">
                <a
                  href="#partner-form"
                  onClick={() => setSelectedDispatch(null)}
                  className="inline-flex items-center gap-2 rounded-full bg-slate-900 hover:bg-purple-600 px-6 py-3 text-sm font-semibold text-white transition-colors"
                >
                  Partner With Us
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Existing Buildicy Audit Modal */}
      {auditModalOpen && (
        <AuditBookingModal
          initialPackage={null}
          onClose={() => setAuditModalOpen(false)}
        />
      )}
    </div>
  );
}
