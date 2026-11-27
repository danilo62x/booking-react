import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useBkStore } from '@/stores/bk'
import { CATEGORIES, searchServices } from '@/data/query'
import type { ServiceCategory } from '@/data/types'
import IconBase from '@/components/ui/IconBase'
import EmptyState from '@/components/ui/EmptyState'
import ServiceCard from '@/components/bk/ServiceCard'

export default function ServicesPage() {
  const { t } = useTranslation()
  usePageTitle(t('services.title'))
  const services = useBkStore((s) => s.services)

  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<ServiceCategory | ''>('')

  const filtered = useMemo(() => {
    let out = services.filter((s) => s.active)
    if (category) out = out.filter((s) => s.category === category)
    out = searchServices(out, query)
    return out
  }, [services, category, query])

  // Group filtered by category for display.
  const grouped = useMemo(() => {
    const map = new Map<ServiceCategory, typeof filtered>()
    for (const s of filtered) {
      const arr = map.get(s.category) ?? []
      arr.push(s)
      map.set(s.category, arr)
    }
    return map
  }, [filtered])

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-heading sm:text-3xl">{t('services.title')}</h1>
        <p className="mt-2 text-muted">{t('services.subtitle')}</p>
      </div>

      {/* Search + category filter */}
      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
            <IconBase name="search" size={18} />
          </span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('services.searchPlaceholder')}
            className="h-11 w-full rounded-lg border border-themed bg-card-bg pl-10 pr-3 text-sm text-body focus-ring surface-card"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCategory('')}
            className={`h-10 rounded-lg border px-4 text-sm font-medium transition ${
              category === '' ? 'border-brand-500 bg-brand-500 text-white' : 'border-themed text-body hover:border-brand-300'
            }`}
          >
            {t('common.all')}
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`h-10 rounded-lg border px-4 text-sm font-medium transition ${
                category === c ? 'border-brand-500 bg-brand-500 text-white' : 'border-themed text-body hover:border-brand-300'
              }`}
            >
              {t(`categories.${c}`)}
            </button>
          ))}
        </div>
      </div>

      {/* Results grouped by category */}
      {filtered.length === 0 ? (
        <div className="mt-12">
          <EmptyState icon="tag" title={t('services.empty')} />
        </div>
      ) : (
        <div className="mt-10 space-y-12">
          {[...grouped.entries()].map(([cat, items]) => (
            <div key={cat}>
              <h2 className="mb-5 text-lg font-semibold text-heading">{t(`categories.${cat}`)}</h2>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((s) => (
                  <ServiceCard key={s.id} service={s} />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
