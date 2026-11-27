import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { APPOINTMENTS, CLIENTS, PROFESSIONALS, SERVICES, serviceImage } from '@/data/mock'
import type { Appointment, AppointmentStatus, Client, Professional, Service } from '@/data/types'

function slugify(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

interface BkState {
  services: Service[]
  professionals: Professional[]
  appointments: Appointment[]
  clients: Client[]

  // Services
  addService: (s: Omit<Service, 'id' | 'slug' | 'photo'> & { photo?: string }) => Service
  updateService: (id: number, patch: Partial<Service>) => void
  toggleServiceActive: (id: number) => void
  removeService: (id: number) => void

  // Professionals
  addProfessional: (p: Omit<Professional, 'id' | 'slug'>) => Professional
  updateProfessional: (id: number, patch: Partial<Professional>) => void
  toggleProfessionalActive: (id: number) => void

  // Clients
  addClient: (c: Omit<Client, 'id' | 'avatar' | 'since'> & { avatar?: string }) => Client

  // Appointments
  createAppointment: (a: Omit<Appointment, 'id'>) => Appointment
  updateAppointment: (id: number, patch: Partial<Appointment>) => void
  setStatus: (id: number, status: AppointmentStatus) => void
  removeAppointment: (id: number) => void

  reset: () => void
}

let seq = 5000
const nextId = () => ++seq

export const useBkStore = create<BkState>()(
  persist(
    (set, get) => ({
      services: SERVICES,
      professionals: PROFESSIONALS,
      appointments: APPOINTMENTS,
      clients: CLIENTS,

      addService(s) {
        const id = nextId()
        const service: Service = {
          ...s,
          id,
          slug: `${slugify(s.name)}-${id}`,
          photo: s.photo ?? serviceImage(`${id}`),
        }
        set({ services: [service, ...get().services] })
        return service
      },
      updateService(id, patch) {
        set({ services: get().services.map((s) => (s.id === id ? { ...s, ...patch } : s)) })
      },
      toggleServiceActive(id) {
        set({ services: get().services.map((s) => (s.id === id ? { ...s, active: !s.active } : s)) })
      },
      removeService(id) {
        set({ services: get().services.filter((s) => s.id !== id) })
      },

      addProfessional(p) {
        const id = nextId()
        const pro: Professional = { ...p, id, slug: `${slugify(p.name)}-${id}` }
        set({ professionals: [pro, ...get().professionals] })
        return pro
      },
      updateProfessional(id, patch) {
        set({ professionals: get().professionals.map((p) => (p.id === id ? { ...p, ...patch } : p)) })
      },
      toggleProfessionalActive(id) {
        set({ professionals: get().professionals.map((p) => (p.id === id ? { ...p, active: !p.active } : p)) })
      },

      addClient(c) {
        const id = nextId()
        const client: Client = {
          ...c,
          id,
          avatar: c.avatar ?? `https://images.unsplash.com/photo-${'1500648767791-00dcc994a43e,1494790108377-be9c29b29330,1507003211169-0a1dd7228f2d,1438761681033-6461ffad8d80,1633332755192-727a05c4013d,1573496359142-b8d87734a5a2'.split(',')[id % 6]}?w=120&h=120&fit=crop&q=70&auto=format`,
          since: new Date().toISOString().slice(0, 10),
        }
        set({ clients: [client, ...get().clients] })
        return client
      },

      createAppointment(a) {
        const id = nextId()
        const appointment: Appointment = { ...a, id }
        set({ appointments: [appointment, ...get().appointments] })
        return appointment
      },
      updateAppointment(id, patch) {
        set({ appointments: get().appointments.map((a) => (a.id === id ? { ...a, ...patch } : a)) })
      },
      setStatus(id, status) {
        set({ appointments: get().appointments.map((a) => (a.id === id ? { ...a, status } : a)) })
      },
      removeAppointment(id) {
        set({ appointments: get().appointments.filter((a) => a.id !== id) })
      },

      reset() {
        set({ services: SERVICES, professionals: PROFESSIONALS, appointments: APPOINTMENTS, clients: CLIENTS })
      },
    }),
    { name: 'bk-data' }
  )
)

export { serviceImage }
