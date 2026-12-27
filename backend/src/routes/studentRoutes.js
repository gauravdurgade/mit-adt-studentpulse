import crypto from 'node:crypto';
import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { asyncHandler, HttpError } from '../middleware/errorHandler.js';

const router = Router();

const YEAR_LABELS = ['First Year', 'Second Year', 'Third Year', 'Fourth Year'];
const ROMAN_SEM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

const FRESHERS_STRING_FIELDS = [
  'dob',
  'gender',
  'cityState',
  'guardianName',
  'guardianPhone',
  'careerInterest',
  'tenthBoard',
  'tenthScore',
  'tenthYear',
  'twelfthBoard',
  'twelfthScore',
  'twelfthYear',
  'jeeScore',
  'cetScore',
  'otherEntrance',
  'schoolId',
  'department',
  'course',
  'admissionMode',
  'admissionCategory',
  'admissionRefNo',
];

const STUDENT_DETAIL_INCLUDE = {
  school: true,
  assessments: {
    orderBy: { semesterNumber: 'asc' },
    include: {
      results: {
        orderBy: { competency: { displayOrder: 'asc' } },
        include: {
          competency: {
            select: {
              id: true,
              name: true,
              shortName: true,
              weight: true,
              displayOrder: true,
            },
          },
        },
      },
    },
  },
  learningPathways: {
    orderBy: { semesterNumber: 'asc' },
    include: {
      activities: true,
    },
  },
  learningActivities: {
    orderBy: { createdAt: 'desc' },
  },
};

function trimString(value, maxLength = 255) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

function sanitizeDocuments(rawDocs) {
  if (!Array.isArray(rawDocs)) return [];
  return rawDocs
    .filter((doc) => doc && typeof doc === 'object')
    .slice(0, 25)
    .map((doc) => ({
      id: trimString(String(doc.id || ''), 80) || `doc-${crypto.randomUUID()}`,
      docType: trimString(String(doc.docType || 'Other Relevant Document'), 100),
      fileName: trimString(String(doc.fileName || 'unnamed-file'), 200),
      fileSize:
        typeof doc.fileSize === 'number' && Number.isFinite(doc.fileSize) && doc.fileSize >= 0
          ? Math.round(doc.fileSize)
          : 0,
      mimeType: trimString(String(doc.mimeType || 'application/octet-stream'), 120),
      uploadedAt: trimString(String(doc.uploadedAt || new Date().toISOString()), 40),
    }));
}

function sanitizeFreshersProfile(rawProfile = {}) {
  const source = rawProfile && typeof rawProfile === 'object' ? rawProfile : {};
  const cleaned = {};
  for (const field of FRESHERS_STRING_FIELDS) {
    if (source[field] !== undefined && source[field] !== null) {
      cleaned[field] = trimString(String(source[field]), 250);
    } else {
      cleaned[field] = '';
    }
  }
  cleaned.documents = sanitizeDocuments(source.documents);
  return cleaned;
}

async function validateOptionalSchoolId(schoolId) {
  const cleanId = trimString(schoolId, 40);
  if (!cleanId) return null;

  const school = await prisma.school.findUnique({
    where: { id: cleanId },
    select: { id: true },
  });
  if (!school) {
    throw new HttpError(400, 'INVALID_SCHOOL', `School "${cleanId}" was not found.`);
  }
  return school.id;
}

async function findStudentByIdentifier(identifier, include = undefined) {
  return prisma.student.findFirst({
    where: {
      OR: [
        { id: identifier },
        { enrollmentNo: identifier },
        { registrationCode: identifier },
      ],
    },
    ...(include ? { include } : {}),
  });
}

