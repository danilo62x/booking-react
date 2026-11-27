import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useBkStore } from '@/stores/bk'
import { serviceImage } from '@/data/mock'
import IconBase from '@/components/ui/IconBase'
import ProfessionalCard from '@/components/bk/ProfessionalCard'

const VALUES = ['value1', 'value2', 'value3'] as const
const VALUE_ICONS: Record<string, string> = { value1: 'star', value2: 'zap', value3: 'shield-check' }

export default function AboutPage() {
  const { t } = useTranslation()
  usePageTitle(t('about.title'))
  const professionals = useBkStore((s) => s.professionals).filter((p) => p.active)

  const stats = [
    { value: '10+', key: 'statsYears' },
    { value: '12k+', key: 'statsBookings' },
    { value: `${professionals.length}`, key: 'statsPros' },
    { value: '4.9', key: 'statsRating' },
  ]

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-themed">
        <div className="absolute inset-0 -z-10">
          <img src={serviceImage('about-hero', 1600, 700)} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-gray-950/70 to-gray-950/80" />
        </div>
        <div className="mx-auto max-w-7xl px-4 py-20 text-center sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-white sm:text-4xl">{t('about.title')}</h1>
          <p className="mx-auto mt-3 max-w-xl text-gray-200">{t('about.subtitle')}</p>
        </div>
      </section>

      {/* Mission */}
      <section className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold text-heading">{t('about.missionTitle')}</h2>
        <p className="mt-4 text-muted">{t('about.missionText')}</p>
      </section>

      {/* Stats */}
      <section className="surface-card border-y border-themed">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-10 sm:px-6 lg:grid-cols-4 lg:px-8">
          {stats.map((s) => (
            <div key={s.key} className="text-center">
              <p className="text-3xl font-bold text-brand-600 dark:text-brand-400">{s.value}</p>
              <p className="mt-1 text-sm text-muted">{t(`about.${s.key}`)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Values */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="text-center text-2xl font-bold text-heading">{t('about.valuesTitle')}</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {VALUES.map((v) => (
            <div key={v} className="rounded-2xl border border-themed p-6 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <IconBase name={VALUE_ICONS[v]} size={26} />
              </span>
              <h3 className="mt-4 font-semibold text-heading">{t(`about.${v}Title`)}</h3>
              <p className="mt-2 text-sm text-muted">{t(`about.${v}Text`)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Team */}
      <section className="surface-card border-y border-themed">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-heading">{t('about.teamTitle')}</h2>
            <p className="mt-2 text-muted">{t('about.teamSubtitle')}</p>
          </div>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {professionals.map((p) => (
              <ProfessionalCard key={p.id} professional={p} />
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
