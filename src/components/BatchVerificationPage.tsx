import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FileText,
  Info,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import { BATCH_RECORDS, SAMPLE_LOT_CODES } from '../data/ironveilData';
import { lookupBatchCode } from '../utils/storeLogic';
import { KineticButton, SafeImage } from './ui/MotionPrimitives';
import { Ironveil3DStage } from './Ironveil3DStage';
import { AppRoute } from './Navbar';

interface BatchVerificationPageProps {
  initialLotCode?: string;
  onNavigate: (next: AppRoute) => void;
  soundClick: () => void;
  soundConfirm: () => void;
}

const SCAN_STAGES = [
  'Checking lot code format...',
  'Querying demo ledger record...',
  'Rendering sample assay sheet...',
];

export function BatchVerificationPage({
  initialLotCode,
  onNavigate,
  soundClick,
  soundConfirm,
}: BatchVerificationPageProps) {
  const [inputValue, setInputValue] = useState(initialLotCode || 'IV-2026-084');
  const [scanning, setScanning] = useState(false);
  const [scanStageIdx, setScanStageIdx] = useState(0);
  const [result, setResult] = useState(() =>
    lookupBatchCode(initialLotCode || 'IV-2026-084')
  );
  const [coaModalOpen, setCoaModalOpen] = useState(false);

  const runVerification = (codeRaw: string) => {
    setInputValue(codeRaw);
    soundClick();
    setScanning(true);
    setScanStageIdx(0);

    window.setTimeout(() => setScanStageIdx(1), 240);
    window.setTimeout(() => setScanStageIdx(2), 480);
    window.setTimeout(() => {
      const next = lookupBatchCode(codeRaw);
      setResult(next);
      setScanning(false);
      if (next.status === 'verified') {
        soundConfirm();
      }
    }, 760);
  };

  useEffect(() => {
    if (initialLotCode) {
      setInputValue(initialLotCode);
      setResult(lookupBatchCode(initialLotCode));
    }
  }, [initialLotCode]);

  const activeRecord = result.status === 'verified' ? result.record : null;

  return (
    <div className="bg-obsidian">
      {/* DEMO DATA BANNER */}
      <div className="bg-ember/15 border-b border-ember/40 px-4 lg:px-8 py-3">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-center gap-2 text-center text-xs font-mono text-bone">
          <Info className="w-4 h-4 text-ember shrink-0" aria-hidden="true" />
          <span>
            <strong className="text-ember uppercase">DEMO DATA:</strong> All batch records, assay figures, and sample certificates shown on this page are fictional placeholders for demonstration only — not real laboratory certifications.
          </span>
        </div>
      </div>

      {/* PORTAL HEADER & LOOKUP WITH LIVE 3D CHAMBER BACKDROP */}
      <section className="relative overflow-hidden py-16 lg:py-24 px-4 lg:px-8 border-b border-hairline">
        <Ironveil3DStage
          mode="chamber"
          accentHex={!scanning && result.status !== 'verified' ? '#FF5449' : '#D4FF3A'}
          intensity={scanning ? 1.5 : 0.85}
          className="absolute inset-0 w-full h-full opacity-25 lg:opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-obsidian via-obsidian/85 to-obsidian/65 pointer-events-none" />

        <div className="relative z-10 max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
          <div className="lg:col-span-7 flex flex-col gap-5">
            <span className="text-xs font-mono uppercase tracking-[0.2em] text-lime">
              Product Verification Portal · Demo Experience
            </span>
            <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl uppercase text-bone leading-[0.94] text-balance">
              Don't trust us. Check the{' '}
              <span className="font-editorial italic lowercase font-normal text-ember">batch.</span>
            </h1>
            <p className="text-base sm:text-lg text-steel max-w-2xl leading-relaxed">
              Enter a sample lot code below to experience the animated verification flow, potency table, heavy-metal screening layout, and error states.
            </p>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-3">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                runVerification(inputValue);
              }}
              className="flex flex-col sm:flex-row gap-3"
              noValidate
            >
              <label htmlFor="portal-lot-input" className="sr-only">
                Enter batch lot code
              </label>
              <input
                id="portal-lot-input"
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Enter lot code (e.g. IV-2026-084)"
                className="flex-1 rounded bg-graphite border border-hairline px-4 py-3.5 text-bone font-mono text-sm uppercase tracking-wider focus:outline-none focus:border-ember"
              />
              <KineticButton type="submit" variant="primary" size="lg" loading={scanning}>
                Verify Lot
              </KineticButton>
            </form>

            {/* Feedback States */}
            {scanning && (
              <div className="flex flex-col gap-1.5" aria-live="polite">
                <div className="w-full h-1.5 rounded-full bg-charcoal overflow-hidden">
                  <div
                    className="h-full bg-lime transition-all duration-300"
                    style={{ width: `${((scanStageIdx + 1) / SCAN_STAGES.length) * 100}%` }}
                  />
                </div>
                <span className="text-xs font-mono text-lime">{SCAN_STAGES[scanStageIdx]}</span>
              </div>
            )}

            {!scanning && result.status !== 'verified' && (
              <div
                role="alert"
                className="rounded border border-danger/50 bg-danger/10 p-3 flex items-start gap-2.5 text-xs text-danger"
              >
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{result.message}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-steel">
              <span>Demo sample lots:</span>
              {SAMPLE_LOT_CODES.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => runVerification(code)}
                  className="font-mono text-ember hover:underline cursor-pointer"
                >
                  {code}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ACTIVE RECORD INSPECTOR */}
      <section className="bg-charcoal py-16 lg:py-24 px-4 lg:px-8 border-b border-hairline">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Product Metadata Card */}
          <div className="lg:col-span-4 rounded-xl bg-graphite border border-hairline p-6 flex flex-col gap-5">
            {activeRecord ? (
              <>
                <div className="relative rounded-lg overflow-hidden bg-charcoal h-64">
                  <SafeImage
                    src={activeRecord.img}
                    alt={`${activeRecord.productName} sample batch`}
                    fallbackTitle={activeRecord.productName}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded bg-obsidian/90 border border-lime/50 font-mono text-[10px] uppercase tracking-wider text-lime">
                    Demo Sample · Pass
                  </span>
                </div>

                <div>
                  <span className="text-xs font-mono uppercase tracking-wider text-ember">
                    {activeRecord.category} · Lot #{activeRecord.lotCode}
                  </span>
                  <h2 className="mt-1 font-display text-3xl uppercase text-bone">
                    {activeRecord.productName}
                  </h2>
                  <p className="text-sm text-steel">{activeRecord.flavorSummary}</p>
                </div>

                <dl className="grid grid-cols-2 gap-4 pt-4 border-t border-hairline text-xs font-mono">
                  <div>
                    <dt className="text-steel uppercase">Mfg Date (Demo)</dt>
                    <dd className="text-bone tabular-nums mt-1">{activeRecord.mfgDate}</dd>
                  </div>
                  <div>
                    <dt className="text-steel uppercase">Exp Date (Demo)</dt>
                    <dd className="text-bone tabular-nums mt-1">{activeRecord.expDate}</dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-steel uppercase">Testing Source</dt>
                    <dd className="text-bone mt-1">{activeRecord.labName}</dd>
                  </div>
                </dl>

                <div className="flex flex-col gap-2">
                  <KineticButton
                    variant="outline"
                    className="w-full"
                    onClick={() => setCoaModalOpen(true)}
                    icon={<FileText className="w-4 h-4" aria-hidden="true" />}
                  >
                    Inspect Sample Document
                  </KineticButton>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate({ view: 'product', productId: activeRecord.productId })
                    }
                    className="text-xs font-semibold uppercase tracking-wider text-steel hover:text-bone underline py-2 cursor-pointer"
                  >
                    View Product Showroom
                  </button>
                </div>
              </>
            ) : (
              <div className="py-12 text-center flex flex-col items-center gap-3">
                <ShieldAlert className="w-10 h-10 text-danger" aria-hidden="true" />
                <p className="text-lg font-semibold text-bone">No Verified Demo Record</p>
                <p className="text-sm text-steel">
                  Select a sample lot code such as IV-2026-084 to preview a full demonstration report.
                </p>
              </div>
            )}
          </div>

          {/* Right: Analytical Assay Table */}
          <div className="lg:col-span-8 relative rounded-xl bg-graphite border border-hairline p-6 sm:p-8 overflow-hidden flex flex-col gap-6">
            {scanning && (
              <div
                aria-hidden="true"
                className="scan-beam absolute inset-x-0 top-0 h-1 bg-lime shadow-[0_0_24px_#D4FF3A] pointer-events-none z-20"
              />
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-hairline pb-5">
              <div>
                <span className="text-xs font-mono uppercase tracking-widest text-lime">
                  DEMO DATA · Sample Assay Summary
                </span>
                <h3 className="mt-1 text-2xl font-semibold text-bone tabular-nums">
                  {activeRecord
                    ? `Sample Report #DEMO-${activeRecord.lotCode}`
                    : 'Waiting for Valid Lot Code'}
                </h3>
              </div>

              {activeRecord && (
                <div className="flex flex-wrap gap-3 text-xs font-mono">
                  <span className="inline-flex items-center gap-1.5 text-lime">
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    Potency: Pass
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-lime">
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    Metals: Pass
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-lime">
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    Microbes: Pass
                  </span>
                </div>
              )}
            </div>

            {activeRecord ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[560px]">
                  <thead>
                    <tr className="border-b border-hairline text-xs font-mono uppercase tracking-wider text-steel">
                      <th className="py-3 pr-4">Test Parameter</th>
                      <th className="py-3 pr-4">Method</th>
                      <th className="py-3 pr-4">Specification</th>
                      <th className="py-3 pr-4">Sample Value</th>
                      <th className="py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm divide-y divide-hairline">
                    {activeRecord.assays.map((row) => (
                      <tr key={row.parameter} className="hover:bg-graphite-high transition-colors">
                        <td className="py-3.5 pr-4 text-bone">{row.parameter}</td>
                        <td className="py-3.5 pr-4 font-mono text-xs text-steel">{row.method}</td>
                        <td className="py-3.5 pr-4 font-mono text-steel tabular-nums">{row.specification}</td>
                        <td className="py-3.5 pr-4 font-mono text-bone font-semibold tabular-nums">{row.result}</td>
                        <td className="py-3.5">
                          <span className="inline-flex items-center gap-1 font-mono text-xs text-lime">
                            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                            {row.status} (DEMO)
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="py-12 text-center text-sm text-steel">
                {result.status !== 'verified' ? result.message : null}
              </div>
            )}

            <p className="text-xs text-steel-dim leading-relaxed border-t border-hairline pt-4">
              Disclaimer: All test numbers, dates, methods, and statuses above are strictly fictional DEMO DATA created to demonstrate this interactive verification experience.
            </p>
          </div>
        </div>
      </section>

      {/* PUBLIC DEMO LEDGER */}
      <section className="bg-obsidian py-16 lg:py-24 px-4 lg:px-8 border-b border-hairline">
        <div className="max-w-[1440px] mx-auto flex flex-col gap-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-mono uppercase tracking-[0.2em] text-ember">
                Public Sample Ledger (DEMO DATA)
              </span>
              <h2 className="mt-2 font-display text-4xl sm:text-5xl uppercase text-bone">
                Sample production lots.
              </h2>
            </div>
            <span className="text-xs uppercase tracking-widest text-steel">Select any lot to inspect</span>
          </div>

          <div className="overflow-x-auto rounded-lg border border-hairline bg-graphite">
            <table className="w-full text-left border-collapse min-w-[640px]">
              <thead>
                <tr className="border-b border-hairline text-xs font-mono uppercase tracking-wider text-steel">
                  <th className="p-4">Lot Code</th>
                  <th className="p-4">Product</th>
                  <th className="p-4">Demo Potency</th>
                  <th className="p-4">Heavy Metals</th>
                  <th className="p-4">Microbial</th>
                  <th className="p-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="text-sm divide-y divide-hairline">
                {Object.values(BATCH_RECORDS).map((rec) => (
                  <tr key={rec.lotCode} className="hover:bg-graphite-high transition-colors">
                    <td className="p-4 font-mono text-bone tabular-nums">{rec.lotCode}</td>
                    <td className="p-4 text-bone">
                      {rec.productName} <span className="text-steel">({rec.flavorSummary.split('•')[0].trim()})</span>
                    </td>
                    <td className="p-4 font-mono text-lime tabular-nums">{rec.potencyBadge}</td>
                    <td className="p-4 text-steel">{rec.heavyMetalsSummary}</td>
                    <td className="p-4 text-steel">{rec.microbialSummary}</td>
                    <td className="p-4 text-right">
                      <button
                        type="button"
                        onClick={() => runVerification(rec.lotCode)}
                        className="text-xs font-mono uppercase tracking-wider text-ember hover:underline cursor-pointer"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* METHODOLOGY */}
      <section className="bg-charcoal py-16 lg:py-24 px-4 lg:px-8 border-b border-hairline">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              stage: 'Stage 01 · Identity & Potency',
              title: 'HPLC & Kjeldahl Assay',
              body: 'Designed to confirm active ingredient concentrations align with the milligram claims printed on the label.',
            },
            {
              stage: 'Stage 02 · Heavy Metals',
              title: 'ICP-MS Screening',
              body: 'Measures trace lead, arsenic, cadmium, and mercury down to parts per billion against standard reference limits.',
            },
            {
              stage: 'Stage 03 · Microbiology',
              title: 'Pathogen Clearance',
              body: 'Finished-lot screening layout for total plate count, yeast, mold, E. coli, and Salmonella prior to distribution.',
            },
          ].map((item) => (
            <div key={item.stage} className="rounded-lg bg-graphite border border-hairline p-7 flex flex-col gap-2">
              <span className="text-xs font-mono uppercase tracking-wider text-ember">{item.stage}</span>
              <h3 className="text-xl font-semibold text-bone">{item.title}</h3>
              <p className="text-sm text-steel leading-relaxed">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SAMPLE DOCUMENT MODAL */}
      {coaModalOpen && activeRecord && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Sample Verification Document"
          className="fixed inset-0 z-50 bg-obsidian/90 p-4 sm:p-8 flex items-center justify-center"
        >
          <div className="w-full max-w-2xl rounded-xl bg-graphite border border-hairline p-6 sm:p-8 flex flex-col gap-5">
            <div className="flex items-start justify-between gap-4 border-b border-hairline pb-4">
              <div>
                <span className="text-xs font-mono uppercase tracking-widest text-ember">
                  DEMO DATA · Fictional Document Preview
                </span>
                <h3 className="mt-1 font-display text-3xl uppercase text-bone">
                  Lot #{activeRecord.lotCode} — {activeRecord.productName}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close sample document"
                onClick={() => setCoaModalOpen(false)}
                className="w-9 h-9 rounded border border-hairline flex items-center justify-center text-bone hover:border-ember cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <p className="text-sm text-steel leading-relaxed">
              This interactive modal previews where downloadable third-party Certificate of Analysis PDFs appear in a live deployment. No real laboratory report is attached to this demo preview.
            </p>
            <div className="rounded bg-charcoal border border-hairline p-4 font-mono text-xs text-steel flex flex-col gap-1.5">
              <span>Document ID: DEMO-COA-{activeRecord.lotCode}</span>
              <span>Product: {activeRecord.productName} ({activeRecord.flavorSummary})</span>
              <span>Sample Status: Demonstration Record Only</span>
            </div>
            <div className="flex justify-end">
              <KineticButton variant="primary" onClick={() => setCoaModalOpen(false)}>
                Close Preview
              </KineticButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
