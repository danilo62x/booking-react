import { useEffect, useMemo } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useBkStore } from '@/stores/bk'
import { useBookingStore } from '@/stores/booking'
import { useUiStore } from '@/stores/ui'
import {
  generateSlots,
  professionalById,
  professionalsForService,
  serviceById,
  serviceBySlug,
} from '@/data/query'
import { formatCurrency, formatDate } from '@/lib/format'
import IconBase from '@/components/ui/IconBase'
import Avatar from '@/components/ui/Avatar'
import StepIndicator from '@/components/bk/StepIndicator'
import ProfessionalCard from '@/components/bk/ProfessionalCard'
import CalendarGrid from '@/components/bk/CalendarGrid'
import TimeSlotPicker from '@/components/bk/TimeSlotPicker'

const STEP_KEYS = [
  'booking.steps.service',
  'booking.steps.professional',
  'booking.steps.datetime',
  'booking.steps.details',
  'booking.steps.confirm',
]

export default function BookingPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  usePageTitle(t('booking.title'))
  const navigate = useNavigate()
  const [params] = useSearchParams()

  const services = useBkStore((s) => s.services)
  const professionals = useBkStore((s) => s.professionals)
  const appointments = useBkStore((s) => s.appointments)
  const createAppointment = useBkStore((s) => s.createAppointment)
  const addClient = useBkStore((s) => s.addClient)
  const notify = useUiStore((s) => s.notifySuccess)

  const {
    step, serviceId, professionalId, date, time, contact,
    setStep, next, back, setService, setProfessional, setDate, setTime, setContact, reset,
  } = useBookingStore()

  // Deep-link: /agendar?servico=<slug> preselects the service and skips to step 1.
  useEffect(() => {
    const slug = params.get('servico')
    if (slug) {
      const svc = serviceBySlug(services, slug)
      if (svc && svc.id !== serviceId) {
        setService(svc.id)
        setStep(1)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const service = serviceById(services, serviceId ?? -1) ?? null
  const eligiblePros = useMemo(
    () => (service ? professionalsForService(professionals, service.id) : []),
    [professionals, service]
  )

  // Effective professional: chosen one, or first eligible when "any".
  const effectivePro = useMemo(() => {
    if (professionalId != null) return professionalById(professionals, professionalId) ?? null
    return eligiblePros[0] ?? null
  }, [professionalId, professionals, eligiblePros])

  const slots = useMemo(() => {
    if (!service || !effectivePro || !date) return []
    return generateSlots(effectivePro, service, date, appointments)
  }, [service, effectivePro, date, appointments])

  const canNext = (() => {
    if (step === 0) return serviceId != null
    if (step === 1) return true // "any" is valid
    if (step === 2) return date != null && time != null
    if (step === 3) return contact.name && /.+@.+\..+/.test(contact.email) && contact.phone
    return true
  })()

  function handleConfirm() {
    if (!service || !effectivePro || !date || !time) return
    const client = addClient({ name: contact.name, email: contact.email, phone: contact.phone, notes: contact.notes })
    const [h, m] = time.split(':').map(Number)
    const dt = new Date(date)
    dt.setHours(h, m, 0, 0)
    createAppointment({
      serviceId: service.id,
      professionalId: effectivePro.id,
      clientId: client.id,
      datetime: dt.toISOString(),
      duration: service.duration,
      price: service.price,
      status: 'pendente',
      notes: contact.notes,
    })
    notify(t('booking.created'))
    next() // -> step 4 (success)
  }

  const inputCls =
    'h-11 w-full rounded-lg border border-themed bg-card-bg px-3.5 text-sm text-body focus-ring surface-card placeholder:text-muted'

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-bold text-heading sm:text-3xl">{t('booking.title')}</h1>
        <p className="mt-2 text-muted">{t('booking.subtitle')}</p>
      </div>

      {step < 4 && (
        <div className="mb-8">
          <StepIndicator steps={STEP_KEYS} current={step} onStep={setStep} />
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        {/* Main step content */}
        <div className="min-w-0">
          {/* Step 0 — service */}
          {step === 0 && (
            <div>
              <h2 className="mb-5 text-lg font-semibold text-heading">{t('booking.chooseService')}</h2>
              <div className="grid gap-5 sm:grid-cols-2">
                {services.filter((s) => s.active).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => { setService(s.id); next() }}
                    className={`surface-card flex items-center gap-4 rounded-2xl border p-4 text-left transition hover:border-brand-300 ${
                      serviceId === s.id ? 'border-brand-500 ring-1 ring-brand-500' : ''
                    }`}
                  >
                    <img src={s.photo} alt="" className="h-16 w-16 shrink-0 rounded-xl object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-heading">{s.name}</p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted">
                        <IconBase name="clock" size={13} /> {s.duration} {t('common.minutes')}
                      </p>
                      <p className="mt-1 text-sm font-semibold text-brand-600 dark:text-brand-400">{formatCurrency(s.price, lang)}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 1 — professional */}
          {step === 1 && service && (
            <div>
              <h2 className="mb-5 text-lg font-semibold text-heading">{t('booking.chooseProfessional')}</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setProfessional(null)}
                  className={`surface-card flex items-center gap-4 rounded-2xl border p-4 text-left transition hover:border-brand-300 ${
                    professionalId === null ? 'border-brand-500 ring-1 ring-brand-500' : ''
                  }`}
                >
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                    <IconBase name="users" size={24} />
                  </span>
                  <div className="min-w-0">
                    <p className="font-semibold text-heading">{t('booking.anyProfessional')}</p>
                    <p className="text-sm text-muted">{t('booking.anyProfessionalDesc')}</p>
                  </div>
                </button>
                {eligiblePros.map((p) => (
                  <ProfessionalCard
                    key={p.id}
                    professional={p}
                    selectable
                    selected={professionalId === p.id}
                    onSelect={(pp) => setProfessional(pp.id)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Step 2 — date & time */}
          {step === 2 && service && (
            <div className="grid gap-6 md:grid-cols-2">
              <div className="surface-card rounded-2xl border p-5">
                <h2 className="mb-4 text-lg font-semibold text-heading">{t('booking.chooseDate')}</h2>
                <CalendarGrid value={date} onSelect={setDate} minToday />
              </div>
              <div className="surface-card rounded-2xl border p-5">
                <h2 className="mb-4 text-lg font-semibold text-heading">{t('booking.chooseTime')}</h2>
                {date ? (
                  <TimeSlotPicker slots={slots} value={time} onSelect={setTime} />
                ) : (
                  <p className="py-10 text-center text-sm text-muted">{t('booking.selectDateFirst')}</p>
                )}
              </div>
            </div>
          )}

          {/* Step 3 — details */}
          {step === 3 && (
            <div className="surface-card max-w-xl rounded-2xl border p-6">
              <h2 className="mb-5 text-lg font-semibold text-heading">{t('booking.yourDetails')}</h2>
              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-heading">{t('booking.name')}</label>
                  <input value={contact.name} onChange={(e) => setContact({ name: e.target.value })} className={inputCls} placeholder="João Silva" />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-heading">{t('booking.email')}</label>
                    <input type="email" value={contact.email} onChange={(e) => setContact({ email: e.target.value })} className={inputCls} placeholder="joao@email.com" />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-heading">{t('booking.phone')}</label>
                    <input value={contact.phone} onChange={(e) => setContact({ phone: e.target.value })} className={inputCls} placeholder="+55 11 90000-0000" />
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-heading">{t('booking.notes')}</label>
                  <textarea
                    value={contact.notes}
                    onChange={(e) => setContact({ notes: e.target.value })}
                    rows={3}
                    placeholder={t('booking.notesPlaceholder')}
                    className="w-full rounded-lg border border-themed bg-card-bg px-3.5 py-2.5 text-sm text-body focus-ring surface-card placeholder:text-muted"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 4 — success */}
          {step === 4 && (
            <div className="surface-card mx-auto max-w-lg rounded-2xl border p-8 text-center">
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-success-50 text-success-500 dark:bg-success-500/15">
                <IconBase name="check-circle" size={32} />
              </span>
              <h2 className="mt-5 text-xl font-bold text-heading">{t('booking.successTitle')}</h2>
              <p className="mt-2 text-sm text-muted">{t('booking.successDesc')}</p>

              <div className="mt-6 rounded-xl border border-themed p-4 text-left text-sm">
                <SummaryRow label={t('booking.summaryService')} value={service?.name} />
                <SummaryRow label={t('booking.summaryProfessional')} value={effectivePro?.name} />
                <SummaryRow label={t('booking.summaryDate')} value={date ? formatDate(date, lang) : undefined} />
                <SummaryRow label={t('booking.summaryTime')} value={time ?? undefined} />
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <Link
                  to="/meus-agendamentos"
                  className="flex h-11 flex-1 items-center justify-center rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600"
                >
                  {t('booking.viewMyBookings')}
                </Link>
                <button
                  type="button"
                  onClick={() => { reset(); navigate('/agendar') }}
                  className="flex h-11 flex-1 items-center justify-center rounded-lg border border-themed text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
                >
                  {t('booking.bookAnother')}
                </button>
              </div>
            </div>
          )}

          {/* Navigation buttons */}
          {step < 4 && (
            <div className="mt-8 flex items-center justify-between">
              <button
                type="button"
                onClick={back}
                disabled={step === 0}
                className="flex h-11 items-center gap-2 rounded-lg border border-themed px-5 text-sm font-medium text-body transition hover:bg-gray-50 disabled:opacity-40 dark:hover:bg-gray-800"
              >
                <IconBase name="arrow-left" size={16} /> {t('common.back')}
              </button>
              {step === 3 ? (
                <button
                  type="button"
                  onClick={handleConfirm}
                  disabled={!canNext}
                  className="flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-40"
                >
                  <IconBase name="check" size={16} /> {t('booking.confirmButton')}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={next}
                  disabled={!canNext}
                  className="flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-40"
                >
                  {t('common.continue')} <IconBase name="arrow-right" size={16} />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Sidebar summary */}
        {step < 4 && (
          <aside className="lg:sticky lg:top-24 lg:h-fit">
            <div className="surface-card rounded-2xl border p-5">
              <h3 className="text-base font-semibold text-heading">{t('booking.summary')}</h3>
              <dl className="mt-4 space-y-3 text-sm">
                <SummaryRow label={t('booking.summaryService')} value={service?.name} />
                <SummaryRow
                  label={t('booking.summaryProfessional')}
                  value={professionalId === null && step >= 1 ? t('booking.anyProfessional') : effectivePro?.name}
                />
                <SummaryRow label={t('booking.summaryDate')} value={date ? formatDate(date, lang) : undefined} />
                <SummaryRow label={t('booking.summaryTime')} value={time ?? undefined} />
                {service && (
                  <SummaryRow label={t('booking.summaryDuration')} value={`${service.duration} ${t('common.minutes')}`} />
                )}
              </dl>
              {service && (
                <div className="mt-4 flex items-center justify-between border-t border-themed pt-4">
                  <span className="text-sm font-medium text-heading">{t('booking.summaryTotal')}</span>
                  <span className="text-lg font-bold text-brand-600 dark:text-brand-400">{formatCurrency(service.price, lang)}</span>
                </div>
              )}
              {effectivePro && (
                <div className="mt-4 flex items-center gap-2 border-t border-themed pt-4">
                  <Avatar src={effectivePro.avatar} name={effectivePro.name} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-heading">{effectivePro.name}</p>
                    <p className="truncate text-xs text-muted">{t(`specialties.${effectivePro.specialty}`)}</p>
                  </div>
                </div>
              )}
            </div>
          </aside>
        )}
      </div>
    </div>
  )
}

function SummaryRow({ label, value }: { label: string; value?: string }) {
  const { t } = useTranslation()
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-muted">{label}</dt>
      <dd className={`text-right font-medium ${value ? 'text-heading' : 'text-muted'}`}>
        {value || t('booking.notSelected')}
      </dd>
    </div>
  )
}
