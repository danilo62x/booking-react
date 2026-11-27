import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import { useTranslation } from 'react-i18next'
import { useBkStore } from '@/stores/bk'
import { useUiStore } from '@/stores/ui'
import { CATEGORIES } from '@/data/query'
import type { Service } from '@/data/types'
import ModalBase from '@/components/ui/ModalBase'
import { TextField, SelectField, TextAreaField, CheckboxField } from '@/components/ui/FormikField'

interface Props {
  open: boolean
  onClose: () => void
  service: Service | null
}

export default function ServiceModal({ open, onClose, service }: Props) {
  const { t } = useTranslation()
  const addService = useBkStore((s) => s.addService)
  const updateService = useBkStore((s) => s.updateService)
  const notify = useUiStore((s) => s.notifySuccess)

  const schema = Yup.object({
    name: Yup.string().required(t('servicesAdmin.errors.name')),
    duration: Yup.number().min(5, t('servicesAdmin.errors.duration')).required(t('servicesAdmin.errors.duration')),
    price: Yup.number().min(0, t('servicesAdmin.errors.price')).required(t('servicesAdmin.errors.price')),
  })

  const initial = {
    name: service?.name ?? '',
    category: service?.category ?? 'cabelo',
    duration: service?.duration ?? 30,
    price: service?.price ?? 0,
    description: service?.description ?? '',
    active: service?.active ?? true,
  }

  return (
    <ModalBase open={open} onClose={onClose} title={service ? t('servicesAdmin.editTitle') : t('servicesAdmin.newTitle')} size="md">
      <Formik
        initialValues={initial}
        enableReinitialize
        validationSchema={schema}
        onSubmit={(values) => {
          const payload = {
            name: values.name,
            category: values.category as Service['category'],
            duration: Number(values.duration),
            price: Number(values.price),
            description: values.description,
            active: values.active,
            professionalIds: service?.professionalIds ?? [],
          }
          if (service) {
            updateService(service.id, payload)
            notify(t('servicesAdmin.updated'))
          } else {
            addService(payload)
            notify(t('servicesAdmin.created'))
          }
          onClose()
        }}
      >
        <Form className="space-y-4">
          <TextField name="name" label={t('servicesAdmin.fields.name')} />
          <div className="grid gap-4 sm:grid-cols-3">
            <SelectField name="category" label={t('servicesAdmin.fields.category')}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{t(`categories.${c}`)}</option>)}
            </SelectField>
            <TextField name="duration" label={t('servicesAdmin.fields.duration')} type="number" />
            <TextField name="price" label={t('servicesAdmin.fields.price')} type="number" />
          </div>
          <TextAreaField name="description" label={t('servicesAdmin.fields.description')} rows={3} />
          <CheckboxField name="active" label={t('servicesAdmin.fields.active')} />
          <div className="flex justify-end gap-2 border-t border-themed pt-4">
            <button type="button" onClick={onClose} className="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
              {t('common.cancel')}
            </button>
            <button type="submit" className="rounded-lg bg-brand-500 px-5 py-2 text-sm font-medium text-white hover:bg-brand-600">
              {t('common.save')}
            </button>
          </div>
        </Form>
      </Formik>
    </ModalBase>
  )
}
