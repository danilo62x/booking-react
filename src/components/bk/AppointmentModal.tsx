import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useBkStore } from '@/stores/bk'
import { useUiStore } from '@/stores/ui'
import { professionalsForService, ymd } from '@/data/query'
import type { Appointment, AppointmentStatus } from '@/data/types'
import ModalBase from '@/components/ui/ModalBase'

interface Props {
  open: boolean
  onClose: () => void
  /** existing appointment to edit, or null to create */
  appointment: Appointment | null
  /** prefill date (YYYY-MM-DD) when creating from a calendar cell */
  defaultDate?: string
}

const STATUSES: AppointmentStatus[] = ['pendente', 'confirmado', 'concluido', 'cancelado']

export default function AppointmentModal({ open, onClose, appointment, defaultDate }: Props) {
  const { t } = useTranslation()
  const services = useBkStore((s) => s.services)
  const professionals = useBkStore((s) => s.professionals)
  const clients = useBkStore((s) => s.clients)
  const createAppointment = useBkStore((s) => s.createAppointment)
  const updateAppointment = useBkStore((s) => s.updateAppointment)
  const notify = useUiStore((s) => s.notifySuccess)

  const [serviceId, setServiceId] = useState<number | ''>('')
  const [professionalId, setProfessionalId] = useState<number | ''>('')
  const [clientId, setClientId] = useState<number | ''>('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [status, setStatus] = useState<AppointmentStatus>('pendente')
  const [notes, setNotes] = useState('')

  useEffect(() => {
    if (!open) return
    if (appointment) {
      const d = new Date(appointment.datetime)
      setServiceId(appointment.serviceId)
      setProfessionalId(appointment.professionalId)
      setClientId(appointment.clientId)
      setDate(ymd(d))
      setTime(`${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`)
      setStatus(appointment.status)
      setNotes(appointment.notes)
    } else {
      setServiceId('')
      setProfessionalId('')
      setClientId('')
      setDate(defaultDate ?? ymd(new Date()))
      setTime('09:00')
      setStatus('pendente')
      setNotes('')
    }
  }, [open, appointment, defaultDate])

  const eligiblePros = serviceId ? professionalsForService(professionals, Number(serviceId)) : professionals

  function handleSubmit() {
    if (!serviceId || !professionalId || !clientId || !time) return
    const svc = services.find((s) => s.id === Number(serviceId))!
    const [h, mm] = time.split(':').map(Number)
    const dt = new Date(date)
    dt.setHours(h, mm, 0, 0)

    if (appointment) {
      updateAppointment(appointment.id, {
        serviceId: Number(serviceId),
        professionalId: Number(professionalId),
        clientId: Number(clientId),
        datetime: dt.toISOString(),
        duration: svc.duration,
        price: svc.price,
        status,
        notes,
      })
      notify(t('agenda.updated'))
    } else {
      createAppointment({
        serviceId: Number(serviceId),
        professionalId: Number(professionalId),
        clientId: Number(clientId),
        datetime: dt.toISOString(),
        duration: svc.duration,
        price: svc.price,
        status,
        notes,
      })
      notify(t('agenda.created'))
    }
    onClose()
  }

  const fieldCls = 'h-11 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body focus-ring'
  const valid = serviceId && professionalId && clientId && time

  return (
    <ModalBase
      open={open}
      onClose={onClose}
      title={appointment ? t('agenda.editTitle') : t('agenda.newTitle')}
      size="md"
      footer={(close) => (
        <>
          <button type="button" onClick={close} className="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
            {t('common.cancel')}
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!valid}
            className="rounded-lg bg-brand-500 px-5 py-2 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-40"
          >
            {t('common.save')}
          </button>
        </>
      )}
    >
      <div className="space-y-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-heading">{t('agenda.fields.service')}</label>
          <select value={serviceId} onChange={(e) => { setServiceId(Number(e.target.value)); setProfessionalId('') }} className={fieldCls}>
            <option value="">{t('agenda.errors.service')}</option>
            {services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-heading">{t('agenda.fields.professional')}</label>
            <select value={professionalId} onChange={(e) => setProfessionalId(Number(e.target.value))} className={fieldCls}>
              <option value="">{t('agenda.errors.professional')}</option>
              {eligiblePros.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-heading">{t('agenda.fields.client')}</label>
            <select value={clientId} onChange={(e) => setClientId(Number(e.target.value))} className={fieldCls}>
              <option value="">{t('agenda.selectClient')}</option>
              {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-heading">{t('agenda.fields.date')}</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={fieldCls} />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-heading">{t('agenda.fields.time')}</label>
            <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className={fieldCls} />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-heading">{t('agenda.fields.status')}</label>
            <select value={status} onChange={(e) => setStatus(e.target.value as AppointmentStatus)} className={fieldCls}>
              {STATUSES.map((s) => <option key={s} value={s}>{t(`appointmentStatuses.${s}`)}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-heading">{t('agenda.fields.notes')}</label>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className="w-full rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body focus-ring" />
        </div>
      </div>
    </ModalBase>
  )
}
