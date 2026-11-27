import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { ApexOptions } from 'apexcharts'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useBkStore } from '@/stores/bk'
import { REVENUE_SERIES } from '@/data/mock'
import {
  computeMetrics,
  countByService,
  professionalById,
  serviceById,
  upcomingAppointments,
  clientById,
} from '@/data/query'
import { formatCurrency, formatDateTime } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import StatsCard from '@/components/ui/StatsCard'
import ApexChart from '@/components/ui/ApexChart'
import Avatar from '@/components/ui/Avatar'
import StatusPill from '@/components/bk/StatusPill'

export default function DashboardPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('dashboard.title'))
  const lang = i18n.language
  const user = useAuthStore((s) => s.user)
  const appointments = useBkStore((s) => s.appointments)
  const services = useBkStore((s) => s.services)
  const professionals = useBkStore((s) => s.professionals)
  const clients = useBkStore((s) => s.clients)

  const m = computeMetrics(appointments, professionals)
  const top = countByService(appointments, services)
  const upcoming = upcomingAppointments(appointments, 5)

  const trendOptions: ApexOptions = {
    chart: { type: 'line', stacked: false },
    xaxis: { categories: REVENUE_SERIES.categories },
    yaxis: [
      { seriesName: t('dashboard.legendAppointments'), labels: { formatter: (v) => `${Math.round(v)}` } },
      { opposite: true, seriesName: t('dashboard.legendRevenue'), labels: { formatter: (v) => `${Math.round(v)}` } },
    ],
    stroke: { curve: 'smooth', width: [0, 3] },
    plotOptions: { bar: { borderRadius: 4, columnWidth: '45%' } },
    legend: { show: true, position: 'top' },
    colors: ['#465fff', '#12b76a'],
  }

  const serviceDonut: ApexOptions = {
    labels: top.map((x) => x.service.name),
    legend: { position: 'bottom' },
    dataLabels: { enabled: true },
    plotOptions: { pie: { donut: { size: '62%' } } },
  }

  return (
    <>
      <PageHeader title={t('dashboard.title')} subtitle={t('dashboard.welcome', { name: user?.name ?? '' })} />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard title={t('dashboard.kpis.today')} value={m.today} icon="calendar" accent="brand" trend="up" trendValue="8%" />
        <StatsCard title={t('dashboard.kpis.week')} value={m.week} icon="activity" accent="info" trend="up" trendValue="12%" />
        <StatsCard title={t('dashboard.kpis.revenue')} value={formatCurrency(m.revenue, lang)} icon="dollar" accent="success" trend="up" trendValue="6%" />
        <StatsCard title={t('dashboard.kpis.occupancy')} value={`${m.occupancy}%`} icon="trending-up" accent="warning" />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="surface-card rounded-2xl border p-5 xl:col-span-2">
          <h3 className="text-base font-semibold text-heading">{t('dashboard.trendTitle')}</h3>
          <div className="mt-4">
            <ApexChart
              type="line"
              height={300}
              series={[
                { name: t('dashboard.legendAppointments'), type: 'column', data: REVENUE_SERIES.appointments },
                { name: t('dashboard.legendRevenue'), type: 'line', data: REVENUE_SERIES.revenue },
              ]}
              options={trendOptions}
            />
          </div>
        </div>

        <div className="surface-card rounded-2xl border p-5">
          <h3 className="text-base font-semibold text-heading">{t('dashboard.byServiceTitle')}</h3>
          <div className="mt-4">
            <ApexChart type="donut" height={300} series={top.map((x) => x.count)} options={serviceDonut} />
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        {/* Upcoming */}
        <div className="surface-card rounded-2xl border p-5 xl:col-span-2">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-heading">{t('dashboard.upcomingTitle')}</h3>
            <Link to="/app/agenda" className="text-sm font-medium text-brand-600 hover:text-brand-700">{t('common.viewAll')}</Link>
          </div>
          {upcoming.length === 0 ? (
            <p className="mt-6 text-center text-sm text-muted">{t('dashboard.noUpcoming')}</p>
          ) : (
            <ul className="mt-4 divide-y divide-themed">
              {upcoming.map((a) => {
                const svc = serviceById(services, a.serviceId)
                const pro = professionalById(professionals, a.professionalId)
                const client = clientById(clients, a.clientId)
                return (
                  <li key={a.id} className="flex items-center gap-3 py-3">
                    <Avatar src={pro?.avatar} name={pro?.name} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-heading">{svc?.name}</p>
                      <p className="truncate text-xs text-muted">{client?.name} · {formatDateTime(a.datetime, lang)}</p>
                    </div>
                    <StatusPill status={a.status} />
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        {/* Top services */}
        <div className="surface-card rounded-2xl border p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-heading">{t('dashboard.topServicesTitle')}</h3>
            <Link to="/app/servicos" className="text-sm font-medium text-brand-600 hover:text-brand-700">{t('common.viewAll')}</Link>
          </div>
          <ul className="mt-4 space-y-3">
            {top.map((x, i) => (
              <li key={x.service.id} className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-sm font-bold text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-heading">{x.service.name}</p>
                  <p className="text-xs text-muted">{x.count} {t('dashboard.bookingsLabel')}</p>
                </div>
                <span className="text-sm font-semibold text-brand-600 dark:text-brand-400">{formatCurrency(x.service.price, lang)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  )
}
