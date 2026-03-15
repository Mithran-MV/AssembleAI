import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";

export function MarketingHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-slate-950/55 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 via-cyan-300 to-indigo-500 text-slate-950 shadow-[0_18px_35px_-18px_rgba(79,209,255,0.8)]">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <p className="font-semibold text-white">AssembleAI</p>
            <p className="text-xs text-slate-400">No-Code Drag-and-Drop AI Workflow Studio</p>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 text-sm text-slate-300 md:flex">
          <Link href="#how-it-works" className="transition hover:text-white">
            How it works
          </Link>
          <Link href="#templates" className="transition hover:text-white">
            Templates
          </Link>
          <Link href="#preview" className="transition hover:text-white">
            Product preview
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <Button variant="ghost" asChild className="hidden sm:inline-flex">
            <Link href="/login">Login</Link>
          </Button>
          <Button asChild className="rounded-2xl">
            <Link href="/dashboard">
              Get started
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
