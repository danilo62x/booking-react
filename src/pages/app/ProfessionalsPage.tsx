import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { ColumnDef } from '@tanstack/react-table'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useBkStore } from '@/stores/bk'
import { useUiStore } from '@/stores/ui'
import type { Professional } from '@/data/types'
import PageHeader from '@/components/app/PageHeader'
import DataTable from '@/components/ui/DataTable'
import IconBase from '@/components/ui/IconBase'
import Avatar from '@/components/ui/Avatar'
import SwitchToggle from '@/components/ui/SwitchToggle'
import ProfessionalModal from '@/components/bk/ProfessionalModal'

export default function ProfessionalsPage() {
  const { t } = useTranslation()
  usePageTitle(t('professionals.title'))
  const professionals = useBkStore((s) => s.professionals)
  const toggleActive = useBkStore((s) => s.toggleProfessionalActive)
  const notify = useUiStore((s) => s.notifySuccess)

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Professional | null>(null)

  const columns = useMemo<ColumnDef<Professional, any>[]>(
    () => [
      {
        accessorKey: 'name',
        header: t('professionals.columns.professional'),
        cell: ({ row }) => {
          const p = row.original
          return (
            <div className="flex items-center gap-3">
              <Avatar src={p.avatar} name={p.name} size="sm" />
              <p className="font-medium text-heading">{p.name}</p>
            </div>
          )
        },
      },
      {
        accessorKey: 'specialty',
        header: t('professionals.columns.specialty'),
        cell: ({ row }) => <span className="text-muted">{t(`specialties.${row.original.specialty}`)}</span>,
      },
      {
        id: 'services',
        header: t('professionals.columns.services'),
        cell: ({ row }) => <span className="text-muted">{t('professionals.servicesCount', { count: row.original.serviceIds.length })}</span>,
      },
      {
        accessorKey: 'rating',
        header: t('professionals.columns.rating'),
        cell: ({ row }) => (
          <span className="inline-flex items-center gap-1 text-warning-500">
            <IconBase name="star" size={14} /> <span className="font-medium text-heading">{row.original.rating.toFixed(1)}</span>
          </span>
        ),
      },
      {
        accessorKey: 'active',
        header: t('professionals.columns.status'),
        cell: ({ row }) => (
          <SwitchToggle
            size="sm"
            checked={row.original.active}
            onChange={() => {
              toggleActive(row.original.id)
              notify(row.original.active ? t('professionals.deactivated') : t('professionals.activated'))
            }}
          />
        ),
      },
      {
        id: 'actions',
        header: '',
        cell: ({ row }) => (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => { setEditing(row.original); setModalOpen(true) }}
              className="rounded-md p-1.5 text-muted hover:bg-gray-100 hover:text-brand-600 dark:hover:bg-gray-800"
              aria-label={t('common.edit')}
            >
              <IconBase name="edit" size={16} />
            </button>
          </div>
        ),
      },
    ],
    [t, toggleActive, notify]
  )

  return (
    <>
      <PageHeader
        title={t('professionals.title')}
        subtitle={t('professionals.subtitle')}
        action={
          <button
            type="button"
            onClick={() => { setEditing(null); setModalOpen(true) }}
            className="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="plus" size={16} /> {t('professionals.new')}
          </button>
        }
      />

      <DataTable columns={columns} data={professionals} pageSize={8} />

      <ProfessionalModal open={modalOpen} onClose={() => setModalOpen(false)} professional={editing} />
    </>
  )
}
