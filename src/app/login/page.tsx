"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Github, LockKeyhole, Mail, Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function LoginPage() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("ops@assembleai.app");
  const [password, setPassword] = useState("demo-password");
  const [error, setError] = useState<string | null>(null);

  const submitLabel = mode === "login" ? "Enter workspace" : "Create workspace";

  return (
    <div className="mx-auto flex min-h-screen max-w-7xl items-center px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid w-full gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="glass-panel-strong shine-border relative overflow-hidden rounded-[36px] px-6 py-8 sm:px-10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(79,209,255,0.18),transparent_20%),radial-gradient(circle_at_80%_10%,rgba(121,89,255,0.2),transparent_24%)]" />
          <div className="relative space-y-8">
            <Link href="/" className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 via-cyan-300 to-indigo-500 text-slate-950">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <p className="font-semibold text-white">AssembleAI</p>
                <p className="text-xs text-slate-400">No-Code AI Workflow Studio</p>
              </div>
            </Link>

            <div>
              <div className="section-kicker">Authentication</div>
              <h1 className="mt-5 text-4xl font-semibold text-white">Premium access experience for your AI operations team.</h1>
              <p className="mt-4 max-w-xl text-sm leading-7 text-slate-400">
                This Phase 1 auth screen is mocked for now, but the structure is ready to connect to
                real providers, team invites, and role-based access later.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {[
                { label: "Workspaces", value: "12 active", note: "ops, admissions, finance" },
                { label: "Runs today", value: "1,248", note: "live mock throughput" },
                { label: "Avg. accuracy", value: "97.6%", note: "grounded outputs" },
              ].map((item) => (
                <div key={item.label} className="rounded-[24px] border border-white/10 bg-white/[0.04] p-4">
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-500">{item.label}</p>
                  <p className="mt-2 text-xl font-semibold text-white">{item.value}</p>
                  <p className="mt-2 text-xs text-slate-500">{item.note}</p>
                </div>
              ))}
            </div>

            <div className="rounded-[28px] border border-white/10 bg-slate-950/65 p-5">
              <p className="text-sm font-medium text-white">Why teams choose AssembleAI</p>
              <div className="mt-4 space-y-3 text-sm text-slate-300">
                <div className="flex gap-3">
                  <Badge variant="success" className="mt-0.5 bg-emerald-500/15 text-emerald-200">01</Badge>
                  Auditable workflows with runtime visibility and future HITL readiness.
                </div>
                <div className="flex gap-3">
                  <Badge variant="secondary" className="mt-0.5 bg-white/[0.05] text-slate-200">02</Badge>
                  Premium builder, dashboard, and workbench experience from day one.
                </div>
                <div className="flex gap-3">
                  <Badge variant="secondary" className="mt-0.5 bg-white/[0.05] text-slate-200">03</Badge>
                  Clean architecture that can connect to real auth and APIs in Phase 2.
                </div>
              </div>
            </div>
          </div>
        </div>

        <Card className="glass-panel rounded-[36px]">
          <CardHeader className="space-y-4">
            <div className="flex rounded-[18px] border border-white/10 bg-white/[0.03] p-1">
              {[
                { id: "login", label: "Login" },
                { id: "register", label: "Register" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setMode(tab.id as "login" | "register");
                    setError(null);
                  }}
                  className={`flex-1 rounded-2xl px-4 py-2 text-sm transition ${
                    mode === tab.id ? "bg-white text-slate-950" : "text-slate-400"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <div>
              <CardTitle className="text-2xl text-white">{mode === "login" ? "Welcome back" : "Create your account"}</CardTitle>
              <p className="mt-2 text-sm text-slate-400">
                Use the demo form to enter the product experience. The UX is production-shaped even though authentication is mocked.
              </p>
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-2">
              <Button variant="outline" className="rounded-2xl justify-start">
                <Github className="h-4 w-4" />
                GitHub
              </Button>
              <Button variant="outline" className="rounded-2xl justify-start">
                <Mail className="h-4 w-4" />
                Google
              </Button>
            </div>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-white/10" />
              </div>
              <div className="relative flex justify-center text-xs uppercase tracking-[0.18em] text-slate-500">
                <span className="bg-card px-3">Or continue with email</span>
              </div>
            </div>

            <form
              className="space-y-4"
              onSubmit={(event) => {
                event.preventDefault();
                if (!email.includes("@") || password.length < 8) {
                  setError("Use a valid email and a password with at least 8 characters.");
                  return;
                }
                window.location.href = "/dashboard";
              }}
            >
              <div className="space-y-2">
                <Label htmlFor="email">Email address</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="team@assembleai.app"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Minimum 8 characters"
                />
              </div>
              {error ? (
                <div className="rounded-2xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                  {error}
                </div>
              ) : null}
              <Button type="submit" className="w-full rounded-2xl">
                <LockKeyhole className="h-4 w-4" />
                {submitLabel}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>

            <div className="rounded-[24px] border border-white/10 bg-slate-950/45 p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Phase 1 auth state</p>
              <p className="mt-3 text-sm leading-6 text-slate-300">
                Mocked sign-in only for now. This page is structured to connect to real providers,
                invites, and workspace roles in Phase 2.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
