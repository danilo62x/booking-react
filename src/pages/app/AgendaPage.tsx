import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useBkStore } from '@/stores/bk'
import { useUiStore } from '@/stores/ui'
import { appointmentsForDay, clientById, professionalById, serviceById, ymd } from '@/data/query'
import { formatTime } from '@/lib/format'
import type { Appointment } from '@/data/types'
import PageHeader from '@/components/app/PageHeader'
import IconBase from '@/components/ui/IconBase'
import AppointmentModal from '@/components/bk/AppointmentModal'

// Business hours rendered as the slot rail (08:00–20:00).
const HOURS = Array.from({ length: 13 }, (_, i) => i + 8)

function addDays(d: Date, n: number) {
  const out = new Date(d)
  out.setDate(out.getDate() + n)
  return out
}

export default function AgendaPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('agenda.title'))
  const lang = i18n.language
  const appointments = useBkStore((s) => s.appointments)
  const services = useBkStore((s) => s.services)
  const professionals = useBkStore((s) => s.professionals)
  const clients = useBkStore((s) => s.clients)
  const setStatus = useBkStore((s) => s.setStatus)
  const notify = useUiStore((s) => s.notifySuccess)

  const [view, setView] = useState<'day' | 'week'>('day')
  const [cursor, setCursor] = useState(() => new Date())
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Appointment | null>(null)
  const [createDate, setCreateDate] = useState<string | undefined>(undefined)

  const weekdays = t('calendar.weekdays', { returnObjects: true }) as string[]

  const weekDays = useMemo(() => {
    const start = new Date(cursor)
    const diff = (start.getDay() + 6) % 7 // Monday start
    start.setDate(start.getDate() - diff)
    return Array.from({ length: 7 }, (_, i) => addDays(start, i))
  }, [cursor])

  const openCreate = (date?: string) => {
    setEditing(null)
    setCreateDate(date)
    setModalOpen(true)
  }
  const openEdit = (a: Appointment) => {
    setEditing(a)
    setModalOpen(true)
  }

  const advance = (n: number) => setCursor((c) => addDays(c, view === 'day' ? n : n * 7))

  const confirm = (id: number) => { setStatus(id, 'confirmado'); notify(t('agenda.statusUpdated')) }
  const complete = (id: number) => { setStatus(id, 'concluido'); notify(t('agenda.statusUpdated')) }
  const cancel = (id: number) => { setStatus(id, 'cancelado'); notify(t('agenda.statusUpdated')) }

  const AppointmentBlock = ({ a }: { a: Appointment }) => {
    const svc = serviceById(services, a.serviceId)
    const pro = professionalById(professionals, a.professionalId)
    const client = clientById(clients, a.clientId)
    return (
      <button
        type="button"
        onClick={() => openEdit(a)}
        className={`w-full rounded-lg border-l-4 p-2.5 text-left text-xs transition hover:shadow-theme-sm ${
          a.status === 'cancelado'
            ? 'border-error-400 bg-error-50 opacity-60 dark:bg-error-500/10'
            : a.status === 'concluido'
              ? 'border-success-400 bg-success-50 dark:bg-success-500/10'
              : a.status === 'confirmado'
                ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/10'
                : 'border-warning-400 bg-warning-50 dark:bg-warning-500/10'
        }`}
      >
        <p className="font-semibold text-heading">{formatTime(a.datetime, lang)} · {svc?.name}</p>
        <p className="mt-0.5 truncate text-muted">{client?.name} — {pro?.name}</p>
      </button>
    )
  }

  return (
    <>
      <PageHeader
        title={t('agenda.title')}
        subtitle={t('agenda.subtitle')}
        action={
          <button
            type="button"
            onClick={() => openCreate(ymd(cursor))}
            className="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="plus" size={16} /> {t('agenda.new')}
          </button>
        }
      />

      {/* Toolbar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => advance(-1)} className="flex h-9 w-9 items-center justify-center rounded-lg border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800">
            <IconBase name="chevron-left" size={16} />
          </button>
          <button type="button" onClick={() => setCursor(new Date())} className="h-9 rounded-lg border border-themed px-3 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
            {t('agenda.today')}
          </button>
          <button type="button" onClick={() => advance(1)} className="flex h-9 w-9 items-center justify-center rounded-lg border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800">
            <IconBase name="chevron-right" size={16} />
          </button>
          <span className="ml-2 text-sm font-medium text-heading">
            {view === 'day'
              ? cursor.toLocaleDateString(lang, { weekday: 'long', day: 'numeric', month: 'long' })
              : `${weekDays[0].toLocaleDateString(lang, { day: 'numeric', month: 'short' })} – ${weekDays[6].toLocaleDateString(lang, { day: 'numeric', month: 'short' })}`}
          </span>
        </div>
        <div className="flex items-center rounded-lg border border-themed p-1">
          <button type="button" onClick={() => setView('day')} className={`flex h-8 items-center gap-1.5 rounded-md px-3 text-sm font-medium ${view === 'day' ? 'bg-brand-500 text-white' : 'text-body'}`}>
            <IconBase name="calendar" size={15} /> {t('agenda.dayView')}
          </button>
          <button type="button" onClick={() => setView('week')} className={`flex h-8 items-center gap-1.5 rounded-md px-3 text-sm font-medium ${view === 'week' ? 'bg-brand-500 text-white' : 'text-body'}`}>
            <IconBase name="grid" size={15} /> {t('agenda.weekView')}
          </button>
        </div>
      </div>

      {view === 'day' ? (
        <DayView
          dayKey={ymd(cursor)}
          appointments={appointmentsForDay(appointments, ymd(cursor))}
          onCreate={openCreate}
          renderBlock={(a) => <AppointmentBlock a={a} />}
          onConfirm={confirm}
          onComplete={complete}
          onCancel={cancel}
        />
      ) : (
        <div className="surface-card overflow-x-auto rounded-2xl border">
          <div className="grid min-w-[760px] grid-cols-7">
            {weekDays.map((d, i) => {
              const key = ymd(d)
              const dayAppts = appointmentsForDay(appointments, key)
              const isToday = key === ymd(new Date())
              return (
                <div key={key} className="border-r border-themed last:border-r-0">
                  <button
                    type="button"
                    onClick={() => openCreate(key)}
                    className={`w-full border-b border-themed px-2 py-3 text-center transition hover:bg-gray-50 dark:hover:bg-white/5 ${isToday ? 'bg-brand-50 dark:bg-brand-500/10' : ''}`}
                  >
                    <p className="text-xs font-medium text-muted">{weekdays[d.getDay()]}</p>
                    <p className={`text-lg font-bold ${isToday ? 'text-brand-600 dark:text-brand-400' : 'text-heading'}`}>{d.getDate()}</p>
                  </button>
                  <div className="min-h-[320px] space-y-1.5 p-2">
                    {dayAppts.length === 0 ? (
                      <p className="pt-6 text-center text-xs text-muted">—</p>
                    ) : (
                      dayAppts.map((a) => <AppointmentBlock key={a.id} a={a} />)
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      <AppointmentModal open={modalOpen} onClose={() => setModalOpen(false)} appointment={editing} defaultDate={createDate} />
    </>
  )
}

interface DayViewProps {
  dayKey: string
  appointments: Appointment[]
  onCreate: (date: string) => void
  renderBlock: (a: Appointment) => React.ReactNode
  onConfirm: (id: number) => void
  onComplete: (id: number) => void
  onCancel: (id: number) => void
}

function DayView({ dayKey, appointments, onCreate, renderBlock, onConfirm, onComplete, onCancel }: DayViewProps) {
  const { t } = useTranslation()

  const byHour = useMemo(() => {
    const map = new Map<number, Appointment[]>()
    for (const a of appointments) {
      const h = new Date(a.datetime).getHours()
      const arr = map.get(h) ?? []
      arr.push(a)
      map.set(h, arr)
    }
    return map
  }, [appointments])

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
      {/* Hour rail */}
      <div className="surface-card overflow-hidden rounded-2xl border">
        {HOURS.map((h) => (
          <div key={h} className="flex items-start gap-3 border-b border-themed px-4 py-3 last:border-0">
            <span className="w-12 shrink-0 pt-0.5 text-xs font-medium text-muted">{String(h).padStart(2, '0')}:00</span>
            <div className="flex-1 space-y-1.5">
              {(byHour.get(h) ?? []).length === 0 ? (
                <button
                  type="button"
                  onClick={() => onCreate(dayKey)}
                  className="flex h-8 w-full items-center rounded-lg border border-dashed border-themed px-2 text-xs text-muted transition hover:border-brand-300 hover:text-brand-600"
                >
                  <IconBase name="plus" size={13} /> <span className="ml-1">{t('agenda.new')}</span>
                </button>
              ) : (
                (byHour.get(h) ?? []).map((a) => renderBlock(a))
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Day list with actions */}
      <div className="surface-card rounded-2xl border p-5">
        <h3 className="text-base font-semibold text-heading">{t('dashboard.upcomingTitle')}</h3>
        <div className="mt-4 space-y-3">
          {appointments.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted">{t('agenda.empty')}</p>
          ) : (
            appointments.map((a) => (
              <div key={a.id} className="rounded-xl border border-themed p-3">
                {renderBlock(a)}
                {a.status !== 'cancelado' && a.status !== 'concluido' && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {a.status === 'pendente' && (
                      <button type="button" onClick={() => onConfirm(a.id)} className="rounded-md bg-brand-500 px-2.5 py-1 text-xs font-medium text-white hover:bg-brand-600">
                        {t('agenda.confirm')}
                      </button>
                    )}
                    <button type="button" onClick={() => onComplete(a.id)} className="rounded-md border border-success-300 px-2.5 py-1 text-xs font-medium text-success-600 hover:bg-success-50 dark:hover:bg-success-500/10">
                      {t('agenda.complete')}
                    </button>
                    <button type="button" onClick={() => onCancel(a.id)} className="rounded-md border border-error-300 px-2.5 py-1 text-xs font-medium text-error-600 hover:bg-error-50 dark:hover:bg-error-500/10">
                      {t('agenda.cancel')}
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
