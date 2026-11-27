import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useBkStore } from '@/stores/bk'
import { serviceImage } from '@/data/mock'
import IconBase from '@/components/ui/IconBase'
import ServiceCard from '@/components/bk/ServiceCard'
import ProfessionalCard from '@/components/bk/ProfessionalCard'

const HOW_STEPS = ['step1', 'step2', 'step3'] as const
const HOW_ICONS: Record<string, string> = { step1: 'tag', step2: 'calendar', step3: 'check-circle' }

export default function HomePage() {
  const { t } = useTranslation()
  usePageTitle()
  const services = useBkStore((s) => s.services)
  const professionals = useBkStore((s) => s.professionals)

  const featured = services.filter((s) => s.active).slice(0, 6)
  const team = professionals.filter((p) => p.active).slice(0, 4)

  const stats = [
    { value: '12k+', key: 'statsBookings' },
    { value: '4.8k+', key: 'statsClients' },
    { value: `${professionals.length}`, key: 'statsPros' },
    { value: '4.9', key: 'statsRating' },
  ]

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <img src={serviceImage('hero-salon', 1600, 900)} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-gray-950/75 via-gray-950/60 to-gray-950/80" />
        </div>
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-sm font-medium text-white backdrop-blur">
              <IconBase name="zap" size={14} /> {t('home.heroBadge')}
            </span>
            <h1 className="mt-5 text-4xl font-bold leading-tight text-white sm:text-5xl">{t('home.heroTitle')}</h1>
            <p className="mt-4 text-lg text-gray-200">{t('home.heroSubtitle')}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/agendar"
                className="inline-flex h-12 items-center gap-2 rounded-xl bg-brand-500 px-7 text-sm font-semibold text-white transition hover:bg-brand-600"
              >
                <IconBase name="calendar" size={18} /> {t('home.heroBook')}
              </Link>
              <Link
                to="/servicos"
                className="inline-flex h-12 items-center gap-2 rounded-xl bg-white/10 px-7 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
              >
                {t('home.heroServices')}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-b border-themed surface-card">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-10 sm:px-6 lg:grid-cols-4 lg:px-8">
          {stats.map((s) => (
            <div key={s.key} className="text-center">
              <p className="text-3xl font-bold text-brand-600 dark:text-brand-400">{s.value}</p>
              <p className="mt-1 text-sm text-muted">{t(`home.${s.key}`)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured services */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold text-heading sm:text-3xl">{t('home.servicesTitle')}</h2>
            <p className="mt-2 text-muted">{t('home.servicesSubtitle')}</p>
          </div>
          <Link to="/servicos" className="hidden items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-700 sm:flex">
            {t('common.viewAll')} <IconBase name="arrow-right" size={16} />
          </Link>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((s) => (
            <ServiceCard key={s.id} service={s} />
          ))}
        </div>
      </section>

      {/* Professionals */}
      <section className="surface-card border-y border-themed">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-heading sm:text-3xl">{t('home.professionalsTitle')}</h2>
            <p className="mt-2 text-muted">{t('home.professionalsSubtitle')}</p>
          </div>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {team.map((p) => (
              <ProfessionalCard key={p.id} professional={p} />
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-heading sm:text-3xl">{t('home.howTitle')}</h2>
          <p className="mt-2 text-muted">{t('home.howSubtitle')}</p>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {HOW_STEPS.map((step, i) => (
            <div key={step} className="relative rounded-2xl border border-themed p-6 text-center">
              <span className="absolute -top-4 left-1/2 -translate-x-1/2 flex h-8 w-8 items-center justify-center rounded-full bg-brand-500 text-sm font-bold text-white">
                {i + 1}
              </span>
              <span className="mx-auto mt-2 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <IconBase name={HOW_ICONS[step]} size={26} />
              </span>
              <h3 className="mt-4 font-semibold text-heading">{t(`home.${step}Title`)}</h3>
              <p className="mt-2 text-sm text-muted">{t(`home.${step}Text`)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Info: hours & address */}
      <section className="surface-card border-y border-themed">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <h2 className="text-2xl font-bold text-heading">{t('home.infoTitle')}</h2>
            <ul className="mt-5 space-y-4">
              {[
                { icon: 'map-pin', key: 'address' },
                { icon: 'clock', key: 'hours' },
                { icon: 'phone', key: 'phone' },
              ].map((i) => (
                <li key={i.key} className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                    <IconBase name={i.icon} size={18} />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-heading">{t(`contact.${i.key}`)}</p>
                    <p className="text-sm text-muted">{t(`contact.${i.key}Value`)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div className="overflow-hidden rounded-2xl border border-themed">
            <img src={serviceImage('map-area', 800, 500)} alt="" className="h-full max-h-72 w-full object-cover" />
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-brand-500 px-6 py-14 text-center sm:px-12">
          <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10" />
          <div className="absolute -bottom-20 -left-10 h-64 w-64 rounded-full bg-white/10" />
          <h2 className="relative text-2xl font-bold text-white sm:text-3xl">{t('home.ctaTitle')}</h2>
          <p className="relative mx-auto mt-3 max-w-xl text-brand-50">{t('home.ctaSubtitle')}</p>
          <Link
            to="/agendar"
            className="relative mt-8 inline-flex h-12 items-center gap-2 rounded-xl bg-white px-7 text-sm font-semibold text-brand-600 transition hover:bg-brand-50"
          >
            <IconBase name="calendar" size={18} /> {t('home.ctaButton')}
          </Link>
        </div>
      </section>
    </>
  )
}
