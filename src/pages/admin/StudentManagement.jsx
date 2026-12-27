import { useMemo, useState } from 'react';
import { ArrowUpRight, BookOpenCheck, Search, UserCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import AdminContextBar from '../../components/admin/AdminContextBar';
import { useEcosystem } from '../../context/EcosystemContext';

const ROMAN_SEM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

function StudentManagement() {
  const navigate = useNavigate();
  const {
    filterSchools,
    adminSemesterNumber,
    institutionalSummary,
    setActiveStudentId,
    setActiveSemesterNumber,
  } = useEcosystem();

  const [searchQuery, setSearchQuery] = useState('');
  const [schoolFilter, setSchoolFilter] = useState('ALL');
  const [sourceFilter, setSourceFilter] = useState('ALL');
  const [inspectedStudentId, setInspectedStudentId] = useState('kabir-desai');

  const getStudentIdFromSnapshot = (snap) =>
    snap.studentId || snap.studentInfo.name.toLowerCase().replace(/\s+/g, '-');

  const filteredSnapshots = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return institutionalSummary.snapshots.filter((snap) => {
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
        (snap.studentInfo.department || '').toLowerCase().includes(q) ||
        (snap.registrationData?.email || '').toLowerCase().includes(q);
      return matchesSchool && matchesSource && matchesQuery;
    });
  }, [institutionalSummary.snapshots, searchQuery, schoolFilter, sourceFilter]);

  const activeInspected =
    filteredSnapshots.find((s) => getStudentIdFromSnapshot(s) === inspectedStudentId) ||
    filteredSnapshots[0] ||
    null;

  return (
    <div className="space-y-5">
      <AdminContextBar
        title="Student Directory & Record Inspection"
        subtitle="Search, filter, and inspect PostgreSQL-registered students alongside the five illustrative longitudinal demo cohorts."
      />

      {/* Search, Source & School Filters */}
      <section className="mit-card p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-mit-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by student name, registration/enrollment ID, School, or email..."
            aria-label="Search student directory"
            className="w-full rounded-xl border border-mit-border bg-white pl-9 pr-3 py-2 text-xs sm:text-sm text-mit-ink focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-700"
          />
        </div>

        <div className="md:w-56">
          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            aria-label="Filter by Record Source"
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
            aria-label="Filter by School"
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

      {/* Directory Table */}
      <section className="mit-card p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-mit-ink">
            Student Records (Sem {ROMAN_SEM[adminSemesterNumber]} View)
          </h2>
          <span className="text-xs text-mit-muted">
            Showing {filteredSnapshots.length} of {institutionalSummary.totalDetailedStudents} record(s) ·{' '}
            <strong className="text-emerald-800">{institutionalSummary.registeredCount} Registered (PostgreSQL)</strong> ·{' '}
            <span>{institutionalSummary.demoCount} Demo</span>
          </span>
        </div>

        {filteredSnapshots.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-mit-border text-mit-muted">
                  <th className="py-2.5 pr-4 font-semibold">Student &amp; Source</th>
                  <th className="py-2.5 px-3 font-semibold">School &amp; Program</th>
                  <th className="py-2.5 px-3 font-semibold">Score / Level</th>
                  <th className="py-2.5 px-3 font-semibold">Priority Gaps</th>
                  <th className="py-2.5 px-3 font-semibold">Readiness (Est.)</th>
                  <th className="py-2.5 pl-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-mit-border">
                {filteredSnapshots.map((snap) => {
                  const sid = getStudentIdFromSnapshot(snap);
                  const gapsCount = snap.isAssessed
                    ? snap.gapAnalysis.filter((g) => g.gapStatus === 'Priority Gap').length
                    : null;
                  const isSelected = activeInspected && getStudentIdFromSnapshot(activeInspected) === sid;
                  const isOlderSemSnapshot = snap.semesterNumber < adminSemesterNumber;

                  return (
                    <tr
                      key={sid}
                      className={isSelected ? 'bg-blue-50/40' : ''}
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
                      <td className="py-3 px-3 text-mit-slate">
                        <div>{snap.studentInfo.schoolName}</div>
                        {snap.studentInfo.department && (
                          <div className="text-[11px] text-mit-muted">{snap.studentInfo.department}</div>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {snap.isAssessed ? (
                            <span className="font-bold text-mit-ink mit-tabular">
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
                      <td className="py-3 px-3 mit-tabular font-semibold text-mit-ink">
                        {gapsCount !== null ? gapsCount : '—'}
                      </td>
                      <td className="py-3 px-3 mit-tabular font-semibold text-emerald-800">
                        {snap.isAssessed ? `${snap.readiness.score}%` : 'Pending'}
                      </td>
                      <td className="py-3 pl-3 text-right space-x-2 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setInspectedStudentId(sid)}
                          className="rounded-lg border border-mit-border bg-white hover:bg-blue-50 text-xs font-semibold text-mit-ink px-2.5 py-1 cursor-pointer"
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
                            Student View
                            <ArrowUpRight className="w-3 h-3" />
                          </button>
                        ) : (
                          <Link
                            to={`/case-studies/${sid}?sem=${adminSemesterNumber}`}
                            className="inline-flex items-center gap-1 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold px-2.5 py-1"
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
          <div className="rounded-xl border border-mit-border bg-mit-canvas/50 p-4 text-xs sm:text-sm text-mit-slate">
            No student records match the current search and filter criteria.
          </div>
        )}
      </section>

      {/* Detailed Record Inspection Panel */}
      {activeInspected && (
        <section className="mit-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-mit-border">
            <div className="flex items-center gap-2.5">
              <UserCheck className="w-5 h-5 text-blue-700" />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-bold text-mit-ink">
                    Record Detail: {activeInspected.studentInfo.name} ({activeInspected.semesterCode})
                  </h2>
                  <span
                    className={`text-[10px] font-semibold border rounded-full px-2 py-0.5 ${
                      activeInspected.isNewRegistration
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    {activeInspected.isNewRegistration ? 'Registered (PostgreSQL)' : 'Illustrative Demo'}
                  </span>
                </div>
                <p className="text-xs text-mit-muted">
                  {activeInspected.studentInfo.program} · CGPA{' '}
                  {typeof activeInspected.cgpa === 'number'
                    ? `${activeInspected.cgpa}${activeInspected.isNewRegistration ? '' : ' (Demo)'}`
                    : 'Pending'}{' '}
                  · {activeInspected.studentInfo.mentorLabel}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  const targetSid = getStudentIdFromSnapshot(activeInspected);
                  setActiveStudentId(targetSid);
                  setActiveSemesterNumber(activeInspected.semesterNumber);
                  navigate('/student/dashboard');
                }}
                className="rounded-lg border border-mit-border bg-white hover:bg-mit-violet-50 text-xs font-semibold text-mit-ink px-3 py-1.5 cursor-pointer"
              >
                Open in Student View
              </button>
              {!activeInspected.isNewRegistration ? (
                <Link
                  to={`/case-studies/${getStudentIdFromSnapshot(activeInspected)}?sem=${adminSemesterNumber}`}
                  className="inline-flex items-center gap-1 rounded-lg bg-mit-violet-600 hover:bg-mit-purple-800 text-white text-xs font-semibold px-3 py-1.5"
                >
                  <BookOpenCheck className="w-3.5 h-3.5" />
                  Full 4-Year Case Study
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setActiveStudentId(getStudentIdFromSnapshot(activeInspected));
                    setActiveSemesterNumber(activeInspected.semesterNumber);
                    navigate('/student/edit-profile');
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-mit-violet-600 hover:bg-mit-purple-800 text-white text-xs font-semibold px-3 py-1.5 cursor-pointer"
                >
                  Inspect Freshers Profile
                </button>
              )}
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-4 text-xs">
            <div className="rounded-xl border border-mit-border p-3.5 space-y-2">
              <div className="font-bold text-mit-ink">Competency Summary</div>
              {activeInspected.gapAnalysis.map((dim) => (
                <div key={dim.dimensionId} className="flex justify-between">
                  <span className="text-mit-slate">{dim.shortName}</span>
                  <span className="font-semibold mit-tabular text-mit-ink">
                    {typeof dim.score === 'number'
                      ? `${dim.score} / ${dim.target}`
                      : `Not Assessed / ${dim.target}`}
                  </span>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-mit-border p-3.5 space-y-2">
              <div className="font-bold text-mit-ink">
                Assessment History (Sem I – {activeInspected.semesterCode})
              </div>
              <div className="space-y-1 max-h-40 overflow-y-auto">
                {activeInspected.timelineSemesters.map((t) => (
                  <div key={t.semesterNumber} className="flex justify-between">
                    <span className="text-mit-slate">{t.semesterCode}</span>
                    <span className="mit-tabular font-medium text-mit-ink">
                      Score {t.overallScore ?? 'Pending'} · SGPA {t.sgpa ?? 'Pending'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-mit-border p-3.5 space-y-2">
              <div className="font-bold text-mit-ink">
                {activeInspected.isNewRegistration
                  ? 'Registration & Recommended Pathway'
                  : 'Recommended Pathway & Gaps'}
              </div>
              {activeInspected.isNewRegistration && (
                <div className="space-y-0.5 text-mit-slate pb-1 border-b border-mit-border">
                  <div>
                    <strong className="text-mit-ink">Reg ID:</strong>{' '}
                    {activeInspected.registrationData?.registrationCode || activeInspected.studentInfo.enrollmentNo}
                  </div>
                  <div>
                    <strong className="text-mit-ink">Email:</strong>{' '}
                    {activeInspected.registrationData?.email || 'Not provided'}
                  </div>
                  <div>
                    <strong className="text-mit-ink">Phone:</strong>{' '}
                    {activeInspected.registrationData?.phone || 'Not provided'}
                  </div>
                </div>
              )}
              <p className="text-mit-slate">{activeInspected.pathwayUpdate}</p>
              {activeInspected.recommendedInterventions.length > 0 && (
                <ul className="space-y-1 pt-1">
                  {activeInspected.recommendedInterventions.slice(0, 3).map((rec) => (
                    <li key={rec.id} className="text-blue-800 font-medium">
                      • {rec.title}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

export default StudentManagement;
