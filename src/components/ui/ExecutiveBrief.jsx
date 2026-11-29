import React from 'react';
import {
  Briefcase,
  GraduationCap,
  MapPin,
  Printer,
  ArrowUpRight,
  ChevronRight,
} from 'lucide-react';

export default function ExecutiveBrief({ data, onSelectCaseStudy }) {
  const { profile, caseStudies, capabilities } = data;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Top Action Bar */}
      <div className="flex items-center justify-between gap-4 pb-4 border-b border-zinc-border print:hidden">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-wider text-bronze">
            Executive Brief
          </span>
          <p className="text-xs text-[#A1A1AA] mt-0.5">
            Single-column scannable overview of background, projects, and capabilities.
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-zinc-card border border-zinc-border hover:border-bronze/50 text-xs font-mono text-[#F4F4F5] transition-colors cursor-pointer"
        >
          <Printer size={14} className="text-bronze" />
          <span>Print / Save PDF</span>
        </button>
      </div>

      {/* Main Brief Sheet */}
      <article className="bento-card rounded-2xl p-6 sm:p-10 space-y-8 print:border-0 print:bg-white print:text-black print:p-0">
        {/* Header */}
        <header className="space-y-3 pb-6 border-b border-zinc-border">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F4F4F5] print:text-black">
              {profile.name}
            </h1>
            <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#A1A1AA]">
              <MapPin size={13} className="text-bronze" />
              {profile.location}
            </span>
          </div>
          <p className="text-base font-medium text-bronze">
            {profile.headline}
          </p>
          <p className="text-sm leading-relaxed text-[#A1A1AA] max-w-3xl">
            {profile.summary}
          </p>
        </header>

        {/* Experience */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Briefcase size={15} className="text-bronze" />
            <h2 className="font-mono text-xs uppercase tracking-wider text-[#A1A1AA]">
              Experience
            </h2>
          </div>

          <div className="space-y-4">
            {profile.experience.map((exp) => (
              <div
                key={exp.id}
                className="p-4 rounded-xl bg-obsidian/70 border border-zinc-border space-y-2"
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                  <h3 className="font-display text-base font-semibold text-[#F4F4F5]">
                    {exp.role}
                  </h3>
                  <span className="font-mono text-xs text-bronze">
                    {exp.period}
                  </span>
                </div>
                <ul className="space-y-1.5 text-sm text-[#A1A1AA]">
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
        </section>

        {/* Education */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <GraduationCap size={15} className="text-bronze" />
            <h2 className="font-mono text-xs uppercase tracking-wider text-[#A1A1AA]">
              Education
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {profile.education.map((edu) => (
              <div
                key={edu.id}
                className="p-4 rounded-xl bg-obsidian/70 border border-zinc-border space-y-1"
              >
                <h3 className="font-display text-sm font-semibold text-[#F4F4F5]">
                  {edu.degree}
                </h3>
                <p className="text-xs text-[#A1A1AA]">{edu.institution}</p>
                <p className="font-mono text-[11px] text-[#A1A1AA]/80 pt-1">
                  {edu.location}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Capabilities */}
        <section className="space-y-4">
          <h2 className="font-mono text-xs uppercase tracking-wider text-[#A1A1AA]">
            Capabilities
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {Object.entries(capabilities).map(([pillar, skills]) => (
              <div
                key={pillar}
                className="p-4 rounded-xl bg-obsidian/70 border border-zinc-border space-y-2.5"
              >
                <h3 className="font-display text-sm font-semibold text-bronze">
                  {pillar}
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {skills.map((skill) => (
                    <span
                      key={skill}
                      className="px-2 py-0.5 rounded bg-zinc-card border border-zinc-border font-mono text-[11px] text-[#F4F4F5]/85"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Case Studies */}
        <section className="space-y-4">
          <h2 className="font-mono text-xs uppercase tracking-wider text-[#A1A1AA]">
            Selected Case Studies &amp; Projects
          </h2>

          <div className="space-y-3">
            {caseStudies.map((study) => (
              <div
                key={study.id}
                className="p-4 rounded-xl bg-obsidian/70 border border-zinc-border space-y-2.5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div>
                    <span className="font-mono text-[11px] uppercase tracking-wider text-bronze">
                      {study.category}
                    </span>
                    <h3 className="font-display text-base font-semibold text-[#F4F4F5]">
                      {study.title}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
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
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-zinc-card border border-zinc-border font-mono text-[11px] text-[#A1A1AA]">
                        {study.status}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => onSelectCaseStudy(study)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-zinc-border hover:border-bronze/50 font-mono text-[11px] text-[#F4F4F5] transition-colors cursor-pointer print:hidden"
                    >
                      <span>Brief</span>
                      <ChevronRight size={12} />
                    </button>
                  </div>
                </div>

                <p className="text-sm text-[#A1A1AA] leading-relaxed">
                  {study.summary}
                </p>

                <p className="text-xs text-[#F4F4F5]/85 leading-relaxed">
                  <span className="font-mono text-[11px] text-bronze uppercase mr-1.5">
                    Product Insight:
                  </span>
                  {study.productInsight}
                </p>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {study.stack.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded bg-zinc-card border border-zinc-border font-mono text-[10px] text-[#A1A1AA]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </article>
    </div>
  );
}
