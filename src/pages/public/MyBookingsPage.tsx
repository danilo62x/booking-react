import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useBkStore } from '@/stores/bk'
import { useBookingStore } from '@/stores/booking'
import { useUiStore } from '@/stores/ui'
import { pastAppointments, upcomingAppointments } from '@/data/query'
import IconBase from '@/components/ui/IconBase'
import EmptyState from '@/components/ui/EmptyState'
import AppointmentCard from '@/components/bk/AppointmentCard'

export default function MyBookingsPage() {
  const { t } = useTranslation()
  usePageTitle(t('myBookings.title'))
  const appointments = useBkStore((s) => s.appointments)
  const clients = useBkStore((s) => s.clients)
  const setStatus = useBkStore((s) => s.setStatus)
  const notify = useUiStore((s) => s.notifySuccess)
  const contactEmail = useBookingStore((s) => s.contact.email)

  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming')

  // Demo: scope to the customer identified by the last booking email when set,
  // otherwise show every appointment so the screen is never empty.
  const myAppointments = useMemo(() => {
    if (!contactEmail) return appointments
    const myIds = new Set(clients.filter((c) => c.email === contactEmail).map((c) => c.id))
    const scoped = appointments.filter((a) => myIds.has(a.clientId))
    return scoped.length ? scoped : appointments
  }, [appointments, clients, contactEmail])

  const upcoming = useMemo(() => upcomingAppointments(myAppointments), [myAppointments])
  const past = useMemo(() => pastAppointments(myAppointments), [myAppointments])

  const cancel = (id: number) => {
    setStatus(id, 'cancelado')
    notify(t('myBookings.canceled'))
  }

  const list = tab === 'upcoming' ? upcoming : past

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-heading sm:text-3xl">{t('myBookings.title')}</h1>
          <p className="mt-2 text-muted">{t('myBookings.subtitle')}</p>
        </div>
        <Link
          to="/agendar"
          className="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          <IconBase name="plus" size={16} /> {t('myBookings.bookNow')}
        </Link>
      </div>

      {/* Tabs */}
      <div className="mt-8 flex gap-1 border-b border-themed">
        {(['upcoming', 'past'] as const).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`-mb-px border-b-2 px-4 py-2.5 text-sm font-medium transition ${
              tab === key
                ? 'border-brand-500 text-brand-600 dark:text-brand-400'
                : 'border-transparent text-muted hover:text-body'
            }`}
          >
            {t(`myBookings.${key}`)}
          </button>
        ))}
      </div>

      <div className="mt-6 space-y-4">
        {list.length === 0 ? (
          tab === 'upcoming' ? (
            <EmptyState
              icon="calendar"
              title={t('myBookings.emptyUpcoming')}
              description={t('myBookings.emptyUpcomingDesc')}
              action={
                <Link to="/agendar" className="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white hover:bg-brand-600">
                  <IconBase name="plus" size={16} /> {t('myBookings.bookNow')}
                </Link>
              }
            />
          ) : (
            <EmptyState icon="clock" title={t('myBookings.emptyPast')} />
          )
        ) : (
          list.map((a) => (
            <AppointmentCard
              key={a.id}
              appointment={a}
              actions={
                tab === 'upcoming' && a.status !== 'cancelado' ? (
                  <>
                    <Link
                      to="/agendar"
                      title={t('myBookings.rescheduleHint')}
                      className="flex h-9 items-center gap-1.5 rounded-lg border border-themed px-3 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
                    >
                      <IconBase name="refresh-cw" size={15} /> {t('myBookings.reschedule')}
                    </Link>
                    <button
                      type="button"
                      onClick={() => cancel(a.id)}
                      className="flex h-9 items-center gap-1.5 rounded-lg border border-error-300 px-3 text-sm font-medium text-error-600 transition hover:bg-error-50 dark:hover:bg-error-500/10"
                    >
                      <IconBase name="x" size={15} /> {t('myBookings.cancel')}
                    </button>
                  </>
                ) : null
              }
            />
          ))
        )}
      </div>
    </div>
  )
}
