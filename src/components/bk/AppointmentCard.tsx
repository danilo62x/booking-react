import { useTranslation } from 'react-i18next'
import { useBkStore } from '@/stores/bk'
import { professionalById, serviceById } from '@/data/query'
import { formatDate, formatTime } from '@/lib/format'
import type { Appointment } from '@/data/types'
import Avatar from '@/components/ui/Avatar'
import IconBase from '@/components/ui/IconBase'
import StatusPill from './StatusPill'

interface Props {
  appointment: Appointment
  /** action buttons rendered in the footer */
  actions?: React.ReactNode
}

export default function AppointmentCard({ appointment: a, actions }: Props) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const services = useBkStore((s) => s.services)
  const professionals = useBkStore((s) => s.professionals)

  const service = serviceById(services, a.serviceId)
  const pro = professionalById(professionals, a.professionalId)
  const start = new Date(a.datetime)

  return (
    <div className="surface-card rounded-2xl border p-4">
      <div className="flex items-start gap-4">
        <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
          <span className="text-[11px] font-medium uppercase">{start.toLocaleDateString(lang, { month: 'short' })}</span>
          <span className="text-lg font-bold leading-none">{start.getDate()}</span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="font-semibold text-heading">{service?.name}</p>
            <StatusPill status={a.status} />
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
            <span className="inline-flex items-center gap-1.5">
              <IconBase name="clock" size={15} /> {formatDate(a.datetime, lang)} · {formatTime(a.datetime, lang)}
            </span>
          </div>
          {pro && (
            <div className="mt-3 flex items-center gap-2">
              <Avatar src={pro.avatar} name={pro.name} size="xs" />
              <span className="text-sm text-body">{pro.name}</span>
            </div>
          )}
        </div>
      </div>
      {actions && <div className="mt-4 flex flex-wrap gap-2 border-t border-themed pt-3">{actions}</div>}
    </div>
  )
}
