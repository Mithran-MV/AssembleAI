"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";

export function HeroNetwork() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const context = canvas.getContext("2d");
    if (!context) {
      return;
    }

    const nodes = Array.from({ length: 14 }, (_, index) => ({
      x: 60 + (index % 4) * 130 + Math.random() * 24,
      y: 70 + Math.floor(index / 4) * 86 + Math.random() * 22,
      pulse: Math.random() * Math.PI * 2,
    }));

    const resize = () => {
      const ratio = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * ratio;
      canvas.height = rect.height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    let frame = 0;
    let animationId = 0;

    const draw = () => {
      frame += 0.012;
      const { width, height } = canvas.getBoundingClientRect();
      context.clearRect(0, 0, width, height);

      context.fillStyle = "rgba(5, 10, 22, 0.85)";
      context.fillRect(0, 0, width, height);

      nodes.forEach((node, index) => {
        nodes.slice(index + 1).forEach((peer) => {
          const distance = Math.hypot(peer.x - node.x, peer.y - node.y);
          if (distance < 190) {
            context.strokeStyle = "rgba(100, 206, 255, 0.14)";
            context.lineWidth = 1;
            context.beginPath();
            context.moveTo(node.x, node.y);
            context.lineTo(peer.x, peer.y);
            context.stroke();
          }
        });
      });

      nodes.forEach((node, index) => {
        const pulse = 4 + Math.sin(frame + node.pulse + index * 0.2) * 1.8;
        const gradient = context.createRadialGradient(node.x, node.y, 0, node.x, node.y, 26);
        gradient.addColorStop(0, "rgba(123, 218, 255, 0.95)");
        gradient.addColorStop(0.45, index % 3 === 0 ? "rgba(140, 108, 255, 0.55)" : "rgba(72, 211, 255, 0.4)");
        gradient.addColorStop(1, "rgba(6, 10, 22, 0)");
        context.fillStyle = gradient;
        context.beginPath();
        context.arc(node.x, node.y, 22, 0, Math.PI * 2);
        context.fill();

        context.fillStyle = "#e2f4ff";
        context.beginPath();
        context.arc(node.x, node.y, pulse, 0, Math.PI * 2);
        context.fill();
      });

      animationId = window.requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: "easeOut" }}
      className="shine-border glass-panel-strong relative overflow-hidden rounded-[32px] p-4"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(102,217,255,0.18),transparent_22%),radial-gradient(circle_at_80%_10%,rgba(140,108,255,0.2),transparent_24%)]" />
      <div className="relative mb-4 flex items-center justify-between rounded-[24px] border border-white/10 bg-white/[0.04] px-4 py-3">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Live orchestration</p>
          <p className="mt-1 text-sm font-medium text-white">Premium builder preview</p>
        </div>
        <div className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs text-emerald-200">
          Signal healthy
        </div>
      </div>
      <canvas ref={canvasRef} className="h-[360px] w-full rounded-[28px] border border-white/10 bg-slate-950/80 md:h-[420px]" />
      <div className="relative mt-4 grid gap-3 md:grid-cols-3">
        {[
          { label: "Pipelines", value: "124 active" },
          { label: "Avg. run time", value: "1m 48s" },
          { label: "Grounded outputs", value: "97.6%" },
        ].map((stat) => (
          <div key={stat.label} className="rounded-[22px] border border-white/10 bg-white/[0.04] px-4 py-3">
            <p className="text-xs text-slate-500">{stat.label}</p>
            <p className="mt-2 text-lg font-semibold text-white">{stat.value}</p>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