function deriveProficiencyShortLabel(score) {
  if (score >= 85) return 'Advanced';
  if (score >= 70) return 'Proficient';
  if (score >= 50) return 'Developing';
  return 'Foundational';
}

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { schoolId, caseStudy, includeDetails } = req.query;
    const where = {};

    if (schoolId) where.schoolId = String(schoolId);
    if (caseStudy === 'true') where.isCaseStudy = true;
    if (caseStudy === 'false') where.isCaseStudy = false;

    const withDetails = includeDetails === 'true';
    const orderBy =
      caseStudy === 'false' ? { createdAt: 'desc' } : { name: 'asc' };

    const students = await prisma.student.findMany({
      where,
      include: withDetails
        ? STUDENT_DETAIL_INCLUDE
        : {
            school: {
              select: {
                id: true,
                code: true,
                name: true,
                shortName: true,
              },
            },
            _count: {
              select: {
                assessments: true,
                learningActivities: true,
              },
            },
          },
      orderBy,
    });

    res.json({
      ok: true,
      count: students.length,
      data: students,
    });
  })
);

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const body = req.body || {};
    const basicInfo = body.basicInfo && typeof body.basicInfo === 'object' ? body.basicInfo : {};
    const fullName = trimString(
      basicInfo.fullName ?? body.fullName ?? body.name,
      150
    );

    if (!fullName) {
      throw new HttpError(
        400,
        'VALIDATION_ERROR',
        'Full name is required to register a student.'
      );
    }

    const email = trimString(basicInfo.email ?? body.email, 180) || null;
    const phone = trimString(basicInfo.phone ?? body.phone, 40) || null;

    const cleanProfile = sanitizeFreshersProfile(body.freshersProfile);
    const validSchoolId = await validateOptionalSchoolId(cleanProfile.schoolId);
    cleanProfile.schoolId = validSchoolId || '';

    const rawUuid = crypto.randomUUID();
    const id = `reg-${rawUuid}`;
    const year = new Date().getFullYear();
    const shortCode = rawUuid.replace(/-/g, '').slice(0, 6).toUpperCase();
    const registrationCode = `REG-${year}-${shortCode}`;
    const registrationDate = new Date().toISOString().slice(0, 10);

    const created = await prisma.student.create({
      data: {
        id,
        registrationCode,
        enrollmentNo: registrationCode,
        name: fullName,
        email,
        phone,
        schoolId: validSchoolId,
        department: cleanProfile.department || null,
        program: cleanProfile.course || null,
        cohort: 'Freshers Entry',
        mentorLabel: 'Pending Mentor Assignment',
        careerTrack: cleanProfile.careerInterest || 'To Be Explored',
        isCaseStudy: false,
        freshersProfile: cleanProfile,
        diagnosticSummary: 'Initial diagnostic assessment has not been taken yet.',
        initialBaseline: {
          registrationDate,
          recommendedSchoolId: null,
          diagnosticSummary: 'Initial diagnostic assessment has not been taken yet.',
          scores: null,
        },
        assessments: {
          create: [
            {
              semesterNumber: 1,
              academicYear: 1,
              yearLabel: 'First Year',
              semesterCode: 'Sem I',
              cycleLabel: 'New Student Entry',
              assessmentType: 'BASELINE',
              status: 'NOT_STARTED',
              journeyStage: 'Registration & Freshers Profile',
              assessmentSummary:
                'New student registration completed. Competency assessment scores are pending initial evaluation.',
              pathwayUpdate:
                'Complete an initial competency assessment to generate personalized skill-gap recommendations.',
              completedInterventions: [],
              projectsAndAchievements: [],
            },
          ],
        },
      },
      include: STUDENT_DETAIL_INCLUDE,
    });

    res.status(201).json({
      ok: true,
      data: created,
    });
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const identifier = String(req.params.id || '').trim();
    if (!identifier) {
      throw new HttpError(400, 'INVALID_STUDENT_ID', 'Student identifier is required.');
    }

    const student = await findStudentByIdentifier(identifier, STUDENT_DETAIL_INCLUDE);

    if (!student) {
      throw new HttpError(404, 'STUDENT_NOT_FOUND', `Student "${identifier}" was not found.`);
    }

    res.json({
      ok: true,
      data: student,
    });
  })
);

