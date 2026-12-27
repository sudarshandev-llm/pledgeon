import { useState } from 'react'
import MinecraftMessageBox, { type MinecraftMessageBoxVariant } from '../components/MinecraftMessageBox'
import { pushMinecraftToast } from '../components/MinecraftToastHost'
import PixelIcon, { type PixelIconKind } from '../components/PixelIcons'
import { card, outline } from '../components/UI'
import { isMcSoundEnabled, playClickSound, setMcSoundEnabled } from '../utils/mcSounds'

type BadgeCategory = 'starter' | 'streak' | 'consistency' | 'mastery' | 'skills'

type BadgeDef = {
  id: string
  category: BadgeCategory
  title: string
  description: string
  unlocked: boolean
  comingSoon?: boolean
  progressText?: string
  icon: PixelIconKind
}

export default function AdvancementsSection({
  isSignedIn,
  streak,
  studiedDaysCount,
  completedChapters,
  examPercent,
  completedTasksToday,
  totalTasksToday,
  avoidedDistraction,
}: {
  isSignedIn: boolean
  streak: number
  studiedDaysCount: number
  completedChapters: number
  examPercent: number
  completedTasksToday: number
  totalTasksToday: number
  avoidedDistraction: boolean
}) {
  const [soundOn, setSoundOn] = useState(() => isMcSoundEnabled())
  const [modal, setModal] = useState<{
    title: string
    message: string
    variant: MinecraftMessageBoxVariant
    icon: PixelIconKind
    confirmText: string
    cancelText?: string
  } | null>(null)

  const badges: BadgeDef[] = [
    // Starter (1)
    {
      id: 'starter-login',
      category: 'starter',
      title: 'First Step',
      description: 'Sign in to Pledgeon to begin your study journey.',
      unlocked: isSignedIn,
      progressText: isSignedIn ? 'Unlocked' : 'Sign in to unlock',
      icon: 'emerald',
    },
    // Streak (6)
    {
      id: 'streak-3',
      category: 'streak',
      title: 'First Spark',
      description: 'Keep your study fire alive for 3 consecutive days.',
      unlocked: streak >= 3,
      progressText: `${Math.min(streak, 3)}/3 days`,
      icon: 'torch',
    },
    {
      id: 'streak-7',
      category: 'streak',
      title: 'Steady Flame',
      description: 'Show up every day for a full week.',
      unlocked: streak >= 7,
      progressText: `${Math.min(streak, 7)}/7 days`,
      icon: 'flame',
    },
    {
      id: 'streak-12',
      category: 'streak',
      title: 'Blaze Keeper',
      description: 'Forged a 12-day unbroken study streak in Pledgeon.',
      unlocked: streak >= 12,
      progressText: `${Math.min(streak, 12)}/12 days`,
      icon: 'star',
    },
    {
      id: 'streak-14',
      category: 'streak',
      title: 'Fortnight Fire',
      description: 'Two whole weeks of unstoppable focus.',
      unlocked: streak >= 14,
      progressText: `${Math.min(streak, 14)}/14 days`,
      icon: 'emerald',
    },
    {
      id: 'streak-30',
      category: 'streak',
      title: 'Nether Legend',
      description: 'Study 30 days in a row without breaking the chain.',
      unlocked: streak >= 30,
      progressText: `${Math.min(streak, 30)}/30 days`,
      icon: 'diamond',
    },
    {
      id: 'streak-100',
      category: 'streak',
      title: 'Eternal Ember',
      description: '100 straight days of pure discipline.',
      unlocked: streak >= 100,
      progressText: `${Math.min(streak, 100)}/100 days`,
      icon: 'trophy',
    },
    // Consistency (5)
    {
      id: 'cons-7',
      category: 'consistency',
      title: 'Daily Show-Up',
      description: 'Log at least 7 total studied days on your calendar.',
      unlocked: studiedDaysCount >= 7,
      progressText: `${Math.min(studiedDaysCount, 7)}/7 days`,
      icon: 'check',
    },
    {
      id: 'cons-15',
      category: 'consistency',
      title: 'Dedicated Miner',
      description: 'Log 15 total studied days on your calendar.',
      unlocked: studiedDaysCount >= 15,
      progressText: `${Math.min(studiedDaysCount, 15)}/15 days`,
      icon: 'pickaxe',
    },
    {
      id: 'cons-30',
      category: 'consistency',
      title: 'Monthly Iron',
      description: 'Log 30 total studied days.',
      unlocked: studiedDaysCount >= 30,
      progressText: `${Math.min(studiedDaysCount, 30)}/30 days`,
      icon: 'shield',
    },
    {
      id: 'cons-pledge',
      category: 'consistency',
      title: 'Full Pledge',
      description: 'Complete every single task on your Today tasklist.',
      unlocked: completedTasksToday >= totalTasksToday && totalTasksToday > 0,
      progressText: `${completedTasksToday}/${totalTasksToday} tasks`,
      icon: 'clock',
    },
    {
      id: 'cons-focus',
      category: 'consistency',
      title: 'Self Control',
      description: 'Mark "I avoided it today" on your My Enemy pledge.',
      unlocked: avoidedDistraction,
      progressText: avoidedDistraction ? 'Done' : '0/1 today',
      icon: 'potion',
    },
    // Mastery (4)
    {
      id: 'mast-upgrade',
      category: 'mastery',
      title: 'Getting an Upgrade',
      description: 'Finish all 5 study steps for at least 1 chapter.',
      unlocked: completedChapters >= 1,
      progressText: `${Math.min(completedChapters, 1)}/1 chapter`,
      icon: 'pickaxe',
    },
    {
      id: 'mast-half',
      category: 'mastery',
      title: 'Halfway Hero',
      description: 'Reach 50% syllabus completion across your exam.',
      unlocked: examPercent >= 50,
      progressText: `${examPercent}/50%`,
      icon: 'book',
    },
    {
      id: 'mast-diamond',
      category: 'mastery',
      title: 'Diamond Scholar',
      description: 'Reach 75% overall syllabus completion.',
      unlocked: examPercent >= 75,
      progressText: `${examPercent}/75%`,
      icon: 'diamond',
    },
    {
      id: 'mast-grand',
      category: 'mastery',
      title: 'Grand Master',
      description: 'Complete 100% of every chapter in your active exam.',
      unlocked: examPercent >= 100,
      progressText: `${examPercent}/100%`,
      icon: 'trophy',
    },
    // Skills (Coming Soon, 3)
    {
      id: 'skill-speed',
      category: 'skills',
      title: 'Speed Solver',
      description: 'Timed mock drill badges are coming soon.',
      unlocked: false,
      comingSoon: true,
      icon: 'compass',
    },
    {
      id: 'skill-recall',
      category: 'skills',
      title: 'Recall Master',
      description: 'Active-recall and flashcard mastery badges are on the way.',
      unlocked: false,
      comingSoon: true,
      icon: 'potion',
    },
    {
      id: 'skill-tactician',
      category: 'skills',
      title: 'Exam Tactician',
      description: 'Smart Hub sprint-completion badges are coming soon.',
      unlocked: false,
      comingSoon: true,
      icon: 'lock',
    },
  ]

  const unlockedCount = badges.filter((b) => b.unlocked).length
  const groups: Array<{ key: BadgeCategory; label: string; hint?: string }> = [
    { key: 'starter', label: 'Starter' },
    { key: 'streak', label: 'Streak' },
    { key: 'consistency', label: 'Consistency' },
    { key: 'mastery', label: 'Mastery' },
    { key: 'skills', label: 'Skills', hint: 'Coming soon' },
  ]

  const toggleSound = () => {
    const next = !soundOn
    setSoundOn(next)
    setMcSoundEnabled(next)
    if (next) playClickSound()
  }

  const triggerBothPreview = () => {
    pushMinecraftToast({
      variant: 'reminder',
      title: 'Study Reminder!',
      subtitle: 'Check your daily tasklist',
      icon: 'torch',
      cornerIcon: 'book',
    })
    window.setTimeout(() => {
      pushMinecraftToast({
        variant: 'advancement',
        title: 'Advancement Made!',
        subtitle: completedChapters >= 1 ? 'Getting an Upgrade' : 'Blaze Keeper',
        icon: completedChapters >= 1 ? 'pickaxe' : 'star',
      })
    }, 180)
  }

  const openBadge = (badge: BadgeDef) => {
    playClickSound()
    if (badge.unlocked) {
      pushMinecraftToast({
        variant: 'advancement',
        title: 'Advancement Made!',
        subtitle: badge.title,
        icon: badge.icon,
      })
    } else {
      setModal({
        title: badge.comingSoon ? 'Coming Soon' : badge.title,
        message: badge.comingSoon
          ? `${badge.description} Skills badges unlock in a future update.`
          : `${badge.description} Progress: ${badge.progressText}`,
        variant: 'classic',
        icon: badge.icon,
        confirmText: 'Got it',
      })
    }
  }

  return (
    <section id="advancements" className={`${card} space-y-6 p-4 sm:p-6`} aria-labelledby="advancements-title">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line/80 pb-4">
        <div>
          <div className="text-[11px] font-bold tracking-[0.14em] text-accent uppercase">Badges &amp; Milestones</div>
          <h2 id="advancements-title" className="mt-1 text-xl leading-7 font-bold tracking-[-.02em] text-ink">
            Advancements
          </h2>
          <p className="mt-1 text-sm text-muted">
            {unlockedCount} of {badges.length - 3} unlocked — click any unlocked badge for toast &amp; sound.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={soundOn}
            onClick={toggleSound}
            className={`${outline} min-h-10 px-3 text-xs`}
          >
            {soundOn ? 'Sound: On' : 'Sound: Off'}
          </button>
          <button type="button" className={`${outline} min-h-10 px-3 text-xs`} onClick={triggerBothPreview}>
            Preview Notifications
          </button>
          <button
            type="button"
            className={`${outline} min-h-10 px-3 text-xs`}
            onClick={() => {
              playClickSound()
              setModal({
                title: 'Study Tip',
                message: 'Check off your daily tasklist or launch Atlera to unlock more advancements.',
                variant: 'classic',
                icon: 'book',
                confirmText: 'Got it',
                cancelText: 'Close',
              })
            }}
          >
            Classic Dialog
          </button>
        </div>
      </div>

      <div className="space-y-6">
        {groups.map((group) => {
          const items = badges.filter((b) => b.category === group.key)
          return (
            <div key={group.key} className="space-y-3">
              <div className="flex items-center gap-2">
                <h3 className="text-xs font-bold tracking-[0.1em] text-muted uppercase">{group.label}</h3>
                {group.hint && (
                  <span className="rounded-full bg-paper px-2 py-0.5 text-[10px] font-bold text-muted ring-1 ring-line">
                    {group.hint}
                  </span>
                )}
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {items.map((badge) => (
                  <button
                    key={badge.id}
                    type="button"
                    onClick={() => openBadge(badge)}
                    className={`flex items-start gap-3 rounded-xl border p-3 text-left transition-colors ${
                      badge.unlocked
                        ? 'border-[#FDE68A] bg-linear-to-br from-[#FFFBEB] to-[#FFF7ED] hover:border-[#F59E0B]'
                        : badge.comingSoon
                          ? 'border-dashed border-line bg-paper/45 opacity-80 hover:opacity-100'
                          : 'border-line bg-paper/55 hover:border-tint-strong hover:bg-white'
                    }`}
                  >
                    <span className="mc-slot grid size-10 shrink-0 place-items-center">
                      <PixelIcon kind={badge.icon} size={28} muted={!badge.unlocked} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-bold text-ink">{badge.title}</span>
                      <span className="mt-0.5 block text-[11px] font-semibold text-muted tabular-nums">
                        {badge.unlocked ? 'Unlocked' : badge.comingSoon ? 'Coming soon' : badge.progressText}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )
        })}
      </div>

      <MinecraftMessageBox
        isOpen={Boolean(modal)}
        title={modal?.title ?? ''}
        message={modal?.message ?? ''}
        icon={modal ? <PixelIcon kind={modal.icon} size={32} /> : undefined}
        variant={modal?.variant ?? 'classic'}
        confirmText={modal?.confirmText ?? 'OK'}
        cancelText={modal?.cancelText}
        onConfirm={() => {
          playClickSound()
          setModal(null)
        }}
        onCancel={() => {
          playClickSound()
          setModal(null)
        }}
      />
    </section>
  )
}
