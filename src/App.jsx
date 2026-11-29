import React, { useState } from 'react';
import {
  ArrowUpRight,
  Briefcase,
  GraduationCap,
  Layers,
  MapPin,
  Pause,
  Play,
  Sparkles,
} from 'lucide-react';
import portfolioData from './data/portfolioData.json';
import KineticPrism from './components/3d/KineticPrism';
import CaseStudyDrawer from './components/ui/CaseStudyDrawer';
import ExecutiveBrief from './components/ui/ExecutiveBrief';

export default function App() {
  const [viewMode, setViewMode] = useState('bento'); // 'bento' | 'brief'
  const [isMotionEnabled, setIsMotionEnabled] = useState(true);
  const [hoveredPillar, setHoveredPillar] = useState(null);
  const [lockedPillar, setLockedPillar] = useState(null);
  const [selectedStudy, setSelectedStudy] = useState(null);

  const { profile, caseStudies, capabilities } = portfolioData;
  const activePillar = hoveredPillar ?? lockedPillar;

  const selectedIndex = selectedStudy
    ? caseStudies.findIndex((item) => item.id === selectedStudy.id)
    : -1;

  const handleNavigateStudy = (direction) => {
    if (selectedIndex === -1) return;
    const nextIndex = selectedIndex + direction;
    if (nextIndex >= 0 && nextIndex < caseStudies.length) {
      setSelectedStudy(caseStudies[nextIndex]);
    }
  };

  return (
    <div className="min-h-screen bg-obsidian text-[#F4F4F5] font-sans">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-40 border-b border-zinc-border bg-obsidian/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Monogram & Identity */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-zinc-card border border-zinc-border flex items-center justify-center font-mono text-xs font-semibold text-bronze shrink-0">
              {profile.monogram}
            </div>
            <div className="min-w-0">
              <div className="font-display text-sm sm:text-base font-semibold text-[#F4F4F5] truncate">
                {profile.name}
              </div>
              <div className="font-mono text-[11px] text-[#A1A1AA] truncate">
                {profile.headline}
              </div>
            </div>
          </div>

          {/* Mode Toggle + Motion Toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <div
              className="inline-flex items-center p-1 rounded-lg bg-zinc-card border border-zinc-border"
              role="tablist"
              aria-label="Portfolio view mode"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'bento'}
                onClick={() => setViewMode('bento')}
                className={`px-3 py-1.5 rounded-md font-mono text-xs transition-colors cursor-pointer ${
                  viewMode === 'bento'
                    ? 'bg-obsidian text-bronze border border-bronze/40'
                    : 'text-[#A1A1AA] hover:text-[#F4F4F5] border border-transparent'
                }`}
              >
                Spatial Bento
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'brief'}
                onClick={() => setViewMode('brief')}
                className={`px-3 py-1.5 rounded-md font-mono text-xs transition-colors cursor-pointer ${
                  viewMode === 'brief'
                    ? 'bg-obsidian text-bronze border border-bronze/40'
                    : 'text-[#A1A1AA] hover:text-[#F4F4F5] border border-transparent'
                }`}
              >
                Executive Brief
              </button>
            </div>

            {viewMode === 'bento' && (
              <button
                type="button"
                onClick={() => setIsMotionEnabled((prev) => !prev)}
                aria-pressed={isMotionEnabled}
                title={isMotionEnabled ? 'Pause 3D motion' : 'Resume 3D motion'}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-zinc-card border border-zinc-border hover:border-bronze/50 font-mono text-xs text-[#A1A1AA] hover:text-[#F4F4F5] transition-colors cursor-pointer"
              >
                {isMotionEnabled ? (
                  <Pause size={13} className="text-bronze" />
                ) : (
                  <Play size={13} className="text-[#A1A1AA]" />
                )}
                <span className="hidden sm:inline">
                  {isMotionEnabled ? 'Motion' : 'Paused'}
                </span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      {viewMode === 'brief' ? (
        <main className="pb-16">
          <ExecutiveBrief
            data={portfolioData}
            onSelectCaseStudy={(study) => setSelectedStudy(study)}
          />
        </main>
      ) : (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-4">
          {/* Row 1: Hero Narrative (7 cols) + 3D Kinetic Prism (5 cols) */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-7 bento-card rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex items-center flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-obsidian border border-zinc-border font-mono text-[11px] text-bronze">
                    <Sparkles size={12} />
                    <span>Product, Data &amp; AI Showcase</span>
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-obsidian border border-zinc-border font-mono text-[11px] text-[#A1A1AA]">
                    <MapPin size={11} className="text-bronze" />
                    <span>{profile.location}</span>
                  </span>
                </div>

                <div className="space-y-2">
                  <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-[#F4F4F5] leading-[1.12]">
                    {profile.name}
                  </h1>
                  <p className="text-base sm:text-lg font-medium text-bronze">
                    {profile.headline}
                  </p>
                </div>

                <p className="text-sm sm:text-base leading-relaxed text-[#A1A1AA] max-w-2xl">
                  {profile.summary}
                </p>
              </div>

              {/* Grounded Credentials Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-zinc-border">
                <div className="p-3 rounded-xl bg-obsidian/70 border border-zinc-border">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                    Foundation
                  </span>
                  <p className="text-xs font-medium text-[#F4F4F5] mt-1">
                    MCA • SOA (ITER)
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-obsidian/70 border border-zinc-border">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                    Recent Role
                  </span>
                  <p className="text-xs font-medium text-[#F4F4F5] mt-1">
                    Network &amp; Digital Marketer
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-obsidian/70 border border-zinc-border">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                    Focus
                  </span>
                  <p className="text-xs font-medium text-[#F4F4F5] mt-1">
                    Applied ML/DL &amp; Product UX
                  </p>
                </div>
              </div>
            </div>

            {/* 3D Kinetic Prism Card */}
            <div className="lg:col-span-5 bento-card rounded-2xl min-h-[360px] overflow-hidden">
              <KineticPrism
                isMotionEnabled={isMotionEnabled}
                activePillar={activePillar}
                onSelectPillar={(pillar) => setLockedPillar(pillar)}
              />
            </div>
          </section>

          {/* Row 2: Featured Projects Bento Section */}
          <section className="space-y-3 pt-2">
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <Layers size={15} className="text-bronze" />
                <h2 className="font-mono text-xs uppercase tracking-wider text-[#A1A1AA]">
                  Selected Work &amp; Case Studies
                </h2>
              </div>
              <span className="font-mono text-[11px] text-[#A1A1AA]">
                Select any card for product &amp; technical breakdown
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {caseStudies.map((study, index) => {
                const spanClass =
                  index === 0
                    ? 'lg:col-span-7'
                    : index === 1
                    ? 'lg:col-span-5'
                    : 'lg:col-span-4';

                return (
                  <article
                    key={study.id}
                    onClick={() => setSelectedStudy(study)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedStudy(study);
                      }
                    }}
                    role="button"
                    tabIndex={0}
                    className={`${spanClass} bento-card bento-card-interactive rounded-2xl p-6 flex flex-col justify-between gap-5 cursor-pointer text-left focus:outline-none focus:border-bronze`}
                  >
                    <div className="space-y-3">
                      {/* Card Top Meta */}
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="font-mono text-[11px] uppercase tracking-wider text-bronze">
                          {study.category}
                        </span>

                        {study.repoUrl ? (
                          <a
                            href={study.repoUrl}
                            target="_blank"
                            rel="noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-bronze/15 border border-bronze/40 font-mono text-[11px] text-bronze hover:bg-bronze/25 transition-colors"
                          >
                            <span>View Repo</span>
                            <ArrowUpRight size={12} />
                          </a>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-obsidian border border-zinc-border font-mono text-[11px] text-[#A1A1AA]">
                            {study.status}
                          </span>
                        )}
                      </div>

                      <h3
                        className={`font-display font-semibold text-[#F4F4F5] leading-snug ${
                          index === 0 ? 'text-xl sm:text-2xl' : 'text-lg'
                        }`}
                      >
                        {study.title}
                      </h3>

                      <p className="text-sm leading-relaxed text-[#A1A1AA]">
                        {study.summary}
                      </p>

                      {index === 0 && (
                        <div className="p-3.5 rounded-xl bg-obsidian/70 border border-zinc-border">
                          <span className="font-mono text-[10px] uppercase tracking-wider text-bronze">
                            Product Insight
                          </span>
                          <p className="text-xs leading-relaxed text-[#F4F4F5]/90 mt-1">
                            {study.productInsight}
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-3 border-t border-zinc-border">
                      <div className="flex flex-wrap gap-1.5">
                        {study.stack.map((item) => (
                          <span
                            key={item}
                            className="px-2 py-0.5 rounded bg-obsidian border border-zinc-border font-mono text-[11px] text-[#A1A1AA]"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                      <span className="font-mono text-[11px] text-bronze shrink-0">
                        Case Study →
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* Row 3: Capability Matrix (6 cols) + Experience & Education (6 cols) */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-2">
            {/* Capability Matrix Card */}
            <div className="lg:col-span-6 bento-card rounded-2xl p-6 space-y-5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#F4F4F5]">
                    Capability Matrix
                  </h2>
                  <p className="text-xs text-[#A1A1AA] mt-0.5">
                    Hover or select a pillar to highlight its node inside the Kinetic Prism.
                  </p>
                </div>
                {lockedPillar && (
                  <button
                    type="button"
                    onClick={() => setLockedPillar(null)}
                    className="font-mono text-[11px] text-bronze hover:underline cursor-pointer shrink-0"
                  >
                    Reset
                  </button>
                )}
              </div>

              <div className="space-y-3">
                {Object.entries(capabilities).map(([pillar, skills]) => {
                  const isHighlighted = activePillar === pillar;
                  return (
                    <div
                      key={pillar}
                      onMouseEnter={() => setHoveredPillar(pillar)}
                      onMouseLeave={() => setHoveredPillar(null)}
                      onClick={() =>
                        setLockedPillar((prev) =>
                          prev === pillar ? null : pillar
                        )
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setLockedPillar((prev) =>
                            prev === pillar ? null : pillar
                          );
                        }
                      }}
                      role="button"
                      tabIndex={0}
                      className={`p-4 rounded-xl border transition-colors cursor-pointer ${
                        isHighlighted
                          ? 'bg-bronze/[0.08] border-bronze/60'
                          : 'bg-obsidian/70 border-zinc-border hover:border-zinc-border/80'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2.5">
                        <h3
                          className={`font-display text-sm font-semibold ${
                            isHighlighted ? 'text-bronze' : 'text-[#F4F4F5]'
                          }`}
                        >
                          {pillar}
                        </h3>
                        <span className="font-mono text-[10px] text-[#A1A1AA]">
                          {skills.length} skills
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {skills.map((skill) => (
                          <span
                            key={skill}
                            className={`px-2.5 py-1 rounded-md border font-mono text-[11px] transition-colors ${
                              isHighlighted
                                ? 'bg-zinc-card border-bronze/40 text-[#F4F4F5]'
                                : 'bg-zinc-card border-zinc-border text-[#A1A1AA]'
                            }`}
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Experience & Education Bento Card */}
            <div className="lg:col-span-6 bento-card rounded-2xl p-6 space-y-5 flex flex-col justify-between">
              <div className="space-y-5">
                <h2 className="font-display text-lg font-semibold text-[#F4F4F5]">
                  Experience &amp; Education
                </h2>

                {/* Experience */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Briefcase size={14} className="text-bronze" />
                    <span className="font-mono text-[11px] uppercase tracking-wider text-[#A1A1AA]">
                      Experience
                    </span>
                  </div>

                  {profile.experience.map((exp) => (
                    <div
                      key={exp.id}
                      className="p-4 rounded-xl bg-obsidian/70 border border-zinc-border space-y-2.5"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                        <h3 className="font-display text-sm font-semibold text-[#F4F4F5]">
                          {exp.role}
                        </h3>
                        <span className="font-mono text-[11px] text-bronze">
                          {exp.period}
                        </span>
                      </div>

                      <ul className="space-y-1.5 text-xs sm:text-sm text-[#A1A1AA] leading-relaxed">
                        {exp.highlights.map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <span className="mt-2 w-1 h-1 rounded-full bg-bronze shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>

                {/* Education */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <GraduationCap size={14} className="text-bronze" />
                    <span className="font-mono text-[11px] uppercase tracking-wider text-[#A1A1AA]">
                      Education
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {profile.education.map((edu) => (
                      <div
                        key={edu.id}
                        className="p-4 rounded-xl bg-obsidian/70 border border-zinc-border space-y-1"
                      >
                        <h3 className="font-display text-sm font-semibold text-[#F4F4F5] leading-snug">
                          {edu.degree}
                        </h3>
                        <p className="text-xs text-[#A1A1AA]">
                          {edu.institution}
                        </p>
                        <p className="font-mono text-[11px] text-bronze pt-1">
                          {edu.location}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>
      )}

      {/* Case Study Slide-Over Drawer */}
      <CaseStudyDrawer
        study={selectedStudy}
        onClose={() => setSelectedStudy(null)}
        onNavigate={handleNavigateStudy}
        hasPrev={selectedIndex > 0}
        hasNext={selectedIndex !== -1 && selectedIndex < caseStudies.length - 1}
      />
    </div>
  );
}
