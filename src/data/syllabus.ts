export const nav = [
  { name: 'Progress', shortName: 'Home', icon: 'chart' },
  { name: 'Today', shortName: 'Tasks', icon: 'today' },
  { name: 'Tracker', shortName: 'List', icon: 'tracker' },
  { name: 'Calendar', shortName: 'Cal', icon: 'calendar' },
  { name: 'Smart Hub', shortName: 'Hub', icon: 'bolt' },
  { name: 'Streaks', shortName: 'Streak', icon: 'flame' },
] as const

export type View = (typeof nav)[number]['name']

export const exams = ['9th Std', '10th Std', '11th JEE', '12th JEE', 'NEET', 'CUET', 'CLAT', 'NATA', 'NDA'] as const
export type Exam = (typeof exams)[number]

export const examNames: Record<Exam, string> = {
  '9th Std': 'Class 9 Foundation & School Boards',
  '10th Std': 'Class 10 Board Examination',
  '11th JEE': 'Class 11 JEE Preparation',
  '12th JEE': 'Class 12 JEE Preparation',
  NEET: 'National Eligibility cum Entrance Test',
  CUET: 'Common University Entrance Test',
  CLAT: 'Common Law Admission Test',
  NATA: 'National Aptitude Test in Architecture',
  NDA: 'National Defence Academy Examination',
}

export const examSubjects = {
  '9th Std': ['Mathematics', 'Science', 'English', 'Social Science'],
  '10th Std': ['Mathematics', 'Science', 'English', 'Social Science'],
  '11th JEE': ['Mathematics', 'Physics', 'Chemistry'],
  '12th JEE': ['Mathematics', 'Physics', 'Chemistry'],
  NEET: ['Biology', 'Physics', 'Chemistry'],
  CUET: ['Mathematics', 'English', 'General Test'],
  CLAT: ['English', 'Legal Reasoning', 'Logical Reasoning'],
  NATA: ['Mathematics', 'Drawing', 'Aptitude'],
  NDA: ['Mathematics', 'English', 'General Test'],
} as const satisfies Record<Exam, readonly string[]>

export type Subject = (typeof examSubjects)[Exam][number]

export const steps = ['Notes', 'Lecture', 'Formula', 'Questions', 'PYQ'] as const
export type Step = (typeof steps)[number]

export const chapterFilters = ['All chapters', 'Completed', 'In progress'] as const
export type ChapterFilter = (typeof chapterFilters)[number]

export type TestScore = {
  label: string
  value: number
}

export type Chapter = {
  name: string
  marks: readonly [boolean, boolean, boolean, boolean, boolean]
  tests?: readonly [TestScore, TestScore]
}

const emptyMarks: readonly [boolean, boolean, boolean, boolean, boolean] = [false, false, false, false, false]

const mathChapters: readonly Chapter[] = [
  { name: 'Sets', marks: emptyMarks },
  { name: 'Relations and functions', marks: emptyMarks },
  { name: 'Complex numbers', marks: emptyMarks },
  { name: 'Matrices and determinants', marks: emptyMarks },
]

const chapterNames: Record<Exclude<Subject, 'Mathematics'>, readonly string[]> = {
  Science: ['Matter and atoms', 'Force and motion', 'Cell and life processes', 'Chemical reactions'],
  'Social Science': ['History', 'Geography', 'Civics', 'Economics'],
  Physics: ['Units and measurements', 'Kinematics', 'Laws of motion', 'Work, energy and power'],
  Chemistry: ['Basic concepts of chemistry', 'Atomic structure', 'Chemical bonding', 'Thermodynamics'],
  Biology: ['The living world', 'Biological classification', 'Plant kingdom', 'Animal kingdom'],
  English: ['Reading comprehension', 'Vocabulary', 'Grammar', 'Sentence arrangement'],
  'General Test': ['Numerical ability', 'Current affairs', 'Quantitative reasoning', 'Data interpretation'],
  'Legal Reasoning': ['Legal principles', 'Constitutional law', 'Law of torts', 'Case analysis'],
  'Logical Reasoning': ['Arguments', 'Inferences', 'Analytical reasoning', 'Logical sequences'],
  Drawing: ['Perspective', 'Scale and proportion', 'Composition', 'Light and shadow'],
  Aptitude: ['Spatial awareness', 'Visual reasoning', 'Design principles', 'Pattern recognition'],
}

