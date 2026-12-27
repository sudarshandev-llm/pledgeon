import {
  computeStreak,
  computeSubjectProgress,
  examSubjects,
  tasks,
  type Chapter,
  type Exam,
  type PersistedState,
  type Subject,
  type SubjectProgress,
} from './syllabus'

export type SubjectSummary = SubjectProgress & {
  name: Subject
}

export type TaskProgressSummary = {
  completed: number
  total: number
  percent: number
}

export type ProgressSnapshot = {
  exam: Exam
  examCompletedSteps: number
  examTotalSteps: number
  examPercent: number
  subjects: readonly SubjectSummary[]
  weakestSubject: SubjectSummary | undefined
  tasks: TaskProgressSummary
  focusMinutes: number
  streak: number
}

/**
 * Pure read-only progress projection derived separately from checklist/tasklist UI mutations.
 */
export function buildProgressSnapshot(
  state: PersistedState,
  today: string,
  countChapter: (onSubject: Subject, chapter: Chapter) => number,
): ProgressSnapshot {
  const subjectList: readonly Subject[] = examSubjects[state.exam]
  const subjects: SubjectSummary[] = subjectList.map((name) => ({
    name,
    ...computeSubjectProgress(name, countChapter),
  }))

  const examTotalSteps = subjects.reduce((sum, item) => sum + item.totalSteps, 0)
  const examCompletedSteps = subjects.reduce((sum, item) => sum + item.completedSteps, 0)
  const examPercent = examTotalSteps === 0 ? 0 : Math.round((examCompletedSteps / examTotalSteps) * 100)
  const weakestSubject = [...subjects].sort((a, b) => a.percent - b.percent)[0]

  const completedTasks = state.pledge.filter(Boolean).length
  const totalTasks = tasks.length

  return {
    exam: state.exam,
    examCompletedSteps,
    examTotalSteps,
    examPercent,
    subjects,
    weakestSubject,
    tasks: {
      completed: completedTasks,
      total: totalTasks,
      percent: Math.round((completedTasks / totalTasks) * 100),
    },
    focusMinutes: state.focusMinutes,
    streak: computeStreak(state.study, today),
  }
}