router.patch(
  '/:id',
  asyncHandler(async (req, res) => {
    const identifier = String(req.params.id || '').trim();
    if (!identifier) {
      throw new HttpError(400, 'INVALID_STUDENT_ID', 'Student identifier is required.');
    }

    const existing = await findStudentByIdentifier(identifier);
    if (!existing) {
      throw new HttpError(404, 'STUDENT_NOT_FOUND', `Student "${identifier}" was not found.`);
    }

    if (existing.isCaseStudy) {
      throw new HttpError(
        403,
        'CASE_STUDY_PROTECTED',
        'Longitudinal case-study records are read-only and cannot be modified.'
      );
    }

    const body = req.body || {};
    const basicInfo = body.basicInfo && typeof body.basicInfo === 'object' ? body.basicInfo : {};

    let nextName = existing.name;
    if (basicInfo.fullName !== undefined || body.fullName !== undefined || body.name !== undefined) {
      const candidateName = trimString(
        basicInfo.fullName ?? body.fullName ?? body.name,
        150
      );
      if (!candidateName) {
        throw new HttpError(400, 'VALIDATION_ERROR', 'Full name cannot be empty.');
      }
      nextName = candidateName;
    }

    const nextEmail =
      basicInfo.email !== undefined || body.email !== undefined
        ? trimString(basicInfo.email ?? body.email, 180) || null
        : existing.email;

    const nextPhone =
      basicInfo.phone !== undefined || body.phone !== undefined
        ? trimString(basicInfo.phone ?? body.phone, 40) || null
        : existing.phone;

    const mergedRawProfile = {
      ...(existing.freshersProfile && typeof existing.freshersProfile === 'object'
        ? existing.freshersProfile
        : {}),
      ...(body.freshersProfile && typeof body.freshersProfile === 'object'
        ? body.freshersProfile
        : {}),
    };
    const cleanProfile = sanitizeFreshersProfile(mergedRawProfile);
    const validSchoolId = await validateOptionalSchoolId(cleanProfile.schoolId);
    cleanProfile.schoolId = validSchoolId || '';

    const updated = await prisma.student.update({
      where: { id: existing.id },
      data: {
        name: nextName,
        email: nextEmail,
        phone: nextPhone,
        schoolId: validSchoolId,
        department: cleanProfile.department || null,
        program: cleanProfile.course || null,
        careerTrack: cleanProfile.careerInterest || 'To Be Explored',
        freshersProfile: cleanProfile,
      },
      include: STUDENT_DETAIL_INCLUDE,
    });

    res.json({
      ok: true,
      data: updated,
    });
  })
);

router.get(
  '/:id/assessments',
  asyncHandler(async (req, res) => {
    const identifier = String(req.params.id || '').trim();
    if (!identifier) {
      throw new HttpError(400, 'INVALID_STUDENT_ID', 'Student identifier is required.');
    }

    const student = await prisma.student.findFirst({
      where: {
        OR: [
          { id: identifier },
          { enrollmentNo: identifier },
          { registrationCode: identifier },
        ],
      },
      select: {
        id: true,
        name: true,
        enrollmentNo: true,
        registrationCode: true,
        schoolId: true,
      },
    });

    if (!student) {
      throw new HttpError(404, 'STUDENT_NOT_FOUND', `Student "${identifier}" was not found.`);
    }

    const assessments = await prisma.assessment.findMany({
      where: { studentId: student.id },
      orderBy: { semesterNumber: 'asc' },
      include: {
        results: {
          orderBy: { competency: { displayOrder: 'asc' } },
          include: {
            competency: {
              select: {
                id: true,
                name: true,
                shortName: true,
                weight: true,
                displayOrder: true,
              },
            },
          },
        },
      },
    });

    res.json({
      ok: true,
      student,
      count: assessments.length,
      data: assessments,
    });
  })
);

