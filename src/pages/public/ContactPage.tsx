import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useUiStore } from '@/stores/ui'
import { serviceImage } from '@/data/mock'
import IconBase from '@/components/ui/IconBase'
import { TextField, TextAreaField } from '@/components/ui/FormikField'

const INFO = [
  { icon: 'map-pin', key: 'address' },
  { icon: 'phone', key: 'phone' },
  { icon: 'mail', key: 'email' },
  { icon: 'clock', key: 'hours' },
]

export default function ContactPage() {
  const { t } = useTranslation()
  usePageTitle(t('contact.title'))
  const notify = useUiStore((s) => s.notifySuccess)

  const schema = Yup.object({
    name: Yup.string().required(t('contact.errors.name')),
    email: Yup.string().email(t('contact.errors.email')).required(t('contact.errors.email')),
    message: Yup.string().required(t('contact.errors.message')),
  })

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-heading sm:text-3xl">{t('contact.title')}</h1>
        <p className="mt-2 text-muted">{t('contact.subtitle')}</p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_1.2fr]">
        <div className="space-y-6">
          <div className="surface-card rounded-2xl border p-6">
            <h2 className="text-lg font-semibold text-heading">{t('contact.infoTitle')}</h2>
            <ul className="mt-5 space-y-4">
              {INFO.map((i) => (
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
            <img src={serviceImage('contact-map', 800, 400)} alt="" className="h-56 w-full object-cover" />
          </div>
        </div>

        <div className="surface-card rounded-2xl border p-6">
          <h2 className="text-lg font-semibold text-heading">{t('contact.formTitle')}</h2>
          <Formik
            initialValues={{ name: '', email: '', message: '' }}
            validationSchema={schema}
            onSubmit={(_v, { resetForm, setSubmitting }) => {
              notify(t('contact.success'))
              resetForm()
              setSubmitting(false)
            }}
          >
            <Form className="mt-5 space-y-4">
              <TextField name="name" label={t('contact.name')} placeholder="João Silva" />
              <TextField name="email" label={t('contact.email')} type="email" placeholder="joao@email.com" />
              <TextAreaField name="message" label={t('contact.message')} rows={5} />
              <button
                type="submit"
                className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600"
              >
                <IconBase name="mail" size={16} /> {t('contact.send')}
              </button>
            </Form>
          </Formik>
        </div>
      </div>
    </div>
  )
}
