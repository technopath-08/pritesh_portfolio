import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Layers,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';

// --- RespiraVision Confidence Simulator Helpers ---
const MIN_THRESHOLD = 0.35;
const MAX_THRESHOLD = 0.85;

const CONFIDENCE_PRESETS = [
  { id: 'screening', label: 'High Sensitivity / Screening', threshold: 0.4 },
  { id: 'balanced', label: 'Balanced Operations', threshold: 0.6 },
  { id: 'precision', label: 'High Precision / Low Noise', threshold: 0.8 },
];

function computeSensitivity(t) {
  const normalized = (t - MIN_THRESHOLD) / (MAX_THRESHOLD - MIN_THRESHOLD);
  return Math.round(96 - 41 * Math.pow(normalized, 1.35));
}

function computePrecision(t) {
  const normalized = (t - MIN_THRESHOLD) / (MAX_THRESHOLD - MIN_THRESHOLD);
  return Math.round(52 + 44 * Math.pow(normalized, 0.78));
}

function getDecisionTelemetry(threshold) {
  const sensitivity = computeSensitivity(threshold);
  const precision = computePrecision(threshold);

  let missedRisk = 'Low';
  let missedRiskTone = 'text-[#F4F4F5]';
  if (threshold >= 0.7) {
    missedRisk = 'Elevated';
    missedRiskTone = 'text-bronze';
  } else if (threshold >= 0.5) {
    missedRisk = 'Moderate';
  }

  let alertLoad = 'Controlled';
  let alertLoadTone = 'text-[#F4F4F5]';
  if (threshold <= 0.45) {
    alertLoad = 'High';
    alertLoadTone = 'text-bronze';
  } else if (threshold >= 0.7) {
    alertLoad = 'Minimal';
  }

  let uxMode = 'Human-in-the-Loop Triage';
  if (threshold <= 0.45) {
    uxMode = 'Assistive Highlight';
  } else if (threshold >= 0.7) {
    uxMode = 'Auto-Flag High Confidence';
  }

  return {
    sensitivity,
    precision,
    missedRisk,
    missedRiskTone,
    alertLoad,
    alertLoadTone,
    uxMode,
  };
}

const CHART_WIDTH = 360;
const CHART_HEIGHT = 128;
const PAD_X = 14;
const PAD_TOP = 14;
const PAD_BOTTOM = 20;
const PLOT_W = CHART_WIDTH - PAD_X * 2;
const PLOT_H = CHART_HEIGHT - PAD_TOP - PAD_BOTTOM;

const toX = (t) =>
  PAD_X + ((t - MIN_THRESHOLD) / (MAX_THRESHOLD - MIN_THRESHOLD)) * PLOT_W;
const toY = (pct) => PAD_TOP + ((100 - pct) / 100) * PLOT_H;

const { SENSITIVITY_PATH, PRECISION_PATH, SENSITIVITY_AREA } = (() => {
  const steps = 25;
  const sensPoints = [];
  const precPoints = [];

  for (let i = 0; i <= steps; i += 1) {
    const t = MIN_THRESHOLD + (i / steps) * (MAX_THRESHOLD - MIN_THRESHOLD);
    const x = toX(t);
    sensPoints.push(`${x.toFixed(1)},${toY(computeSensitivity(t)).toFixed(1)}`);
    precPoints.push(`${x.toFixed(1)},${toY(computePrecision(t)).toFixed(1)}`);
  }

  const sPath = `M ${sensPoints.join(' L ')}`;
  const pPath = `M ${precPoints.join(' L ')}`;
  const bottomY = (PAD_TOP + PLOT_H).toFixed(1);
  const sArea = `${sPath} L ${toX(MAX_THRESHOLD).toFixed(1)},${bottomY} L ${toX(
    MIN_THRESHOLD
  ).toFixed(1)},${bottomY} Z`;

  return {
    SENSITIVITY_PATH: sPath,
    PRECISION_PATH: pPath,
    SENSITIVITY_AREA: sArea,
  };
})();

