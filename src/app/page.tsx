import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  LayoutTemplate,
  ShieldCheck,
  Sparkles,
  Wand2,
} from "lucide-react";

import { HeroNetwork } from "@/components/landing/hero-network";
import { MarketingHeader } from "@/components/layout/marketing-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  heroWorkflowHighlights,
  landingFeatureCards,
  recentWorkflows,
  workflowTemplates,
} from "@/data/mock-data";

const storyRail = [
  {
    label: "Raw answer sheet",
    detail: "File input accepts scanned PDFs, DOCX uploads, and mobile captures.",
  },
  {
    label: "Structured understanding",
    detail: "OCR and NLP organize the answer into machine-usable rubric evidence.",
  },
  {
    label: "Confident evaluation",
    detail: "Rules, rubric scoring, and GPT feedback produce an auditable result package.",
  },
];

export default function LandingPage() {
  return (
    <div className="relative overflow-hidden">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_15%_8%,rgba(61,216,255,0.12),transparent_20%),radial-gradient(circle_at_85%_12%,rgba(122,92,255,0.16),transparent_22%),radial-gradient(circle_at_55%_55%,rgba(53,184,122,0.08),transparent_18%)]" />
      <MarketingHeader />

      <main className="mx-auto max-w-7xl px-4 pb-24 pt-10 sm:px-6 lg:px-8">
        <section className="grid items-center gap-10 pb-20 pt-8 lg:grid-cols-[1.02fr_0.98fr]">
          <div className="space-y-8">
            <div className="section-kicker">
              <Sparkles className="h-3.5 w-3.5" />
              Funded-product quality Phase 1 MVP
            </div>

            <div className="space-y-5">
              <h1 className="max-w-4xl text-5xl font-semibold leading-[0.98] tracking-tight text-white sm:text-6xl">
                Design AI Workflows Visually. Run Them Reliably. Review Them Confidently.
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-slate-300">
                AssembleAI is the no-code drag-and-drop studio for auditable AI pipelines. Compose
                OCR, NLP, rules, rubric scoring, and GPT output into one premium workflow product,
                then inspect every stage in a grounded runtime workbench.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button asChild size="lg" className="px-6">
                <Link href="/dashboard">
                  Open product demo
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="px-6">
                <Link href="/login">Login / Register</Link>
              </Button>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {heroWorkflowHighlights.map((item) => (
                <div key={item} className="metric-strip">
                  <p className="text-sm leading-6 text-slate-300">{item}</p>
                </div>
              ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {[
                { label: "Live templates", value: "05", note: "education, finance, support" },
                { label: "Avg. evaluation time", value: "2m 14s", note: "mocked but product-shaped" },
                { label: "Grounded output rate", value: "97.6%", note: "evidence-backed responses" },
              ].map((item) => (
                <div key={item.label} className="rounded-[24px] border border-white/10 bg-white/[0.025] px-4 py-4">
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-500">{item.label}</p>
                  <p className="mt-3 text-2xl font-semibold text-white">{item.value}</p>
                  <p className="mt-2 text-xs text-slate-500">{item.note}</p>
                </div>
              ))}
            </div>
          </div>

          <HeroNetwork />
        </section>

        <section className="page-section mt-6 overflow-hidden">
          <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="space-y-4">
              <div className="section-kicker">Product story</div>
              <h2 className="text-3xl font-semibold text-white sm:text-4xl">
                From raw submission to reviewer-ready AI output in one visual system.
              </h2>
              <p className="max-w-xl text-sm leading-7 text-slate-400">
                The product is intentionally built around a realistic paper-evaluation use case so
                the Phase 1 demo already reads like a deployable vertical workflow product.
              </p>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {storyRail.map((item, index) => (
                <div key={item.label} className="rounded-[26px] border border-white/10 bg-white/[0.03] p-5">
                  <Badge variant="outline" className="border-sky-400/20 bg-sky-400/10 text-sky-100">
                    Step {index + 1}
                  </Badge>
                  <p className="mt-4 text-lg font-semibold text-white">{item.label}</p>
                  <p className="mt-3 text-sm leading-7 text-slate-400">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="space-y-8 py-20">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="section-kicker">How it works</div>
              <h2 className="mt-4 text-3xl font-semibold text-white sm:text-4xl">
                Build a serious AI evaluation pipeline without backend glue work.
              </h2>
            </div>
            <p className="max-w-2xl text-sm leading-7 text-slate-400">
              AssembleAI keeps the structure simple: a visual builder, a coherent dashboard, and a
              runtime workbench that is grounded to the active workflow rather than acting like a generic chatbot.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {[
              {
                title: "Compose visually",
                description:
                  "Add file inputs, OCR, NLP, rules, rubric scoring, and GPT output as structured blocks on the canvas.",
              },
              {
                title: "Configure precisely",
                description:
                  "Adjust extraction, scoring, and output behavior in a typed inspector without changing the app architecture.",
              },
              {
                title: "Run with evidence",
                description:
                  "Inspect stage-by-stage output, grounded feedback, and contextual follow-up questions inside the workbench.",
              },
            ].map((step, index) => (
              <Card key={step.title} className="glass-panel rounded-[30px]">
                <CardHeader>
                  <Badge variant="outline" className="w-fit border-sky-400/20 bg-sky-400/10 text-sky-100">
                    Step {index + 1}
                  </Badge>
                  <CardTitle className="pt-3 text-xl text-white">{step.title}</CardTitle>
                  <CardDescription>{step.description}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </section>

        <section className="space-y-8 py-20">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="section-kicker">Capabilities</div>
              <h2 className="mt-4 text-3xl font-semibold text-white sm:text-4xl">
                One dark design system across orchestration, review, and output.
              </h2>
            </div>
            <div className="max-w-2xl text-sm leading-7 text-slate-400">
              This MVP is deliberately productized: premium surfaces, builder hierarchy, and more
              realistic data content make the experience feel closer to a funded SaaS launch than a prototype.
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            {landingFeatureCards.map((feature) => (
              <Card key={feature.title} className="glass-panel rounded-[30px]">
                <CardHeader>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-sky-200">
                    <feature.icon className="h-5 w-5" />
                  </div>
                  <CardTitle className="pt-4 text-xl text-white">{feature.title}</CardTitle>
                  <CardDescription>{feature.description}</CardDescription>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="rounded-[20px] border border-white/10 bg-slate-950/50 px-4 py-3 text-sm text-slate-300">
                    Premium spacing, richer output content, and workflow-specific UX are built into the shell.
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section className="space-y-8 py-20">
          <div>
            <div className="section-kicker">Use cases</div>
            <h2 className="mt-4 text-3xl font-semibold text-white sm:text-4xl">
              Built around real operational use cases, not generic AI abstractions.
            </h2>
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            {[
              {
                title: "Education assessment",
                body: "Evaluate answer sheets, apply curriculum policies, and generate rubric-backed feedback with improvement notes.",
              },
              {
                title: "Admissions review",
                body: "Extract applicant document fields, validate completeness, and route ambiguous cases toward manual review.",
              },
              {
                title: "Finance operations",
                body: "Capture invoices, apply policy checks, and export clean output packages for downstream workflows.",
              },
            ].map((item) => (
              <div key={item.title} className="rounded-[30px] border border-white/10 bg-white/[0.03] p-6">
                <p className="text-lg font-semibold text-white">{item.title}</p>
                <p className="mt-3 text-sm leading-7 text-slate-400">{item.body}</p>
                <div className="mt-5 flex items-center gap-2 text-sm text-sky-100">
                  <ChevronRight className="h-4 w-4" />
                  Workflow-first operational AI
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="templates" className="space-y-8 py-20">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="section-kicker">Workflow templates</div>
              <h2 className="mt-4 text-3xl font-semibold text-white sm:text-4xl">
                Start from credible workflow templates and adapt from there.
              </h2>
            </div>
            <Button asChild variant="outline">
              <Link href="/builder">
                Open builder
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {workflowTemplates.slice(0, 3).map((template) => (
              <Card key={template.id} className="glass-panel rounded-[30px]">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <Badge variant="secondary">{template.category}</Badge>
                    <LayoutTemplate className="h-4 w-4 text-slate-500" />
                  </div>
                  <CardTitle className="pt-3 text-xl text-white">{template.name}</CardTitle>
                  <CardDescription>{template.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="rounded-[22px] border border-white/10 bg-white/[0.03] p-4">
                    <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Audience</p>
                    <p className="mt-2 text-sm text-white">{template.audience}</p>
                    <p className="mt-2 text-sm text-slate-400">{template.metric}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {template.nodes.map((node) => (
                      <span
                        key={node}
                        className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-slate-300"
                      >
                        {node}
                      </span>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section id="preview" className="py-20">
          <div className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
            <Card className="glass-panel rounded-[34px] overflow-hidden">
              <CardHeader>
                <div className="section-kicker">Product preview</div>
                <CardTitle className="pt-4 text-3xl text-white">
                  From visual flow to runtime workbench, the product story stays coherent.
                </CardTitle>
                <CardDescription>
                  Every surface in Phase 1 uses the same premium dark system, stronger card
                  hierarchy, richer mock outputs, and workflow-first language.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 lg:grid-cols-2">
                {recentWorkflows.map((workflow) => (
                  <div key={workflow.id} className="rounded-[26px] border border-white/10 bg-white/[0.03] p-5">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-medium text-white">{workflow.name}</p>
                        <p className="mt-1 text-xs text-slate-500">{workflow.owner}</p>
                      </div>
                      <Badge variant="outline">{workflow.status}</Badge>
                    </div>
                    <p className="mt-4 text-sm leading-7 text-slate-400">{workflow.description}</p>
                    <div className="mt-4 grid grid-cols-2 gap-3 text-xs text-slate-500">
                      <div className="rounded-[18px] border border-white/10 bg-slate-950/45 px-3 py-2">
                        Success rate
                        <div className="mt-1 text-sm text-white">{workflow.successRate}</div>
                      </div>
                      <div className="rounded-[18px] border border-white/10 bg-slate-950/45 px-3 py-2">
                        Live signal
                        <div className="mt-1 text-sm text-white">{workflow.liveSignal}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <div className="space-y-4">
              {[
                {
                  icon: ShieldCheck,
                  title: "Review-ready by design",
                  description:
                    "The runtime and dashboard already speak the language of evidence, scoring, and future human review.",
                },
                {
                  icon: Wand2,
                  title: "Professional workbench UX",
                  description:
                    "The right panel is a contextual assistant grounded to the active run instead of a generic chat feed.",
                },
                {
                  icon: CheckCircle2,
                  title: "Premium product cohesion",
                  description:
                    "Spacing, cards, top-level chrome, node design, and content strategy now read as one product system.",
                },
              ].map((item) => (
                <div key={item.title} className="rounded-[30px] border border-white/10 bg-white/[0.03] p-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-sky-200">
                    <item.icon className="h-5 w-5" />
                  </div>
                  <p className="mt-4 text-xl font-semibold text-white">{item.title}</p>
                  <p className="mt-3 text-sm leading-7 text-slate-400">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-20">
          <div className="glass-panel-strong rounded-[38px] px-6 py-10 text-center sm:px-10">
            <div className="section-kicker justify-center">Final CTA</div>
            <h2 className="mt-5 text-4xl font-semibold text-white">
              Build auditable AI workflows that already feel ready for customers.
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-400">
              Explore the dashboard, shape the builder, and run the evaluation workbench. The data
              is mocked, but the product architecture and UX standards are set up like a real SaaS platform.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Button asChild size="lg" className="px-6">
                <Link href="/dashboard">Launch demo</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="px-6">
                <Link href="/login">Create account</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 bg-slate-950/40">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>AssembleAI Phase 1 MVP</p>
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="transition hover:text-white">
              Dashboard
            </Link>
            <Link href="/builder" className="transition hover:text-white">
              Builder
            </Link>
            <Link href="/workbench" className="transition hover:text-white">
              Workbench
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
