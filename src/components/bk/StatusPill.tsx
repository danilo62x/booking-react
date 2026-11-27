import { useTranslation } from 'react-i18next'
import Badge from '@/components/ui/Badge'
import type { AppointmentStatus } from '@/data/types'

const COLOR: Record<AppointmentStatus, 'warning' | 'brand' | 'success' | 'error'> = {
  pendente: 'warning',
  confirmado: 'brand',
  concluido: 'success',
  cancelado: 'error',
}

export default function StatusPill({ status }: { status: AppointmentStatus }) {
  const { t } = useTranslation()
  return (
    <Badge color={COLOR[status]} dot>
      {t(`appointmentStatuses.${status}`)}
    </Badge>
  )
}
