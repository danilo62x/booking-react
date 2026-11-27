import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useBkStore } from '@/stores/bk'
import { useUiStore } from '@/stores/ui'
import type { Professional, WorkSchedule } from '@/data/types'
import ModalBase from '@/components/ui/ModalBase'

interface Props {
  open: boolean
  onClose: () => void
  professional: Professional | null
}

const SPECIALTIES = ['hairstylist', 'barber', 'colorist', 'esthetician', 'manicurist', 'therapist']
// Weekday order Mon..Sun for the schedule editor.
const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0]

const EMPTY_SCHEDULE: WorkSchedule = { 0: null, 1: [9, 18], 2: [9, 18], 3: [9, 18], 4: [9, 18], 5: [9, 18], 6: null }

export default function ProfessionalModal({ open, onClose, professional }: Props) {
  const { t } = useTranslation()
  const services = useBkStore((s) => s.services)
  const addProfessional = useBkStore((s) => s.addProfessional)
  const updateProfessional = useBkStore((s) => s.updateProfessional)
  const notify = useUiStore((s) => s.notifySuccess)

  const [name, setName] = useState('')
  const [specialty, setSpecialty] = useState('hairstylist')
  const [bio, setBio] = useState('')
  const [active, setActive] = useState(true)
  const [serviceIds, setServiceIds] = useState<number[]>([])
  const [schedule, setSchedule] = useState<WorkSchedule>(EMPTY_SCHEDULE)

  useEffect(() => {
    if (!open) return
    if (professional) {
      setName(professional.name)
      setSpecialty(professional.specialty)
      setBio(professional.bio)
      setActive(professional.active)
      setServiceIds(professional.serviceIds)
      setSchedule({ ...professional.schedule })
    } else {
      setName('')
      setSpecialty('hairstylist')
      setBio('')
      setActive(true)
      setServiceIds([])
      setSchedule({ ...EMPTY_SCHEDULE })
    }
  }, [open, professional])

  const weekdays = t('calendar.weekdays', { returnObjects: true }) as string[]

  const toggleService = (id: number) =>
    setServiceIds((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]))

  const setDay = (day: number, field: 0 | 1, value: number) => {
    setSchedule((cur) => {
      const w = cur[day] ?? [9, 18]
      const next: [number, number] = field === 0 ? [value, w[1]] : [w[0], value]
      return { ...cur, [day]: next }
    })
  }
  const toggleDayOff = (day: number) =>
    setSchedule((cur) => ({ ...cur, [day]: cur[day] ? null : [9, 18] }))

  function handleSubmit() {
    if (!name.trim()) return
    const payload = {
      name,
      avatar: professional?.avatar ?? `https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&h=120&fit=crop&q=70&auto=format`,
      specialty,
      bio,
      rating: professional?.rating ?? 5.0,
      serviceIds,
      schedule,
      active,
    }
    if (professional) {
      updateProfessional(professional.id, payload)
      notify(t('professionals.updated'))
    } else {
      addProfessional(payload)
      notify(t('professionals.created'))
    }
    onClose()
  }

  const fieldCls = 'h-11 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body focus-ring'

  return (
    <ModalBase
      open={open}
      onClose={onClose}
      title={professional ? t('professionals.editTitle') : t('professionals.newTitle')}
      size="lg"
      footer={(close) => (
        <>
          <button type="button" onClick={close} className="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
            {t('common.cancel')}
          </button>
          <button type="button" onClick={handleSubmit} disabled={!name.trim()} className="rounded-lg bg-brand-500 px-5 py-2 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-40">
            {t('common.save')}
          </button>
        </>
      )}
    >
      <div className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-heading">{t('professionals.fields.name')}</label>
            <input value={name} onChange={(e) => setName(e.target.value)} className={fieldCls} />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-heading">{t('professionals.fields.specialty')}</label>
            <select value={specialty} onChange={(e) => setSpecialty(e.target.value)} className={fieldCls}>
              {SPECIALTIES.map((s) => <option key={s} value={s}>{t(`specialties.${s}`)}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-heading">{t('professionals.fields.bio')}</label>
          <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={2} className="w-full rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body focus-ring" />
        </div>

        {/* Services offered */}
        <div>
          <label className="mb-2 block text-sm font-medium text-heading">{t('professionals.fields.services')}</label>
          <div className="flex flex-wrap gap-2">
            {services.map((s) => {
              const on = serviceIds.includes(s.id)
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => toggleService(s.id)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                    on ? 'border-brand-500 bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400' : 'border-themed text-body hover:border-brand-300'
                  }`}
                >
                  {s.name}
                </button>
              )
            })}
          </div>
        </div>

        {/* Work schedule */}
        <div>
          <label className="mb-1 block text-sm font-medium text-heading">{t('professionals.fields.schedule')}</label>
          <p className="mb-3 text-xs text-muted">{t('professionals.scheduleHint')}</p>
          <div className="space-y-2">
            {WEEK_ORDER.map((day) => {
              const w = schedule[day]
              return (
                <div key={day} className="flex items-center gap-3">
                  <span className="w-10 text-sm font-medium text-body">{weekdays[day]}</span>
                  {w ? (
                    <div className="flex items-center gap-2">
                      <select value={w[0]} onChange={(e) => setDay(day, 0, Number(e.target.value))} className="h-9 rounded-lg border border-themed bg-transparent px-2 text-sm text-body focus-ring">
                        {Array.from({ length: 15 }, (_, i) => i + 6).map((h) => <option key={h} value={h}>{String(h).padStart(2, '0')}:00</option>)}
                      </select>
                      <span className="text-muted">—</span>
                      <select value={w[1]} onChange={(e) => setDay(day, 1, Number(e.target.value))} className="h-9 rounded-lg border border-themed bg-transparent px-2 text-sm text-body focus-ring">
                        {Array.from({ length: 15 }, (_, i) => i + 8).map((h) => <option key={h} value={h}>{String(h).padStart(2, '0')}:00</option>)}
                      </select>
                    </div>
                  ) : (
                    <span className="text-sm text-muted">{t('professionals.dayOff')}</span>
                  )}
                  <button
                    type="button"
                    onClick={() => toggleDayOff(day)}
                    className="ml-auto rounded-md border border-themed px-2.5 py-1 text-xs font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800"
                  >
                    {w ? t('professionals.dayOff') : t('common.active')}
                  </button>
                </div>
              )
            })}
          </div>
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-sm text-body">
          <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} className="h-4 w-4 rounded border-themed accent-brand-500" />
          {t('professionals.fields.active')}
        </label>
      </div>
    </ModalBase>
  )
}
