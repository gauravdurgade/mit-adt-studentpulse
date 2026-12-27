import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Target } from 'lucide-react';
import {
  InstitutionalTrendChart,
  SchoolComparisonBarChart,
} from '../../components/charts/AdminCharts';
import TnpContextBar from '../../components/tnp/TnpContextBar';
import { useEcosystem } from '../../context/EcosystemContext';
import { getHistoricalSnapshot } from '../../utils/competencyEngine';

const ROMAN_SEM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

function TnpPlacementReadiness() {
  const {
    allStudentProfiles,
    tnpSemesterNumber,
    tnpSummary,
    competencyConfig,
    pathwayCatalog,
  } = useEcosystem();
  const [selectedStudentId, setSelectedStudentId] = useState('kabir-desai');

  const selectedStudentObj = useMemo(
    () => allStudentProfiles.find((s) => s.id === selectedStudentId) || allStudentProfiles[0],
    [allStudentProfiles, selectedStudentId]
  );

  const selectedSnapshot = useMemo(() => {
    const targetId = selectedStudentObj?.id || '';
    return (
      tnpSummary.snapshots.find((s) => s.studentId === targetId) ||
      tnpSummary.snapshots[0]
    );
  }, [selectedStudentObj, tnpSummary.snapshots]);

  const historicalReadinessTrend = useMemo(() => {
    if (!selectedSnapshot || !selectedStudentObj) return [];
    return selectedSnapshot.timelineSemesters
      .map((t) => {
        const semSnap = getHistoricalSnapshot(
          selectedStudentObj,
          t.semesterNumber,
          competencyConfig,
          pathwayCatalog
        );
        if (!semSnap?.isAssessed) return null;
        return {
          semesterCode: t.semesterCode,
          avgOverallScore: t.overallScore ?? 0,
          avgReadinessScore: semSnap?.readiness?.score ?? 0,
        };
      })
      .filter(Boolean);
  }, [selectedSnapshot, selectedStudentObj, competencyConfig, pathwayCatalog]);

  const readyThreshold = competencyConfig.rules?.readinessReadyThreshold ?? 75;

  return (
    <div className="space-y-5">
      <TnpContextBar
        title="Placement Readiness Analysis (Illustrative Indicators)"
        subtitle="Student-wise and School-wise readiness breakdown powered by competencyEngine.js."
      />

      <div className="rounded-xl border border-amber-200 bg-amber-50/85 px-4 py-3 text-xs text-amber-950">
        <strong>Important Clarification:</strong> Placement readiness scores and tier labels are illustrative indicators computed against configurable thresholds (currently Ready ≥ {readyThreshold}%). They are <strong>not</strong> placement probabilities or guaranteed employment outcomes, and no placement or internship history is fabricated for registered freshers.
      </div>

      {/* School-Wise Comparison + Student Readiness Table */}
      <section className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 min-w-0 mit-card p-5 space-y-2">
          <h2 className="text-base font-bold text-mit-ink">
            School-wise Readiness Comparison (Sem {ROMAN_SEM[tnpSemesterNumber]})
          </h2>
          <SchoolComparisonBarChart schoolSummaries={tnpSummary.schoolSummaries} height={240} />
        </div>

        <div className="lg:col-span-6 min-w-0 mit-card p-5 space-y-3">
          <h2 className="text-base font-bold text-mit-ink">
            Student-wise Readiness Estimates (Sem {ROMAN_SEM[tnpSemesterNumber]})
          </h2>
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {tnpSummary.snapshots.map((snap) => {
              const sid = snap.studentId || snap.studentInfo.name.toLowerCase().replace(/\s+/g, '-');
              const isSelected = selectedSnapshot?.studentId === snap.studentId;
              const isOlderSem = snap.semesterNumber < tnpSemesterNumber;
              return (
                <button
                  key={sid}
                  type="button"
                  onClick={() => setSelectedStudentId(sid)}
                  className={`w-full text-left rounded-xl border p-3 flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-50/70 border-emerald-700'
                      : 'bg-white border-mit-border hover:bg-slate-50'
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-sm font-bold text-mit-ink">{snap.studentInfo.name}</span>
                      <span
                        className={`text-[10px] font-semibold border rounded-full px-2 py-0.5 ${
                          snap.isNewRegistration
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : 'bg-slate-100 text-slate-700 border-slate-200'
                        }`}
                      >
                        {snap.isNewRegistration ? 'Registered (DB)' : 'Demo'}
                      </span>
                      {isOlderSem && (
                        <span className="text-[10px] font-semibold bg-amber-50 text-amber-800 border border-amber-200 rounded-full px-2 py-0.5">
                          Latest: {snap.semesterCode}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-mit-muted mt-0.5">{snap.studentInfo.schoolName}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-base font-bold text-emerald-800 mit-tabular">
                      {snap.isAssessed ? `${snap.readiness.score}%` : 'Pending'}
                    </div>
                    <div className="text-[11px] text-mit-slate">{snap.readiness.tierLabel}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Selected Student Breakdown & Historical Readiness Progression */}
      {selectedSnapshot && (
        <section className="grid lg:grid-cols-12 gap-5">
          <div className="lg:col-span-6 min-w-0 mit-card p-5 space-y-3">
            <h2 className="text-base font-bold text-mit-ink flex items-center gap-2">
              <Target className="w-4 h-4 text-emerald-700" />
              Readiness Breakdown — {selectedSnapshot.studentInfo.name} ({selectedSnapshot.semesterCode})
            </h2>

            <div className="space-y-2">
              {selectedSnapshot.gapAnalysis.map((dim) => {
                const scoreVal = typeof dim.score === 'number' ? dim.score : 0;
                return (
                  <div key={dim.dimensionId} className="space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span className="font-semibold text-mit-ink">{dim.name}</span>
                      <span className="mit-tabular text-mit-slate">
                        {typeof dim.score === 'number'
                          ? `${dim.score} / Target ${dim.target}`
                          : `Not Assessed / Target ${dim.target}`}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          !selectedSnapshot.isAssessed
                            ? 'bg-slate-300'
                            : dim.gap >= 5
                              ? 'bg-rose-500'
                              : dim.gap > 0
                                ? 'bg-amber-500'
                                : 'bg-emerald-600'
                        }`}
                        style={{ width: `${scoreVal}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-2 border-t border-mit-border space-y-2 text-xs">
              {!selectedSnapshot.isAssessed ? (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-mit-slate">
                  No competency assessment submitted yet for this fresher.
                </div>
              ) : selectedSnapshot.improvementAreas.length > 0 ? (
                <div className="rounded-xl border border-rose-200 bg-rose-50/45 p-3 space-y-1">
                  <div className="font-bold text-rose-800 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Missing Skills &amp; Pre-Application Training
                  </div>
                  <div className="text-mit-slate">
                    Gaps:{' '}
                    {selectedSnapshot.improvementAreas
                      .map((g) => `${g.name} (-${g.gap} pts)`)
                      .join(', ')}
                  </div>
                  <div className="font-medium text-mit-ink">
                    Recommended:{' '}
                    {selectedSnapshot.recommendedInterventions
                      .slice(0, 2)
                      .map((r) => r.title)
                      .join(' · ') || selectedSnapshot.pathwayUpdate}
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 flex items-center gap-2 text-emerald-900">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    All Year {selectedSnapshot.academicYear} competency benchmarks met at {selectedSnapshot.semesterCode}.
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-6 min-w-0 mit-card p-5 space-y-2">
            <h2 className="text-base font-bold text-mit-ink">
              Historical Readiness Progression ({selectedSnapshot.studentInfo.name})
            </h2>
            <p className="text-xs text-mit-muted">
              Competency &amp; illustrative readiness trend across recorded semesters (Sem I – {selectedSnapshot.semesterCode})
            </p>
            {historicalReadinessTrend.length > 0 ? (
              <InstitutionalTrendChart semesterTrends={historicalReadinessTrend} height={265} />
            ) : (
              <div className="rounded-xl border border-dashed border-mit-border bg-mit-canvas/40 p-6 text-xs text-mit-muted text-center">
                Progression trend will appear after submitting initial competency assessment scores.
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}

export default TnpPlacementReadiness;
