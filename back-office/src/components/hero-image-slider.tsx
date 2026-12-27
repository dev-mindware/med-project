"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

const HERO_SLIDES = [
  {
    src: "/hero-barragem-canyon.jpg",
    alt: "Paisagem natural de Angola — Cânion e barragem",
  },
  {
    src: "/hero-rochedo.jpg",
    alt: "Formações rochosas de Angola",
  },
  {
    src: "/hero-pico-estrada.jpg",
    alt: "Estrada e montanhas de Angola",
  },
  {
    src: "/hero-igreja.jpg",
    alt: "Património arquitectónico histórico de Angola",
  },
  {
    src: "/hero-cascata.jpg",
    alt: "Quedas de água de Angola",
  },
  {
    src: "/hero-cubata.jpg",
    alt: "Arquitectura tradicional angolana",
  },
] as const;

interface HeroImageSliderProps {
  title?: string;
  subtitle?: string;
  badge?: string;
  intervalMs?: number;
}

export function HeroImageSlider({
  title = "Sistema de Gestão Linguística Nacional.",
  subtitle = "Curadoria, validação normativa e gestão do Vocabulário Ortográfico Nacional (VONALP), toponímia, antroponímia e corpora documentais.",
  badge = "CN-IILP · Ministério da Educação — Angola",
  intervalMs = 5500,
}: HeroImageSliderProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [intervalMs]);

  return (
    <div className="relative hidden min-h-dvh w-full flex-col justify-between overflow-hidden bg-black lg:flex">
      {/* Slider de Imagens em Crossfade */}
      <div className="absolute inset-0 z-0">
        {HERO_SLIDES.map((slide, index) => (
          <div
            key={slide.src}
            className={cn(
              "absolute inset-0 transition-opacity duration-1000 ease-in-out",
              index === activeIndex ? "opacity-100" : "opacity-0"
            )}
            aria-hidden={index !== activeIndex}
          >
            <Image
              fill
              src={slide.src}
              alt={slide.alt}
              className="object-cover opacity-65"
              sizes="50vw"
              priority={index === 0}
            />
          </div>
        ))}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/15 z-10 pointer-events-none" />
      </div>

      {/* Topo: Logótipo Vectorizado CN-IILP (Versão Branca para fundo escuro) */}
      <div className="relative z-20 w-full p-10 md:p-14">
        <Image
          src="/cn-iilp-logo-white.svg"
          alt="Comissão Nacional para o IILP — Angola"
          width={200}
          height={64}
          className="h-12 w-auto object-contain drop-shadow-sm"
          priority
          unoptimized
        />
      </div>

      {/* Base: Mensagem Institucional + Indicadores do Slider */}
      <div className="relative z-20 w-full p-10 md:p-14 max-w-2xl">
        <h1 className="text-4xl md:text-5xl font-bold text-white tracking-tight leading-tight mb-5">
          {title}
        </h1>
        <p className="text-base md:text-lg text-white/80 font-medium leading-relaxed mb-8 max-w-xl">
          {subtitle}
        </p>

        <div className="flex flex-wrap items-center justify-between gap-4">
          {badge && (
            <div className="flex items-center gap-3">
              <div className="h-px w-8 bg-primary" />
              <span className="text-xs font-semibold text-white/75 tracking-widest uppercase">
                {badge}
              </span>
              <div className="h-px w-8 bg-primary" />
            </div>
          )}

          <div
            className="flex items-center gap-1.5"
            role="tablist"
            aria-label="Imagens de fundo"
          >
            {HERO_SLIDES.map((slide, index) => (
              <button
                key={slide.src}
                type="button"
                role="tab"
                aria-selected={index === activeIndex}
                aria-label={`Mostrar imagem ${index + 1}`}
                onClick={() => setActiveIndex(index)}
                className={cn(
                  "h-1.5 rounded-full transition-all duration-300 cursor-pointer",
                  index === activeIndex
                    ? "w-6 bg-primary"
                    : "w-1.5 bg-white/40 hover:bg-white/70"
                )}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