export function chaptersFor(subject: Subject): readonly Chapter[] {
  if (subject === 'Mathematics') return mathChapters
  return chapterNames[subject].map((name) => ({
    name,
    marks: emptyMarks,
  }))
}

export const tasks = [
  { name: 'Revise core formulas', minutes: 25 },
  { name: 'Solve 10 practice questions', minutes: 25 },
  { name: "Review yesterday's mistakes", minutes: 15 },
] as const

export const defaultDistractionPledge = 'I WILL NOT SCROLL REELS TODAY'

export const dateKey = (date: Date) => date.toDateString()

export function pastDay(offset: number): Date {
  const date = new Date()
  date.setHours(12, 0, 0, 0)
  date.setDate(date.getDate() - offset)
  return date
}

export function lastSevenDays(): Date[] {
  return Array.from({ length: 7 }, (_, i) => pastDay(6 - i))
}

export function createSampleStudy(): string[] {
  return []
}

export function computeStreak(study: readonly string[], today: string): number {
  let count = 0
  for (let i = study.includes(today) ? 0 : 1; study.includes(dateKey(pastDay(i))); i++) {
    count++
  }
  return count
}

export type SubjectProgress = {
  chapters: readonly Chapter[]
  completedChapters: number
  completedSteps: number
  totalSteps: number
  percent: number
}

export function computeSubjectProgress(
  subject: Subject,
  countChapter: (onSubject: Subject, chapter: Chapter) => number,
): SubjectProgress {
  const chapters = chaptersFor(subject)
  const totalSteps = chapters.length * steps.length
  const completedSteps = chapters.reduce((sum, chapter) => sum + countChapter(subject, chapter), 0)
  const completedChapters = chapters.filter((chapter) => countChapter(subject, chapter) === steps.length).length
  const percent = totalSteps === 0 ? 0 : Math.round((completedSteps / totalSteps) * 100)
  return { chapters, completedChapters, completedSteps, totalSteps, percent }
}

export type Insight = {
  headline: string
  body: string
}

export function deriveSmartInsight(
  subject: Subject,
  progress: SubjectProgress,
  hasStep: (onSubject: Subject, chapter: Chapter, stepIndex: number) => boolean,
  countChapter: (onSubject: Subject, chapter: Chapter) => number,
): Insight {
  const tested = progress.chapters.filter((chapter) => chapter.tests?.some((score) => score.value >= 0))
  if (tested.length > 0) {
    const lowestTest = tested
      .map((chapter) => {
        const valid = (chapter.tests ?? []).filter((score) => score.value >= 0)
        const min = valid.reduce((a, b) => (a.value <= b.value ? a : b))
        const latest = valid[valid.length - 1]
        const first = valid[0]
        const done = countChapter(subject, chapter)
        const missing = steps.filter((_, i) => !hasStep(subject, chapter, i))
        return { chapter, min, first, latest, done, missing }
      })
      .sort((a, b) => a.min.value - b.min.value)[0]

    if (lowestTest) {
      const { chapter, first, latest, done, missing, min } = lowestTest
      const shortName = chapter.name.split(' ')[0]
      if (chapter.tests && chapter.tests[0].value >= 0 && chapter.tests[1].value >= 0 && latest.value > first.value) {
        const nextHint = missing.length > 0 ? ` Finish ${missing[0]} to lock it in.` : ' All 5 study steps complete.'
        return {
          headline: `${shortName} improved:`,
          body: `Test 1 was ${first.label}, Test 2 rose to ${latest.label} (${latest.value}%), with ${done} of ${steps.length} study steps done.${nextHint}`,
        }
      }
      if (min.value < 75) {
        const nextHint = missing.length > 0 ? ` Review ${missing[0]} next.` : ' Re-attempt weak questions.'
        return {
          headline: `Focus on ${shortName}:`,
          body: `${done}/${steps.length} steps checked, lowest score is ${min.label}.${nextHint}`,
        }
      }
    }
  }

  const nextChapter = progress.chapters.find((chapter) => countChapter(subject, chapter) < steps.length)
  if (!nextChapter) {
    return {
      headline: `${subject} complete:`,
      body: `All ${progress.chapters.length} chapters checked off. Run a timed revision block to keep retention sharp.`,
    }
  }
  const missingStep = steps.find((_, i) => !hasStep(subject, nextChapter, i)) ?? steps[0]
  return {
    headline: `Up next in ${subject}:`,
    body: `Start "${missingStep}" for ${nextChapter.name} (${countChapter(subject, nextChapter)}/${steps.length} steps done).`,
  }
}