function ConfidenceSimulatorStage() {
  const [threshold, setThreshold] = useState(0.6);
  const telemetry = useMemo(() => getDecisionTelemetry(threshold), [threshold]);

  const markerX = toX(threshold);
  const markerYSens = toY(telemetry.sensitivity);
  const markerYPrec = toY(telemetry.precision);
  const sliderPercent =
    ((threshold - MIN_THRESHOLD) / (MAX_THRESHOLD - MIN_THRESHOLD)) * 100;

  return (
    <div className="space-y-3.5 select-none">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] text-[#A1A1AA] flex items-center gap-1.5">
          <SlidersHorizontal size={12} className="text-bronze" />
          <span>Confidence Threshold Model</span>
        </span>
        <span className="px-2 py-0.5 rounded bg-obsidian border border-zinc-border font-mono text-[11px] text-[#F4F4F5]">
          τ = <strong className="text-bronze">{threshold.toFixed(2)}</strong>
        </span>
      </div>

      {/* Scenario Preset Pills */}
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Operating scenario presets">
        {CONFIDENCE_PRESETS.map((preset) => {
          const isActive = Math.abs(threshold - preset.threshold) < 0.001;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => setThreshold(preset.threshold)}
              className={`px-2 py-1 rounded-md border font-mono text-[10px] transition-colors cursor-pointer ${
                isActive
                  ? 'bg-bronze/15 border-bronze text-bronze'
                  : 'bg-obsidian/80 border-zinc-border text-[#A1A1AA] hover:text-[#F4F4F5]'
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      {/* Dual-Curve SVG Chart */}
      <div className="rounded-xl bg-obsidian/85 border border-zinc-border p-3 space-y-1.5">
        <div className="flex items-center justify-between text-[10px] font-mono px-1">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-bronze" />
            <span className="text-[#A1A1AA]">Sensitivity</span>
            <span className="text-bronze font-semibold">{telemetry.sensitivity}%</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#F4F4F5]" />
            <span className="text-[#A1A1AA]">Alert Precision</span>
            <span className="text-[#F4F4F5] font-semibold">{telemetry.precision}%</span>
          </div>
        </div>

        <svg
          viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
          className="w-full h-[116px] overflow-visible"
          role="img"
          aria-label={`Threshold ${threshold.toFixed(2)}: Sensitivity ${telemetry.sensitivity}%, Precision ${telemetry.precision}%`}
        >
          <defs>
            <linearGradient id="stageBronzeArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#BC9C74" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#BC9C74" stopOpacity="0" />
            </linearGradient>
          </defs>

          {[25, 50, 75, 100].map((pct) => (
            <line
              key={pct}
              x1={PAD_X}
              y1={toY(pct)}
              x2={CHART_WIDTH - PAD_X}
              y2={toY(pct)}
              stroke="#27272A"
              strokeWidth="1"
              strokeDasharray="2 3"
            />
          ))}

          <path d={SENSITIVITY_AREA} fill="url(#stageBronzeArea)" />
          <path
            d={PRECISION_PATH}
            fill="none"
            stroke="#F4F4F5"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.85"
          />
          <path
            d={SENSITIVITY_PATH}
            fill="none"
            stroke="#BC9C74"
            strokeWidth="2.25"
            strokeLinecap="round"
          />

          <line
            x1={markerX}
            y1={PAD_TOP - 2}
            x2={markerX}
            y2={PAD_TOP + PLOT_H}
            stroke="#BC9C74"
            strokeWidth="1"
            strokeDasharray="3 3"
            opacity="0.85"
          />

          <circle cx={markerX} cy={markerYPrec} r="4" fill="#0B0D0F" stroke="#F4F4F5" strokeWidth="2" />
          <circle cx={markerX} cy={markerYSens} r="4.5" fill="#BC9C74" stroke="#0B0D0F" strokeWidth="2" />

          {[0.4, 0.6, 0.8].map((tick) => (
            <text
              key={tick}
              x={toX(tick)}
              y={CHART_HEIGHT - 4}
              textAnchor="middle"
              fill="#A1A1AA"
              fontSize="9.5"
              fontFamily="JetBrains Mono, monospace"
            >
              {tick.toFixed(2)}
            </text>
          ))}
        </svg>
      </div>

      {/* Range Slider */}
      <div className="space-y-1">
        <div className="flex items-center justify-between font-mono text-[10px] text-[#A1A1AA]">
          <span>Model Confidence Threshold</span>
          <span>0.35 — 0.85</span>
        </div>
        <input
          type="range"
          min={MIN_THRESHOLD}
          max={MAX_THRESHOLD}
          step={0.05}
          value={threshold}
          onChange={(e) => setThreshold(parseFloat(e.target.value))}
          aria-label="Model Confidence Threshold"
          className="bronze-slider"
          style={{
            background: `linear-gradient(to right, #BC9C74 0%, #BC9C74 ${sliderPercent}%, #27272A ${sliderPercent}%, #27272A 100%)`,
          }}
        />
      </div>

      {/* 3 Sub-Tiles */}
      <div className="grid grid-cols-3 gap-2">
        <div className="p-2.5 rounded-xl bg-obsidian/80 border border-zinc-border">
          <div className="font-mono text-[9px] uppercase tracking-wider text-[#A1A1AA]">
            Missed Risk
          </div>
          <div className={`font-mono text-xs font-semibold mt-1 ${telemetry.missedRiskTone}`}>
            {telemetry.missedRisk}
          </div>
        </div>
        <div className="p-2.5 rounded-xl bg-obsidian/80 border border-zinc-border">
          <div className="font-mono text-[9px] uppercase tracking-wider text-[#A1A1AA]">
            Alert Load
          </div>
          <div className={`font-mono text-xs font-semibold mt-1 ${telemetry.alertLoadTone}`}>
            {telemetry.alertLoad}
          </div>
        </div>
        <div className="p-2.5 rounded-xl bg-obsidian/80 border border-zinc-border">
          <div className="font-mono text-[9px] uppercase tracking-wider text-[#A1A1AA]">
            UX Mode
          </div>
          <div className="font-mono text-[10px] font-semibold text-bronze mt-1 leading-tight">
            {telemetry.uxMode}
          </div>
        </div>
      </div>
    </div>
  );
}

// --- View 2: COVID-19 Class-Balance & Triage Validation Inspector ---
function ValidationInspectorStage({ stageConfig }) {
  const [modeKey, setModeKey] = useState('stratified');
  const mode = stageConfig.modes[modeKey];

  return (
    <div className="space-y-3.5 select-none">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span className="font-mono text-[11px] text-[#A1A1AA] flex items-center gap-1.5">
          <ShieldCheck size={12} className="text-bronze" />
          <span>Class-Balance &amp; Triage Inspector</span>
        </span>
      </div>

      {/* Mode Segmented Toggle */}
      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-obsidian border border-zinc-border">
        {['imbalanced', 'stratified'].map((key) => {
          const item = stageConfig.modes[key];
          const isActive = modeKey === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setModeKey(key)}
              className={`px-2.5 py-1.5 rounded-lg font-mono text-[10px] sm:text-[11px] transition-colors cursor-pointer ${
                isActive
                  ? 'bg-zinc-card border border-bronze/50 text-bronze'
                  : 'border border-transparent text-[#A1A1AA] hover:text-[#F4F4F5]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Layered Spatial Comparison Bars */}
      <div
        className="rounded-xl bg-obsidian/85 border border-zinc-border p-3.5 space-y-3"
        style={{ transform: 'translateZ(18px)' }}
      >
        <div className="space-y-1.5">
          <div className="flex items-center justify-between font-mono text-[10px]">
            <span className="text-[#A1A1AA]">Majority Class Stability</span>
            <span className="text-[#F4F4F5]">{mode.majorityRetention}%</span>
          </div>
          <div className="h-2 rounded-full bg-zinc-card border border-zinc-border overflow-hidden">
            <div
              className="h-full bg-[#F4F4F5]/75 rounded-full transition-all duration-300"
              style={{ width: `${mode.majorityRetention}%` }}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between font-mono text-[10px]">
            <span className="text-[#A1A1AA]">Minority Case Recall Stability</span>
            <span className="text-bronze font-semibold">{mode.minorityRecall}%</span>
          </div>
          <div className="h-2 rounded-full bg-zinc-card border border-zinc-border overflow-hidden">
            <div
              className="h-full bg-bronze rounded-full transition-all duration-300"
              style={{ width: `${mode.minorityRecall}%` }}
            />
          </div>
        </div>

        <p className="text-xs leading-relaxed text-[#A1A1AA] pt-1 border-t border-zinc-border">
          {mode.note}
        </p>
      </div>

      {/* 3 Sub-Tiles */}
      <div className="grid grid-cols-3 gap-2">
        <div className="p-2.5 rounded-xl bg-obsidian/80 border border-zinc-border">
          <div className="font-mono text-[9px] uppercase tracking-wider text-[#A1A1AA]">
            Split Variance
          </div>
          <div className="font-mono text-xs font-semibold text-[#F4F4F5] mt-1">
            {mode.splitVariance}
          </div>
        </div>
        <div className="p-2.5 rounded-xl bg-obsidian/80 border border-zinc-border">
          <div className="font-mono text-[9px] uppercase tracking-wider text-[#A1A1AA]">
            Overfit Risk
          </div>
          <div
            className={`font-mono text-xs font-semibold mt-1 ${
              modeKey === 'imbalanced' ? 'text-bronze' : 'text-[#F4F4F5]'
            }`}
          >
            {mode.overfitRisk}
          </div>
        </div>
        <div className="p-2.5 rounded-xl bg-obsidian/80 border border-zinc-border">
          <div className="font-mono text-[9px] uppercase tracking-wider text-[#A1A1AA]">
            Triage State
          </div>
          <div className="font-mono text-[10px] font-semibold text-bronze mt-1 leading-tight">
            {mode.triageReadiness}
          </div>
        </div>
      </div>
    </div>
  );
}

// --- View 3: Tactile 3D-Tilted Diary Sheet Stack ---
function DiaryStackStage({ stageConfig }) {
  const [activeEntryIdx, setActiveEntryIdx] = useState(0);
  const [drafts, setDrafts] = useState(() =>
    stageConfig.entries.map((e) => e.body)
  );
  const [moods, setMoods] = useState(() =>
    stageConfig.entries.map((e) => e.mood)
  );

  const entry = stageConfig.entries[activeEntryIdx];
  const currentText = drafts[activeEntryIdx] ?? '';
  const currentMood = moods[activeEntryIdx] ?? entry.mood;
  const wordCount = currentText.trim()
    ? currentText.trim().split(/\s+/).length
    : 0;

  return (
    <div className="space-y-3.5">
      {/* Page-Flip Tabs & Mood Selector */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-obsidian border border-zinc-border">
          {stageConfig.entries.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveEntryIdx(idx)}
              className={`px-2.5 py-1 rounded-md font-mono text-[10px] transition-colors cursor-pointer ${
                activeEntryIdx === idx
                  ? 'bg-zinc-card border border-bronze/50 text-bronze'
                  : 'border border-transparent text-[#A1A1AA] hover:text-[#F4F4F5]'
              }`}
            >
              {item.tab}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1">
          {stageConfig.moods.map((mood) => (
            <button
              key={mood}
              type="button"
              onClick={() =>
                setMoods((prev) =>
                  prev.map((m, idx) => (idx === activeEntryIdx ? mood : m))
                )
              }
              className={`px-2 py-0.5 rounded-full border font-mono text-[10px] transition-colors cursor-pointer ${
                currentMood === mood
                  ? 'bg-bronze/15 border-bronze text-bronze'
                  : 'bg-obsidian border-zinc-border text-[#A1A1AA] hover:text-[#F4F4F5]'
              }`}
            >
              {mood}
            </button>
          ))}
        </div>
      </div>

      {/* Layered 3D Diary Sheets */}
      <div className="relative pt-2 pb-3 px-1">
        {/* Back Sheet 2 */}
        <div
          aria-hidden="true"
          className="absolute inset-x-4 top-4 bottom-0 rounded-xl bg-[#0E1115] border border-zinc-border/70"
          style={{ transform: 'translateZ(-18px) rotate(-1.5deg)' }}
        />
        {/* Back Sheet 1 */}
        <div
          aria-hidden="true"
          className="absolute inset-x-2.5 top-3 bottom-1.5 rounded-xl bg-[#161A20] border border-zinc-border"
          style={{ transform: 'translateZ(-8px) rotate(1deg)' }}
        />

        {/* Active Front Diary Sheet */}
        <div
          className="relative rounded-xl bg-[#121519] border border-bronze/40 p-4 space-y-2.5 shadow-xl"
          style={{ transform: 'translateZ(20px)' }}
        >
          <div className="flex items-center justify-between border-b border-zinc-border pb-2">
            <span className="font-mono text-[10px] uppercase tracking-wider text-bronze">
              {entry.date}
            </span>
            <span className="font-mono text-[10px] text-[#A1A1AA]">
              Saved Locally
            </span>
          </div>

          <p className="text-xs font-medium text-[#F4F4F5]/90">
            {entry.prompt}
          </p>

          <textarea
            value={currentText}
            onChange={(e) =>
              setDrafts((prev) =>
                prev.map((val, idx) =>
                  idx === activeEntryIdx ? e.target.value : val
                )
              )
            }
            rows={3}
            aria-label="Journal entry preview editor"
            className="w-full rounded-lg bg-obsidian/70 border border-zinc-border focus:border-bronze/60 p-2.5 text-xs leading-relaxed text-[#F4F4F5]/90 outline-none resize-none"
          />

          <div className="flex items-center justify-between font-mono text-[10px] text-[#A1A1AA] pt-1">
            <span>Mood: <strong className="text-bronze">{currentMood}</strong></span>
            <span>
              {wordCount} words • {currentText.length} chars
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

// --- View 4: Membership Conversion Funnel ---
function ConversionFunnelStage({ stageConfig }) {
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const activeStep = stageConfig.steps[activeStepIdx];

  return (
    <div className="space-y-3.5 select-none">
      <div className="flex items-center justify-between font-mono text-[11px] text-[#A1A1AA]">
        <span>Conversion Funnel Stages</span>
        <span className="text-bronze">Step {activeStep.step} / 03</span>
      </div>

      {/* 3 Spatial Funnel Cards */}
      <div className="grid grid-cols-3 gap-2">
        {stageConfig.steps.map((step, idx) => {
          const isActive = idx === activeStepIdx;
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => setActiveStepIdx(idx)}
              style={{
                transform: isActive ? 'translateZ(20px) translateY(-2px)' : 'translateZ(0px)',
              }}
              className={`p-3 rounded-xl border text-left transition-all duration-200 cursor-pointer ${
                isActive
                  ? 'bg-bronze/[0.1] border-bronze text-[#F4F4F5]'
                  : 'bg-obsidian/80 border-zinc-border text-[#A1A1AA] hover:border-zinc-border/90 hover:text-[#F4F4F5]'
              }`}
            >
              <div className="flex items-center justify-between font-mono text-[10px]">
                <span className={isActive ? 'text-bronze' : 'text-[#A1A1AA]'}>
                  {step.step}
                </span>
                {idx < 2 && (
                  <ArrowRight size={10} className="text-[#A1A1AA]/60" />
                )}
              </div>
              <div className="font-display text-xs font-semibold mt-1.5 leading-snug">
                {step.title}
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Stage Detail Card */}
      <div
        className="rounded-xl bg-obsidian/85 border border-zinc-border p-4 space-y-2"
        style={{ transform: 'translateZ(14px)' }}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[10px] uppercase tracking-wider text-bronze">
            {activeStep.focus}
          </span>
          <span className="px-2 py-0.5 rounded bg-zinc-card border border-zinc-border font-mono text-[10px] text-[#A1A1AA]">
            Mobile-First UX
          </span>
        </div>
        <p className="text-xs sm:text-sm leading-relaxed text-[#F4F4F5]/90">
          {activeStep.highlight}
        </p>
      </div>
    </div>
  );
}

// --- View 5: 3-Layer Information Architecture Stack ---
function ArchitectureStackStage({ stageConfig, isStageHovered }) {
  const [activeLayerIdx, setActiveLayerIdx] = useState(0);
  const activeLayer = stageConfig.layers[activeLayerIdx];

  return (
    <div className="space-y-3.5 select-none">
      <div className="flex items-center justify-between font-mono text-[11px] text-[#A1A1AA]">
        <span className="flex items-center gap-1.5">
          <Layers size={12} className="text-bronze" />
          <span>3-Layer Architecture Stack</span>
        </span>
        <span className="text-bronze">Hover / click layer</span>
      </div>

      {/* Exploded 3-Layer Stack */}
      <div className="space-y-2">
        {stageConfig.layers.map((layer, idx) => {
          const isActive = idx === activeLayerIdx;
          const zShift = isStageHovered ? (2 - idx) * 10 + (isActive ? 8 : 0) : isActive ? 10 : 0;
          return (
            <button
              key={layer.id}
              type="button"
              onMouseEnter={() => setActiveLayerIdx(idx)}
              onClick={() => setActiveLayerIdx(idx)}
              style={{
                transform: `translateZ(${zShift}px) translateX(${isActive ? 4 : 0}px)`,
              }}
              className={`w-full px-3.5 py-2.5 rounded-xl border flex items-center justify-between gap-3 text-left transition-all duration-200 cursor-pointer ${
                isActive
                  ? 'bg-bronze/[0.1] border-bronze text-[#F4F4F5]'
                  : 'bg-obsidian/80 border-zinc-border text-[#A1A1AA] hover:text-[#F4F4F5]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span
                  className={`font-mono text-[10px] ${
                    isActive ? 'text-bronze' : 'text-[#A1A1AA]'
                  }`}
                >
                  {layer.layer}
                </span>
                <span className="font-display text-xs sm:text-sm font-semibold">
                  {layer.title}
                </span>
              </div>
              <span className="font-mono text-[10px] text-[#A1A1AA]">
                {layer.role}
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected Layer Detail */}
      <div className="rounded-xl bg-obsidian/85 border border-zinc-border p-3.5">
        <div className="font-mono text-[10px] uppercase tracking-wider text-bronze mb-1">
          {activeLayer.title} • {activeLayer.role}
        </div>
        <p className="text-xs leading-relaxed text-[#A1A1AA]">
          {activeLayer.detail}
        </p>
      </div>
    </div>
  );
}

// --- Main Exported Card ---
export default function ProjectStageCard({
  caseStudies,
  selectedProjectId,
  onSelectProjectId,
  onOpenCaseStudy,
}) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, hovered: false });
  const dropdownRef = useRef(null);

  const selectedStudy =
    caseStudies.find((item) => item.id === selectedProjectId) ?? caseStudies[0];

  useEffect(() => {
    if (!isDropdownOpen) return undefined;

    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsDropdownOpen(false);
      }
    };

    const handleEscape = (e) => {
      if (e.key === 'Escape') setIsDropdownOpen(false);
    };

    window.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      window.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isDropdownOpen]);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = (e.clientX - rect.left) / rect.width - 0.5;
    const yPct = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rotateX: -yPct * 5,
      rotateY: xPct * 6,
      hovered: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0, hovered: false });
  };

  const stageType = selectedStudy.stage?.type;

  return (
    <div className="h-full flex flex-col justify-between p-5 sm:p-6 gap-4">
      {/* Card Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <Sparkles size={12} className="text-bronze shrink-0" />
            <span className="font-mono text-[10px] uppercase tracking-wider text-bronze">
              Interactive Project Stage
            </span>
          </div>
          <p className="font-mono text-[11px] text-[#A1A1AA] mt-1 truncate">
            {selectedStudy.category}
          </p>
        </div>

        {/* Custom Dark Dropdown Selector */}
        <div className="relative shrink-0" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setIsDropdownOpen((prev) => !prev)}
            aria-haspopup="listbox"
            aria-expanded={isDropdownOpen}
            aria-label="Select project to preview in stage"
            className="w-full sm:w-56 px-3 py-2 rounded-xl bg-obsidian border border-zinc-border hover:border-bronze/60 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
          >
            <span className="font-mono text-[11px] text-[#F4F4F5] truncate">
              {selectedStudy.title}
            </span>
            <ChevronDown
              size={14}
              className={`text-bronze shrink-0 transition-transform duration-150 ${
                isDropdownOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {isDropdownOpen && (
            <ul
              role="listbox"
              aria-label="Projects"
              className="absolute right-0 mt-1.5 w-full sm:w-72 z-30 rounded-xl bg-obsidian border border-zinc-border shadow-2xl p-1.5 space-y-0.5"
            >
              {caseStudies.map((study) => {
                const isSelected = study.id === selectedStudy.id;
                return (
                  <li key={study.id} role="option" aria-selected={isSelected}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectProjectId(study.id);
                        setIsDropdownOpen(false);
                      }}
                      className={`w-full px-2.5 py-2 rounded-lg flex items-center justify-between gap-2 text-left transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-bronze/15 text-bronze'
                          : 'text-[#A1A1AA] hover:bg-zinc-card hover:text-[#F4F4F5]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="font-display text-xs font-medium truncate">
                          {study.title}
                        </div>
                        <div className="font-mono text-[10px] opacity-75 truncate">
                          {study.category}
                        </div>
                      </div>
                      {isSelected && (
                        <Check size={13} className="text-bronze shrink-0" />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {/* Hardware-Accelerated CSS 3D Perspective Stage */}
      <div
        className="flex-1 flex flex-col justify-center"
        style={{ perspective: '1000px' }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        <div
          key={selectedStudy.id}
          className="stage-enter transition-transform duration-200 ease-out"
          style={{
            transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
            transformStyle: 'preserve-3d',
          }}
        >
          {stageType === 'confidence-simulator' && <ConfidenceSimulatorStage />}
          {stageType === 'validation-inspector' && (
            <ValidationInspectorStage stageConfig={selectedStudy.stage} />
          )}
          {stageType === 'diary-stack' && (
            <DiaryStackStage stageConfig={selectedStudy.stage} />
          )}
          {stageType === 'conversion-funnel' && (
            <ConversionFunnelStage stageConfig={selectedStudy.stage} />
          )}
          {stageType === 'ia-stack' && (
            <ArchitectureStackStage
              stageConfig={selectedStudy.stage}
              isStageHovered={tilt.hovered}
            />
          )}
        </div>
      </div>

      {/* Card Footer */}
      <div className="flex items-center justify-between gap-3 pt-3 border-t border-zinc-border">
        <span className="font-mono text-[10px] text-[#A1A1AA]/85">
          Select project above to inspect interactive model / UX
        </span>
        <button
          type="button"
          onClick={() => onOpenCaseStudy(selectedStudy)}
          className="font-mono text-[11px] font-medium text-bronze hover:underline shrink-0 cursor-pointer"
        >
          Open Full Case Study →
        </button>
      </div>
    </div>
  );
}
