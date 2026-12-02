import React, { useEffect, useState } from 'react';
import { AuthUser } from '@/types';
import { CisebLogo } from '@/components/layout/CisebLogo';
import { DinovLogo } from '@/components/layout/DinovLogo';
import { LoginForm } from './LoginForm';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Headphones,
  LogIn,
} from 'lucide-react';
import { DEFAULT_SUPPORT_URL } from '@/components/layout/Header';
import { DEFAULT_UNIT_SLIDES, UnitSlide } from '@/data/unitSlides';
import CisebVisualCarousel from './CisebVisualCarousel';
import { TextureOverlay } from '@/components/ui/texture-overlay';

interface LoginScreenProps {
  onLogin: (user: AuthUser) => void;
  theme?: 'light' | 'dark';
  onToggleTheme?: () => void;
  slides?: UnitSlide[];
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  onLogin,
  theme = 'light',
  slides = DEFAULT_UNIT_SLIDES,
}) => {
  const isDark = theme === 'dark';
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const activeSlide = slides[currentSlideIndex];

  useEffect(() => {
    if (isLoginOpen || slides.length <= 1) return;

    const interval = window.setInterval(() => {
      setCurrentSlideIndex((current) => (current + 1) % slides.length);
    }, 6000);

    return () => window.clearInterval(interval);
  }, [isLoginOpen, slides.length]);

  if (!isLoginOpen) {
    return (
      <main className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#0B1F33] px-3 py-12 text-white sm:px-6">
        {activeSlide && (
          <img
            src={activeSlide.src}
            alt={activeSlide.unitName}
            className="absolute inset-0 h-full w-full object-cover opacity-35"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0B1F33]/80 via-[#0B1F33]/70 to-[#0B1F33]/95" />
        <TextureOverlay texture="grid" variant="onDark" opacity={0.55} />

        <section className="relative z-10 flex w-full max-w-[1200px] flex-col items-center text-center">
          <div className="mb-10 grid w-full max-w-[1200px] grid-cols-[1fr_auto_1fr] items-center gap-2 sm:mb-12 sm:gap-6">
            <div className="flex min-w-0 justify-center">
              <DinovLogo className="h-auto w-[92%] max-w-full" variant="light" />
            </div>
            <div className="w-px self-stretch bg-white/25" aria-hidden="true" />
            <div className="flex min-w-0 justify-center">
              <CisebLogo className="h-auto w-full max-w-full" variant="light" />
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsLoginOpen(true)}
            className="inline-flex items-center gap-3 rounded-lg bg-[#005BAC] px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#004887] focus:outline-none focus:ring-2 focus:ring-sky-300 focus:ring-offset-2 focus:ring-offset-[#0B1F33] sm:px-8"
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            Entrar no Sistema
          </button>
          <a
            href={DEFAULT_SUPPORT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex items-center gap-2 text-sm text-white/65 transition-colors hover:text-white"
          >
            <Headphones className="h-4 w-4" aria-hidden="true" />
            Central de Suporte
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          {slides.length > 1 && (
            <div className="mt-8 flex items-center gap-3" aria-label="Fotos das unidades CISEB">
              <button
                type="button"
                onClick={() => setCurrentSlideIndex((current) => (current - 1 + slides.length) % slides.length)}
                className="rounded-full p-1.5 text-white/65 transition-colors hover:bg-white/10 hover:text-white"
                aria-label="Foto anterior"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <div className="flex items-center gap-2">
                {slides.map((slide, index) => (
                  <button
                    key={slide.id || index}
                    type="button"
                    onClick={() => setCurrentSlideIndex(index)}
                    className={`h-1.5 rounded-full transition-all ${
                      index === currentSlideIndex ? 'w-6 bg-sky-300' : 'w-1.5 bg-white/40'
                    }`}
                    aria-label={`Mostrar foto de ${slide.unitName}`}
                    aria-current={index === currentSlideIndex ? 'true' : undefined}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => setCurrentSlideIndex((current) => (current + 1) % slides.length)}
                className="rounded-full p-1.5 text-white/65 transition-colors hover:bg-white/10 hover:text-white"
                aria-label="Próxima foto"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </section>
      </main>
    );
  }

  return (
  <main
    className={`grid min-h-screen w-full lg:grid-cols-2 ${
      isDark ? 'bg-slate-800 text-white' : 'bg-white text-slate-900'
    }`}
  >
    <section className="relative isolate flex min-h-[100svh] flex-col justify-center overflow-hidden px-6 py-10 sm:px-12 lg:px-[9vw]">
      <TextureOverlay texture="grid" opacity={0.75} className="-z-10" />
      <div className="mx-auto w-full max-w-lg text-center">
        <button
          type="button"
          onClick={() => setIsLoginOpen(false)}
          className={`mb-8 inline-flex w-full items-center justify-center gap-2 text-sm transition-colors ${
            isDark ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Voltar
        </button>
        <p className={`mb-4 text-xs font-semibold uppercase tracking-[0.22em] ${
          isDark ? 'text-sky-300' : 'text-[#005BAC]'
        }`}>
          Acesso institucional
        </p>
        <h1 className={`mb-3 text-3xl font-semibold tracking-tight sm:text-4xl ${
          isDark ? 'text-white' : 'text-slate-900'
        }`}>
          Acesso ao Sistema Interno
        </h1>
        <p className={`mb-10 text-base leading-relaxed sm:text-lg ${
          isDark ? 'text-slate-300' : 'text-slate-500'
        }`}>
          Login exclusivo com sua conta Google institucional.
        </p>

        <LoginForm onLoginSuccess={onLogin} theme={theme} />

        <a
          href={DEFAULT_SUPPORT_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={`mt-6 inline-flex w-full items-center justify-center gap-2 text-sm transition-colors hover:text-[#005BAC] ${
            isDark ? 'text-slate-400' : 'text-slate-500'
          }`}
          aria-label="Abrir Central de Suporte CISEB em nova aba"
        >
          <Headphones className="h-4 w-4" aria-hidden="true" />
          Central de Suporte
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </section>

    <section
      className={`relative isolate overflow-hidden min-h-[560px] px-6 py-8 text-white sm:px-10 sm:py-10 lg:min-h-screen lg:rounded-l-[32px] lg:px-12 lg:py-12 ${
        isDark ? 'bg-[#0B1F33]' : 'bg-[#064D91]'
      }`}
    >
      <TextureOverlay texture="grid" variant="onDark" opacity={0.5} className="-z-10" />
      <div className="mx-auto flex min-h-[500px] max-w-3xl flex-col lg:min-h-[calc(100vh-6rem)]">
        <div className="flex items-center justify-center gap-4 py-2 sm:gap-6">
          <DinovLogo
            className="h-12 w-auto sm:h-16"
            variant="light"
          />
          <div className="h-10 w-px shrink-0 bg-white/25 sm:h-14" aria-hidden="true" />
          <CisebLogo
            className="h-12 w-auto sm:h-16"
            variant="light"
          />
        </div>

        <div className="mt-10 border-b border-white/20 pb-6 text-center sm:mt-12">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-sky-200">
            Educação · Inovação · Sustentabilidade
          </p>
          <h2 className="mx-auto max-w-xl text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
            Ideias que fortalecem a educação pública.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-blue-100 sm:text-base">
            Explore diretrizes, documentos e práticas pedagógicas em um só lugar.
          </p>
        </div>

        <CisebVisualCarousel />
      </div>
    </section>
  </main>
  );
};

export default LoginScreen;