router.post(
  '/:id/assessments',
  asyncHandler(async (req, res) => {
    const identifier = String(req.params.id || '').trim();
    if (!identifier) {
      throw new HttpError(400, 'INVALID_STUDENT_ID', 'Student identifier is required.');
    }

    const existing = await findStudentByIdentifier(identifier);
    if (!existing) {
      throw new HttpError(404, 'STUDENT_NOT_FOUND', `Student "${identifier}" was not found.`);
    }

    if (existing.isCaseStudy) {
      throw new HttpError(
        403,
        'CASE_STUDY_PROTECTED',
        'Longitudinal case-study assessment records are read-only.'
      );
    }

    const body = req.body || {};
    const semNum = Number(body.semesterNumber);
    if (!Number.isInteger(semNum) || semNum < 1 || semNum > 8) {
      throw new HttpError(
        400,
        'INVALID_SEMESTER',
        'semesterNumber must be an integer between 1 and 8.'
      );
    }

    const rawScores = body.scores;
    if (!rawScores || typeof rawScores !== 'object') {
      throw new HttpError(
        400,
        'VALIDATION_ERROR',
        'scores object across competency dimensions is required.'
      );
    }

    const competencies = await prisma.competency.findMany({
      orderBy: { displayOrder: 'asc' },
    });

    const academicYear = Math.ceil(semNum / 2);
    const normalizedResults = [];
    let weightedSum = 0;
    let totalWeight = 0;

    for (const comp of competencies) {
      const rawVal = Number(rawScores[comp.id]);
      if (!Number.isFinite(rawVal) || rawVal < 0 || rawVal > 100) {
        throw new HttpError(
          400,
          'VALIDATION_ERROR',
          `Score for competency "${comp.id}" must be between 0 and 100.`
        );
      }
      const score = Math.round(rawVal);
      const rawTarget = comp.yearTargets?.[academicYear] ?? comp.yearTargets?.[String(academicYear)] ?? 70;
      const targetScore = Number(rawTarget);
      const gapPoints = Math.max(0, targetScore - score);
      const weight = Number(comp.weight ?? 0);

      weightedSum += score * weight;
      totalWeight += weight;

      normalizedResults.push({
        competencyId: comp.id,
        score,
        targetScore,
        gapPoints,
        proficiencyLevel: deriveProficiencyShortLabel(score),
      });
    }

    const overallScore =
      typeof body.overallScore === 'number' && Number.isFinite(body.overallScore)
        ? Math.round(body.overallScore)
        : totalWeight > 0
          ? Math.round(weightedSum / totalWeight)
          : 0;

    const yearLabel = YEAR_LABELS[academicYear - 1] || 'First Year';
    const semesterCode = `Sem ${ROMAN_SEM[semNum]}`;
    const cycleLabel =
      trimString(body.cycleLabel, 120) ||
      (semNum === 1
        ? 'Initial Baseline / Sem I Assessment'
        : `Submitted Sem ${ROMAN_SEM[semNum]} Evaluation`);
    const journeyStage =
      trimString(body.journeyStage, 120) ||
      (semNum === 1
        ? 'Baseline Competency Profile'
        : `Year ${academicYear} Competency Evaluation`);
    const assessmentSummary =
      trimString(body.assessmentSummary, 800) ||
      `Submitted ${semesterCode} competency assessment (${overallScore}/100).`;
    const pathwayUpdate =
      trimString(body.pathwayUpdate, 800) ||
      'Review skill-gap recommendations in the personalized pathway.';
    const submittedAt = new Date();

    const updatedStudent = await prisma.$transaction(async (tx) => {
      const existingAssessment = await tx.assessment.findUnique({
        where: {
          studentId_semesterNumber: {
            studentId: existing.id,
            semesterNumber: semNum,
          },
        },
      });

      const assessment = await tx.assessment.upsert({
        where: {
          studentId_semesterNumber: {
            studentId: existing.id,
            semesterNumber: semNum,
          },
        },
        update: {
          academicYear,
          yearLabel,
          semesterCode,
          cycleLabel,
          assessmentType: semNum === 1 ? 'BASELINE' : 'SEMESTER',
          status: 'COMPLETED',
          overallScore,
          journeyStage,
          assessmentSummary,
          pathwayUpdate,
          submittedAt,
        },
        create: {
          studentId: existing.id,
          semesterNumber: semNum,
          academicYear,
          yearLabel,
          semesterCode,
          cycleLabel,
          assessmentType: semNum === 1 ? 'BASELINE' : 'SEMESTER',
          status: 'COMPLETED',
          sgpa: null,
          cgpa: null,
          overallScore,
          journeyStage,
          assessmentSummary,
          pathwayUpdate,
          completedInterventions: existingAssessment?.completedInterventions || [],
          projectsAndAchievements: existingAssessment?.projectsAndAchievements || [],
          submittedAt,
        },
      });

      for (const item of normalizedResults) {
        await tx.assessmentResult.upsert({
          where: {
            assessmentId_competencyId: {
              assessmentId: assessment.id,
              competencyId: item.competencyId,
            },
          },
          update: {
            score: item.score,
            targetScore: item.targetScore,
            gapPoints: item.gapPoints,
            proficiencyLevel: item.proficiencyLevel,
          },
          create: {
            assessmentId: assessment.id,
            competencyId: item.competencyId,
            score: item.score,
            targetScore: item.targetScore,
            gapPoints: item.gapPoints,
            proficiencyLevel: item.proficiencyLevel,
          },
        });
      }

      const existingScores = existing.initialBaseline?.scores;
      const hasExistingBaseline =
        existingScores &&
        typeof existingScores === 'object' &&
        Object.values(existingScores).some((v) => typeof v === 'number');

      if (semNum === 1 && !hasExistingBaseline) {
        const baselineScores = Object.fromEntries(
          normalizedResults.map((r) => [r.competencyId, r.score])
        );
        await tx.student.update({
          where: { id: existing.id },
          data: {
            diagnosticSummary: assessmentSummary,
            initialBaseline: {
              registrationDate:
                existing.initialBaseline?.registrationDate ||
                submittedAt.toISOString().slice(0, 10),
              recommendedSchoolId: existing.schoolId || null,
              diagnosticSummary: assessmentSummary,
              scores: baselineScores,
            },
          },
        });
      }

      return tx.student.findUnique({
        where: { id: existing.id },
        include: STUDENT_DETAIL_INCLUDE,
      });
    });

    res.json({
      ok: true,
      data: updatedStudent,
      meta: {
        semesterNumber: semNum,
        overallScore,
      },
    });
  })
);

export default router;
