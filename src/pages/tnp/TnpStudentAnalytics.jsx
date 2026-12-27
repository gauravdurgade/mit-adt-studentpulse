import { useMemo, useState } from 'react';
import { ArrowUpRight, BookOpenCheck, Search, UserCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import TnpContextBar from '../../components/tnp/TnpContextBar';
import { useEcosystem } from '../../context/EcosystemContext';

const ROMAN_SEM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

function TnpStudentAnalytics() {
  const navigate = useNavigate();
  const {
    filterSchools,
    tnpSemesterNumber,
    tnpSummary,
    setActiveStudentId,
    setActiveSemesterNumber,
  } = useEcosystem();

  const [searchQuery, setSearchQuery] = useState('');
  const [schoolFilter, setSchoolFilter] = useState('ALL');
  const [sourceFilter, setSourceFilter] = useState('ALL');
  const [selectedStudentId, setSelectedStudentId] = useState('kabir-desai');

  const getStudentId = (snap) =>
    snap.studentId || snap.studentInfo.name.toLowerCase().replace(/\s+/g, '-');

  const filteredSnapshots = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tnpSummary.snapshots.filter((snap) => {
      const matchesSchool =
        schoolFilter === 'ALL' || snap.studentInfo.schoolId === schoolFilter;
      const matchesSource =
        sourceFilter === 'ALL' ||
        (sourceFilter === 'REGISTERED' && snap.isNewRegistration) ||
        (sourceFilter === 'DEMO' && !snap.isNewRegistration);
      const matchesQuery =
        !q ||
        snap.studentInfo.name.toLowerCase().includes(q) ||
        snap.studentInfo.enrollmentNo.toLowerCase().includes(q) ||
        snap.studentInfo.schoolName.toLowerCase().includes(q) ||
        (snap.studentInfo.department || '').toLowerCase().includes(q);
      return matchesSchool && matchesSource && matchesQuery;
    });
  }, [tnpSummary.snapshots, searchQuery, schoolFilter, sourceFilter]);

  const inspected =
    filteredSnapshots.find((s) => getStudentId(s) === selectedStudentId) ||
    filteredSnapshots[0] ||
    null;

  return (
    <div className="space-y-5">
      <TnpContextBar
        title="Student Competency Analytics"
        subtitle="Cross-School visibility into PostgreSQL-registered students and the five illustrative longitudinal demo cohorts using competencyEngine.js."
      />

      {/* Search, Source & School Filters */}
      <section className="mit-card p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-mit-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by student name, registration/enrollment ID, or School..."
            aria-label="Search T&P student analytics"
            className="w-full rounded-xl border border-mit-border bg-white pl-9 pr-3 py-2 text-xs sm:text-sm text-mit-ink"
          />
        </div>

        <div className="md:w-56">
          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            aria-label="Filter T&P students by Source"
            className="w-full rounded-xl border border-mit-border bg-white px-3 py-2 text-xs sm:text-sm font-medium text-mit-ink"
          >
            <option value="ALL">All Sources (DB + Demo)</option>
            <option value="REGISTERED">Registered Students (PostgreSQL)</option>
            <option value="DEMO">Illustrative Demo Cohorts</option>
          </select>
        </div>

        <div className="md:w-72">
          <select
            value={schoolFilter}
            onChange={(e) => setSchoolFilter(e.target.value)}
            aria-label="Filter T&P students by School"
            className="w-full rounded-xl border border-mit-border bg-white px-3 py-2 text-xs sm:text-sm font-medium text-mit-ink"
          >
            <option value="ALL">All Configured Schools</option>
            {filterSchools.map((school) => (
              <option key={school.id} value={school.id}>
                {school.name} ({school.code})
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Cross-School Table */}
      <section className="mit-card p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-mit-ink">
            Student Competency &amp; Readiness Table (Sem {ROMAN_SEM[tnpSemesterNumber]} View)
          </h2>
          <span className="text-xs text-mit-muted">
            {filteredSnapshots.length} of {tnpSummary.totalDetailedStudents} record(s) ·{' '}
            <strong className="text-emerald-800">{tnpSummary.registeredCount} Registered (PostgreSQL)</strong> ·{' '}
            <span>{tnpSummary.demoCount} Demo</span>
          </span>
        </div>

        {filteredSnapshots.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-mit-border text-mit-muted">
                  <th className="py-2.5 pr-4 font-semibold">Student &amp; Source</th>
                  <th className="py-2.5 px-3 font-semibold">School</th>
                  <th className="py-2.5 px-3 font-semibold">Competency / Level</th>
                  <th className="py-2.5 px-3 font-semibold">Readiness (Illustrative)</th>
                  <th className="py-2.5 px-3 font-semibold">Skill Gaps</th>
                  <th className="py-2.5 pl-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-mit-border">
                {filteredSnapshots.map((snap) => {
                  const sid = getStudentId(snap);
                  const isActive = inspected && getStudentId(inspected) === sid;
                  const isOlderSemSnapshot = snap.semesterNumber < tnpSemesterNumber;

                  return (
                    <tr
                      key={sid}
                      className={isActive ? 'bg-emerald-50/40' : ''}
                    >
                      <td className="py-3 pr-4">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-semibold text-mit-ink">{snap.studentInfo.name}</span>
                          <span
                            className={`text-[10px] font-semibold border rounded-full px-2 py-0.5 ${
                              snap.isNewRegistration
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                : 'bg-slate-100 text-slate-700 border-slate-200'
                            }`}
                          >
                            {snap.isNewRegistration ? 'Registered (DB)' : 'Demo Cohort'}
                          </span>
                        </div>
                        <div className="text-[11px] font-mono text-mit-muted mt-0.5">
                          {snap.studentInfo.enrollmentNo}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-mit-slate">{snap.studentInfo.schoolName}</td>
                      <td className="py-3 px-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {snap.isAssessed ? (
                            <span className="font-bold mit-tabular text-mit-ink">
                              {snap.overallScore}
                            </span>
                          ) : (
                            <span className="text-xs font-semibold text-mit-slate">
                              Not Assessed
                            </span>
                          )}
                          <span className={`inline-block text-[10px] font-semibold border rounded-full px-2 py-0.2 ${snap.overallLevel.badgeClass}`}>
                            {snap.overallLevel.shortLabel}
                          </span>
                          {isOlderSemSnapshot && (
                            <span className="inline-block text-[10px] font-semibold bg-amber-50 text-amber-800 border border-amber-200 rounded-full px-2 py-0.2">
                              Latest: {snap.semesterCode}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        {snap.isAssessed ? (
                          <>
                            <span className="font-bold mit-tabular text-emerald-800">
                              {snap.readiness.score}%
                            </span>
                            <span className="block text-[10px] text-mit-muted">
                              {snap.readiness.tierLabel}
                            </span>
                          </>
                        ) : (
                          <span className="text-xs font-semibold text-mit-muted">
                            Pending Assessment
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 mit-tabular font-semibold text-mit-ink">
                        {snap.isAssessed ? `${snap.improvementAreas.length} area(s)` : '—'}
                      </td>
                      <td className="py-3 pl-3 text-right space-x-2 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setSelectedStudentId(sid)}
                          className="rounded-lg border border-mit-border bg-white hover:bg-emerald-50 text-xs font-semibold text-mit-ink px-2.5 py-1 cursor-pointer"
                        >
                          Inspect
                        </button>
                        {snap.isNewRegistration ? (
                          <button
                            type="button"
                            onClick={() => {
                              setActiveStudentId(sid);
                              setActiveSemesterNumber(snap.semesterNumber);
                              navigate('/student/dashboard');
                            }}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold px-2.5 py-1 cursor-pointer"
                          >
                            Student Portal
                            <ArrowUpRight className="w-3 h-3" />
                          </button>
                        ) : (
                          <Link
                            to={`/case-studies/${sid}?sem=${tnpSemesterNumber}`}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold px-2.5 py-1"
                          >
                            Case Study
                            <ArrowUpRight className="w-3 h-3" />
                          </Link>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="rounded-xl border border-mit-border bg-mit-canvas/50 p-4 text-xs text-mit-slate">
            No student records match the current filter.
          </div>
        )}
      </section>

      {/* Detailed Student Competency Inspection */}
      {inspected && (
        <section className="mit-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-mit-border">
            <div className="flex items-center gap-2.5">
              <UserCheck className="w-5 h-5 text-emerald-700" />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-bold text-mit-ink">
                    {inspected.studentInfo.name} — {inspected.yearLabel} ({inspected.semesterCode})
                  </h2>
                  <span
                    className={`text-[10px] font-semibold border rounded-full px-2 py-0.5 ${
                      inspected.isNewRegistration
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    {inspected.isNewRegistration ? 'Registered (PostgreSQL)' : 'Illustrative Demo'}
                  </span>
                </div>
                <p className="text-xs text-mit-muted">
                  {inspected.studentInfo.program} · CGPA{' '}
                  {typeof inspected.cgpa === 'number'
                    ? `${inspected.cgpa}${inspected.isNewRegistration ? '' : ' (Demo)'}`
                    : 'Pending'}{' '}
                  · Track: {inspected.studentInfo.careerTrack}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setActiveStudentId(getStudentId(inspected));
                  setActiveSemesterNumber(inspected.semesterNumber);
                  navigate('/student/dashboard');
                }}
                className="rounded-lg border border-mit-border bg-white hover:bg-mit-violet-50 text-xs font-semibold text-mit-ink px-3 py-1.5 cursor-pointer"
              >
                Open Student Dashboard
              </button>
              {!inspected.isNewRegistration && (
                <Link
                  to={`/case-studies/${getStudentId(inspected)}?sem=${tnpSemesterNumber}`}
                  className="inline-flex items-center gap-1 rounded-lg bg-mit-violet-600 hover:bg-mit-purple-800 text-white text-xs font-semibold px-3 py-1.5"
                >
                  <BookOpenCheck className="w-3.5 h-3.5" />
                  Open Case Study
                </Link>
              )}
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-4 text-xs">
            <div className="rounded-xl border border-mit-border p-3.5 space-y-2">
              <div className="font-bold text-mit-ink">Seven-Dimension Breakdown</div>
              {inspected.gapAnalysis.map((d) => (
                <div key={d.dimensionId} className="flex justify-between">
                  <span className="text-mit-slate">{d.name}</span>
                  <span className="font-semibold mit-tabular text-mit-ink">
                    {typeof d.score === 'number'
                      ? `${d.score} (${d.level.shortLabel})`
                      : 'Not Assessed'}
                  </span>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-mit-border p-3.5 space-y-2">
              <div className="font-bold text-mit-ink">Strengths &amp; Skill Gaps</div>
              {inspected.isAssessed ? (
                <>
                  <div className="text-emerald-800 font-semibold">
                    Strengths:{' '}
                    {inspected.strengths.map((s) => s.shortName).join(', ') || 'Developing baseline'}
                  </div>
                  <div className="text-rose-700 font-semibold">
                    Gaps:{' '}
                    {inspected.improvementAreas
                      .map((g) => `${g.shortName} (-${g.gap})`)
                      .join(', ') || 'All targets met'}
                  </div>
                </>
              ) : (
                <div className="text-mit-muted font-medium">
                  Pending initial competency assessment.
                </div>
              )}
              <p className="text-mit-slate pt-1">{inspected.pathwayUpdate}</p>
            </div>

            <div className="rounded-xl border border-mit-border p-3.5 space-y-2">
              <div className="font-bold text-mit-ink">
                Development History (Sem I – {inspected.semesterCode})
              </div>
              <div className="space-y-1 max-h-40 overflow-y-auto">
                {inspected.timelineSemesters.map((sem) => (
                  <div key={sem.semesterNumber} className="flex justify-between">
                    <span className="text-mit-slate">{sem.semesterCode}</span>
                    <span className="mit-tabular font-semibold text-mit-ink">
                      Score {sem.overallScore ?? 'Pending'} · SGPA {sem.sgpa ?? 'Pending'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

export default TnpStudentAnalytics;
