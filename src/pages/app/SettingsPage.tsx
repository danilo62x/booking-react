import { useState } from 'react'
import { Formik, Form } from 'formik'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import PageHeader from '@/components/app/PageHeader'
import Tabs from '@/components/ui/Tabs'
import Avatar from '@/components/ui/Avatar'
import SwitchToggle from '@/components/ui/SwitchToggle'
import { TextField } from '@/components/ui/FormikField'

export default function SettingsPage() {
  const { t } = useTranslation()
  usePageTitle(t('settings.title'))
  const user = useAuthStore((s) => s.user)
  const updateProfile = useAuthStore((s) => s.updateProfile)
  const notify = useUiStore((s) => s.notifySuccess)
  const [tab, setTab] = useState(0)
  const [notif, setNotif] = useState({ email: true, push: false, reminders: true, marketing: false })

  const profile = (
    <Formik
      initialValues={{ name: user?.name ?? '', email: user?.email ?? '', role: user?.role ?? '', phone: user?.phone ?? '' }}
      enableReinitialize
      onSubmit={(values, { setSubmitting }) => {
        updateProfile(values)
        notify(t('settings.profile.saved'))
        setSubmitting(false)
      }}
    >
      <Form className="max-w-xl space-y-4">
        <div className="flex items-center gap-4">
          <Avatar name={user?.name} size="lg" />
          <button type="button" className="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
            {t('settings.profile.changePhoto')}
          </button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField name="name" label={t('settings.profile.name')} />
          <TextField name="email" label={t('settings.profile.email')} type="email" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField name="role" label={t('settings.profile.role')} />
          <TextField name="phone" label={t('settings.profile.phone')} />
        </div>
        <button type="submit" className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
          {t('settings.profile.save')}
        </button>
      </Form>
    </Formik>
  )

  const business = (
    <Formik
      initialValues={{
        name: user?.business ?? '',
        address: t('contact.addressValue'),
        phone: t('contact.phoneValue'),
        openTime: '09:00',
        closeTime: '19:00',
        slotInterval: 30,
      }}
      enableReinitialize
      onSubmit={(values, { setSubmitting }) => {
        updateProfile({ business: values.name })
        notify(t('settings.business.saved'))
        setSubmitting(false)
      }}
    >
      <Form className="max-w-xl space-y-4">
        <TextField name="name" label={t('settings.business.name')} />
        <TextField name="address" label={t('settings.business.address')} />
        <TextField name="phone" label={t('settings.business.phone')} />
        <div className="grid gap-4 sm:grid-cols-3">
          <TextField name="openTime" label={t('settings.business.openTime')} type="time" />
          <TextField name="closeTime" label={t('settings.business.closeTime')} type="time" />
          <TextField name="slotInterval" label={t('settings.business.slotInterval')} type="number" />
        </div>
        <button type="submit" className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
          {t('settings.business.save')}
        </button>
      </Form>
    </Formik>
  )

  const Row = ({ k, val, onChange }: { k: string; val: boolean; onChange: (v: boolean) => void }) => (
    <div className="flex items-center justify-between border-b border-themed py-4 last:border-0">
      <div>
        <p className="text-sm font-medium text-heading">{t(`settings.notifications.${k}`)}</p>
        <p className="text-xs text-muted">{t(`settings.notifications.${k}Desc`)}</p>
      </div>
      <SwitchToggle checked={val} onChange={onChange} />
    </div>
  )

  const notifications = (
    <div className="max-w-xl">
      <Row k="email" val={notif.email} onChange={(v) => setNotif({ ...notif, email: v })} />
      <Row k="push" val={notif.push} onChange={(v) => setNotif({ ...notif, push: v })} />
      <Row k="reminders" val={notif.reminders} onChange={(v) => setNotif({ ...notif, reminders: v })} />
      <Row k="marketing" val={notif.marketing} onChange={(v) => setNotif({ ...notif, marketing: v })} />
      <button type="button" onClick={() => notify(t('settings.notifications.saved'))} className="mt-5 rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
        {t('common.save')}
      </button>
    </div>
  )

  return (
    <>
      <PageHeader title={t('settings.title')} subtitle={t('settings.subtitle')} />
      <div className="surface-card rounded-2xl border p-6">
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            { label: t('settings.tabs.profile'), icon: 'user', content: profile },
            { label: t('settings.tabs.business'), icon: 'store', content: business },
            { label: t('settings.tabs.notifications'), icon: 'bell', content: notifications },
          ]}
        />
      </div>
    </>
  )
}
