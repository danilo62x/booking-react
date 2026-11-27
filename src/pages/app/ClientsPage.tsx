import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { ColumnDef } from '@tanstack/react-table'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useBkStore } from '@/stores/bk'
import { appointmentsForClient, serviceById } from '@/data/query'
import { formatCurrency, formatDate, formatDateTime } from '@/lib/format'
import type { Client } from '@/data/types'
import PageHeader from '@/components/app/PageHeader'
import DataTable from '@/components/ui/DataTable'
import IconBase from '@/components/ui/IconBase'
import Avatar from '@/components/ui/Avatar'
import ModalBase from '@/components/ui/ModalBase'
import StatusPill from '@/components/bk/StatusPill'

export default function ClientsPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('clients.title'))
  const lang = i18n.language
  const clients = useBkStore((s) => s.clients)
  const appointments = useBkStore((s) => s.appointments)
  const services = useBkStore((s) => s.services)

  const [detail, setDetail] = useState<Client | null>(null)

  const apptCount = (id: number) => appointments.filter((a) => a.clientId === id).length

  const columns = useMemo<ColumnDef<Client, any>[]>(
    () => [
      {
        accessorKey: 'name',
        header: t('clients.columns.client'),
        cell: ({ row }) => {
          const c = row.original
          return (
            <div className="flex items-center gap-3">
              <Avatar src={c.avatar} name={c.name} size="sm" />
              <p className="font-medium text-heading">{c.name}</p>
            </div>
          )
        },
      },
      {
        id: 'contact',
        header: t('clients.columns.contact'),
        cell: ({ row }) => (
          <div className="text-xs text-muted">
            <p>{row.original.email}</p>
            <p>{row.original.phone}</p>
          </div>
        ),
      },
      {
        accessorKey: 'since',
        header: t('clients.columns.since'),
        cell: ({ row }) => <span className="text-muted">{formatDate(row.original.since, lang)}</span>,
      },
      {
        id: 'appointments',
        header: t('clients.columns.appointments'),
        cell: ({ row }) => <span className="font-medium text-heading">{apptCount(row.original.id)}</span>,
      },
      {
        id: 'actions',
        header: '',
        cell: ({ row }) => (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setDetail(row.original)}
              className="flex items-center gap-1.5 rounded-lg border border-themed px-3 py-1.5 text-xs font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              <IconBase name="eye" size={14} /> {t('clients.view')}
            </button>
          </div>
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t, lang, appointments]
  )

  const history = detail ? appointmentsForClient(appointments, detail.id) : []
  const totalSpent = history
    .filter((a) => a.status === 'concluido')
    .reduce((s, a) => s + a.price, 0)

  return (
    <>
      <PageHeader title={t('clients.title')} subtitle={t('clients.subtitle')} />

      <DataTable columns={columns} data={clients} pageSize={8} />

      <ModalBase open={detail !== null} onClose={() => setDetail(null)} title={t('clients.detailTitle')} size="md">
        {detail && (
          <div className="space-y-5">
            <div className="flex items-center gap-4">
              <Avatar src={detail.avatar} name={detail.name} size="lg" />
              <div>
                <p className="text-lg font-semibold text-heading">{detail.name}</p>
                <p className="text-sm text-muted">{t('clients.since')} {formatDate(detail.since, lang)}</p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-themed p-3">
                <p className="text-xs text-muted">{t('clients.contact')}</p>
                <p className="mt-1 text-sm text-body">{detail.email}</p>
                <p className="text-sm text-body">{detail.phone}</p>
              </div>
              <div className="rounded-xl border border-themed p-3">
                <p className="text-xs text-muted">{t('clients.totalSpent')}</p>
                <p className="mt-1 text-lg font-bold text-brand-600 dark:text-brand-400">{formatCurrency(totalSpent, lang)}</p>
              </div>
            </div>

            {detail.notes && (
              <div className="rounded-xl border border-themed p-3">
                <p className="text-xs text-muted">{t('clients.notes')}</p>
                <p className="mt-1 text-sm text-body">{detail.notes}</p>
              </div>
            )}

            <div>
              <p className="mb-2 text-sm font-semibold text-heading">{t('clients.history')}</p>
              {history.length === 0 ? (
                <p className="py-4 text-center text-sm text-muted">{t('clients.noHistory')}</p>
              ) : (
                <ul className="max-h-56 space-y-2 overflow-y-auto">
                  {history.map((a) => {
                    const svc = serviceById(services, a.serviceId)
                    return (
                      <li key={a.id} className="flex items-center justify-between gap-2 rounded-lg border border-themed p-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-heading">{svc?.name}</p>
                          <p className="text-xs text-muted">{formatDateTime(a.datetime, lang)}</p>
                        </div>
                        <StatusPill status={a.status} />
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          </div>
        )}
      </ModalBase>
    </>
  )
}
