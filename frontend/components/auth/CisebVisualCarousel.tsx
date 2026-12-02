import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const slides = [
  {
    title: 'Programação Criativa',
    description:
      'Soluções que capturam, analisam e transformam imagens em dados.',
  },
  {
    title: 'Cultura Digital',
    description:
      'Sistemas inteligentes para um mundo mais conectado.',
  },
  {
    title: 'Cultura Maker',
    description:
      'Ideias reais, do digital ao seu protótipo.',
  },
  {
    title: 'Robótica e Modelagem',
    description:
      'Automação e soluções inteligentes para o seu negócio.',
  },
  {
    title: 'Inteligência Artificial',
    description:
      'Mais tecnologia, mais eficiência, mais resultados.',
  },
  {
    title: 'Prototipagem e Fabricação',
    description:
      'Do conceito ao produto, com agilidade e precisão.',
  },
];

export default function CisebVisualCarousel() {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setCurrentSlide((current) => (current + 1) % slides.length);
    }, 6000);

    return () => window.clearInterval(interval);
  }, []);

  const showPrevious = () => {
    setCurrentSlide((current) => (current - 1 + slides.length) % slides.length);
  };

  const showNext = () => {
    setCurrentSlide((current) => (current + 1) % slides.length);
  };

  return (
    <section
      className="flex flex-1 flex-col items-center justify-center py-8 text-center sm:py-10"
      aria-label="Informações sobre o MIRI"
    >
      <div className="flex w-full items-center justify-center gap-8">
        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-sky-200">
            Tecnologia e inovação
          </p>
          <h3 className="text-sm font-medium text-blue-100">
            {slides[currentSlide].title}
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={showPrevious}
            className="rounded-md border border-white/25 p-2 text-white/80 transition-colors hover:border-white/60 hover:text-white"
            aria-label="Informação anterior"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={showNext}
            className="rounded-md border border-white/25 p-2 text-white/80 transition-colors hover:border-white/60 hover:text-white"
            aria-label="Próxima informação"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-white/90 sm:text-base">
        {slides[currentSlide].description}
      </p>

      <div className="mt-6 flex items-center justify-center gap-2" aria-label="Selecionar informação">
        {slides.map((slide, index) => (
          <button
            key={slide.title}
            type="button"
            onClick={() => setCurrentSlide(index)}
            className={`h-1.5 rounded-full transition-all ${
              currentSlide === index ? 'w-6 bg-sky-300' : 'w-1.5 bg-white/40'
            }`}
            aria-label={`Mostrar: ${slide.title}`}
            aria-current={currentSlide === index ? 'true' : undefined}
          />
        ))}
      </div>
    </section>
  );
}