export type DistractionStatus = 'avoided' | 'slipped' | null

export type PersistedState = {
  version: 1
  exam: Exam
  subject: Subject
  edits: Record<string, boolean>
  pledge: [boolean, boolean, boolean]
  pledgeDate: string
  study: string[]
  focusMinutes: number
  timerCompletedDate: string | null
  distraction: DistractionStatus
  distractionDate: string
  distractionPledge: string
}

const STORAGE_KEY = 'pledgeon:state:v2'

export function createInitialState(today = dateKey(pastDay(0))): PersistedState {
  return {
    version: 1,
    exam: '11th JEE',
    subject: 'Mathematics',
    edits: {},
    pledge: [false, false, false],
    pledgeDate: today,
    study: [],
    focusMinutes: 0,
    timerCompletedDate: null,
    distraction: null,
    distractionDate: today,
    distractionPledge: defaultDistractionPledge,
  }
}

function isValidExam(value: unknown): value is Exam {
  return typeof value === 'string' && (exams as readonly string[]).includes(value)
}

function isValidSubjectForExam(exam: Exam, value: unknown): value is Subject {
  return typeof value === 'string' && (examSubjects[exam] as readonly string[]).includes(value)
}

export function loadPersistedState(today = dateKey(pastDay(0))): PersistedState {
  const fallback = createInitialState(today)
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return fallback
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return fallback
    const record = parsed as Partial<PersistedState>
    if (record.version !== 1) return fallback

    const exam: Exam = isValidExam(record.exam) ? record.exam : fallback.exam
    const subject: Subject = isValidSubjectForExam(exam, record.subject) ? record.subject : examSubjects[exam][0]

    const edits: Record<string, boolean> = {}
    if (record.edits && typeof record.edits === 'object') {
      for (const [key, val] of Object.entries(record.edits)) {
        if (typeof val === 'boolean') edits[key] = val
      }
    }

    const samePledgeDay = record.pledgeDate === today
    const pledge: [boolean, boolean, boolean] =
      samePledgeDay &&
      Array.isArray(record.pledge) &&
      record.pledge.length === 3 &&
      record.pledge.every((item) => typeof item === 'boolean')
        ? [record.pledge[0], record.pledge[1], record.pledge[2]]
        : [false, false, false]

    const study = Array.isArray(record.study)
      ? Array.from(new Set(record.study.filter((item): item is string => typeof item === 'string')))
      : fallback.study

    const focusMinutes =
      typeof record.focusMinutes === 'number' && Number.isFinite(record.focusMinutes) && record.focusMinutes >= 0
        ? Math.floor(record.focusMinutes)
        : 0

    const sameDistractionDay = record.distractionDate === today
    const distraction: DistractionStatus =
      sameDistractionDay && (record.distraction === 'avoided' || record.distraction === 'slipped')
        ? record.distraction
        : null

    const distractionPledge =
      typeof record.distractionPledge === 'string' && record.distractionPledge.trim().length > 0
        ? record.distractionPledge
        : defaultDistractionPledge

    return {
      version: 1,
      exam,
      subject,
      edits,
      pledge,
      pledgeDate: today,
      study,
      focusMinutes,
      timerCompletedDate: record.timerCompletedDate === today ? today : null,
      distraction,
      distractionDate: today,
      distractionPledge,
    }
  } catch {
    return fallback
  }
}

export function savePersistedState(state: PersistedState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Ignore quota/privacy storage errors.
  }
}
