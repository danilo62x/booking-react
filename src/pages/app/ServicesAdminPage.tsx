import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { ColumnDef } from '@tanstack/react-table'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useBkStore } from '@/stores/bk'
import { useUiStore } from '@/stores/ui'
import { CATEGORIES } from '@/data/query'
import type { Service, ServiceCategory } from '@/data/types'
import { formatCurrency } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import DataTable from '@/components/ui/DataTable'
import IconBase from '@/components/ui/IconBase'
import Badge from '@/components/ui/Badge'
import SwitchToggle from '@/components/ui/SwitchToggle'
import ServiceModal from '@/components/bk/ServiceModal'

export default function ServicesAdminPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('servicesAdmin.title'))
  const lang = i18n.language
  const services = useBkStore((s) => s.services)
  const toggleActive = useBkStore((s) => s.toggleServiceActive)
  const removeService = useBkStore((s) => s.removeService)
  const notify = useUiStore((s) => s.notifySuccess)

  const [category, setCategory] = useState<ServiceCategory | ''>('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Service | null>(null)

  const rows = useMemo(
    () => (category ? services.filter((s) => s.category === category) : services),
    [services, category]
  )

  const columns = useMemo<ColumnDef<Service, any>[]>(
    () => [
      {
        accessorKey: 'name',
        header: t('servicesAdmin.columns.service'),
        cell: ({ row }) => {
          const s = row.original
          return (
            <div className="flex items-center gap-3">
              <img src={s.photo} alt="" className="h-11 w-11 shrink-0 rounded-lg object-cover" />
              <p className="font-medium text-heading">{s.name}</p>
            </div>
          )
        },
      },
      {
        accessorKey: 'category',
        header: t('servicesAdmin.columns.category'),
        cell: ({ row }) => <Badge color="gray">{t(`categories.${row.original.category}`)}</Badge>,
      },
      {
        accessorKey: 'duration',
        header: t('servicesAdmin.columns.duration'),
        cell: ({ row }) => <span className="text-muted">{row.original.duration} {t('common.minutes')}</span>,
      },
      {
        accessorKey: 'price',
        header: t('servicesAdmin.columns.price'),
        cell: ({ row }) => <span className="font-semibold text-heading">{formatCurrency(row.original.price, lang)}</span>,
      },
      {
        accessorKey: 'active',
        header: t('servicesAdmin.columns.status'),
        cell: ({ row }) => (
          <SwitchToggle
            size="sm"
            checked={row.original.active}
            onChange={() => {
              toggleActive(row.original.id)
              notify(row.original.active ? t('servicesAdmin.deactivated') : t('servicesAdmin.activated'))
            }}
          />
        ),
      },
      {
        id: 'actions',
        header: '',
        cell: ({ row }) => (
          <div className="flex justify-end gap-1">
            <button
              type="button"
              onClick={() => { setEditing(row.original); setModalOpen(true) }}
              className="rounded-md p-1.5 text-muted hover:bg-gray-100 hover:text-brand-600 dark:hover:bg-gray-800"
              aria-label={t('common.edit')}
            >
              <IconBase name="edit" size={16} />
            </button>
            <button
              type="button"
              onClick={() => { removeService(row.original.id); notify(t('servicesAdmin.removed')) }}
              className="rounded-md p-1.5 text-muted hover:bg-error-50 hover:text-error-600 dark:hover:bg-error-500/10"
              aria-label={t('common.delete')}
            >
              <IconBase name="trash" size={16} />
            </button>
          </div>
        ),
      },
    ],
    [t, lang, toggleActive, removeService, notify]
  )

  const selectCls = 'h-10 rounded-lg border border-themed bg-card-bg px-3 text-sm text-body focus-ring surface-card'

  return (
    <>
      <PageHeader
        title={t('servicesAdmin.title')}
        subtitle={t('servicesAdmin.subtitle')}
        action={
          <button
            type="button"
            onClick={() => { setEditing(null); setModalOpen(true) }}
            className="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="plus" size={16} /> {t('servicesAdmin.new')}
          </button>
        }
      />

      <div className="mb-4 flex flex-wrap gap-3">
        <select value={category} onChange={(e) => setCategory(e.target.value as ServiceCategory | '')} className={selectCls}>
          <option value="">{t('servicesAdmin.title')} — {t('common.all')}</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{t(`categories.${c}`)}</option>)}
        </select>
      </div>

      <DataTable columns={columns} data={rows} pageSize={8} />

      <ServiceModal open={modalOpen} onClose={() => setModalOpen(false)} service={editing} />
    </>
  )
}
