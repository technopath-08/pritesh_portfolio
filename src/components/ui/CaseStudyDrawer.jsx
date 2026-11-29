import React, { useEffect } from 'react';
import {
  X,
  ArrowUpRight,
  Layers,
  Target,
  Scale,
  Lightbulb,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

export default function CaseStudyDrawer({
  study,
  onClose,
  onNavigate,
  hasPrev,
  hasNext,
}) {
  useEffect(() => {
    if (!study) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && hasPrev) onNavigate(-1);
      if (e.key === 'ArrowRight' && hasNext) onNavigate(1);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [study, onClose, onNavigate, hasPrev, hasNext]);

  if (!study) return null;

  const sections = [
    {
      label: 'Context & Problem',
      content: study.problem,
      icon: Target,
    },
    {
      label: 'Analytical / Design Approach',
      content: study.approach,
      icon: Layers,
    },
    {
      label: 'Key Trade-offs',
      content: study.tradeoff,
      icon: Scale,
    },
    {
      label: 'Product Insight',
      content: study.productInsight,
      icon: Lightbulb,
      highlight: true,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-drawer-title"
    >
      <aside
        className="relative w-full max-w-xl h-full bg-zinc-card border-l border-zinc-border flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-zinc-border">
          <div className="space-y-2">
            <div className="flex items-center flex-wrap gap-2">
              <span className="font-mono text-[11px] uppercase tracking-wider text-bronze">
                {study.category}
              </span>
              <span className="text-zinc-border">•</span>
              {study.repoUrl ? (
                <a
                  href={study.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-bronze/15 border border-bronze/40 font-mono text-[11px] text-bronze hover:bg-bronze/25 transition-colors"
                >
                  <span>Repository</span>
                  <ArrowUpRight size={12} />
                </a>
              ) : (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-obsidian border border-zinc-border font-mono text-[11px] text-[#A1A1AA]">
                  {study.status}
                </span>
              )}
            </div>

            <h2
              id="case-study-drawer-title"
              className="font-display text-xl sm:text-2xl font-semibold text-[#F4F4F5] leading-snug"
            >
              {study.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close case study drawer"
            className="p-2 rounded-lg bg-obsidian border border-zinc-border text-[#A1A1AA] hover:text-[#F4F4F5] hover:border-bronze/50 transition-colors cursor-pointer shrink-0"
          >
            <X size={16} />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          <p className="text-sm leading-relaxed text-[#A1A1AA]">
            {study.summary}
          </p>

          <div className="space-y-4">
            {sections.map(({ label, content, icon: Icon, highlight }) => (
              <section
                key={label}
                className={`p-4 rounded-xl border ${
                  highlight
                    ? 'bg-bronze/[0.06] border-bronze/35'
                    : 'bg-obsidian/70 border-zinc-border'
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <Icon
                    size={14}
                    className={highlight ? 'text-bronze' : 'text-[#A1A1AA]'}
                  />
                  <h3
                    className={`font-mono text-[11px] uppercase tracking-wider ${
                      highlight ? 'text-bronze' : 'text-[#A1A1AA]'
                    }`}
                  >
                    {label}
                  </h3>
                </div>
                <p className="text-sm leading-relaxed text-[#F4F4F5]/90">
                  {content}
                </p>
              </section>
            ))}
          </div>

          {/* Stack / Focus Tags */}
          <div className="pt-2 border-t border-zinc-border">
            <h3 className="font-mono text-[11px] uppercase tracking-wider text-[#A1A1AA] mb-3">
              Methods &amp; Focus Areas
            </h3>
            <div className="flex flex-wrap gap-2">
              {study.stack.map((item) => (
                <span
                  key={item}
                  className="px-2.5 py-1 rounded-md bg-obsidian border border-zinc-border font-mono text-[11px] text-[#F4F4F5]/85"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Drawer Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-zinc-border bg-obsidian/50">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!hasPrev}
              onClick={() => onNavigate(-1)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-zinc-border bg-zinc-card font-mono text-xs text-[#A1A1AA] hover:text-[#F4F4F5] hover:border-bronze/40 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <ChevronLeft size={14} />
              <span>Prev</span>
            </button>
            <button
              type="button"
              disabled={!hasNext}
              onClick={() => onNavigate(1)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-zinc-border bg-zinc-card font-mono text-xs text-[#A1A1AA] hover:text-[#F4F4F5] hover:border-bronze/40 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight size={14} />
            </button>
          </div>

          <span className="font-mono text-[11px] text-[#A1A1AA]">
            Esc to close
          </span>
        </div>
      </aside>
    </div>
  );
}
