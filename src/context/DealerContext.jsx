import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import {
  CUSTOMERS,
  INITIAL_ACTIVITIES,
  INVOICES,
  JOBS,
  PARTS,
  UNITS,
} from '../data/seed'
import { todayTime } from '../lib/format'
import { clearWorkspace, loadWorkspace, saveWorkspace } from '../lib/storage'

const DealerContext = createContext(null)

const arrayOr = (value, fallback) => (Array.isArray(value) ? value : fallback)

export function DealerProvider({ children }) {
  // Load the last saved workspace once, before the first render.
  const stored = useMemo(() => loadWorkspace(), [])
  const snapshot = stored?.data || {}

  const [branch, setBranchState] = useState(snapshot.branch || 'All branches')
  const [units, setUnits] = useState(() => arrayOr(snapshot.units, UNITS))
  const [reservations, setReservations] = useState(() => arrayOr(snapshot.reservations, []))
  const [transfers, setTransfers] = useState(() => arrayOr(snapshot.transfers, []))
  const [invoices, setInvoices] = useState(() => arrayOr(snapshot.invoices, INVOICES))
  const [activities, setActivities] = useState(() =>
    arrayOr(snapshot.activities, INITIAL_ACTIVITIES),
  )
  const [savedAt, setSavedAt] = useState(stored?.savedAt || null)
  const [toasts, setToasts] = useState([])

  // Persist every meaningful change so a refresh picks up where the user left off.
  useEffect(() => {
    const nextSavedAt = saveWorkspace({
      branch,
      units,
      reservations,
      transfers,
      invoices,
      activities,
    })
    if (nextSavedAt) setSavedAt(nextSavedAt)
  }, [branch, units, reservations, transfers, invoices, activities])

  const notify = useCallback((message, tone = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`
    setToasts((current) => [...current, { id, message, tone }])
    window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id))
    }, 4200)
  }, [])

  const dismissToast = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const logActivity = useCallback((text) => {
    setActivities((current) => [
      { time: todayTime(), at: new Date().toISOString(), text },
      ...current,
    ].slice(0, 40))
  }, [])

  const setBranch = useCallback(
    (value) => {
      setBranchState(value)
      notify(
        value === 'All branches'
          ? 'Showing all branches · Bajada, Matina and Panabo'
          : `Workspace filtered to ${value} branch`,
        'info',
      )
    },
    [notify],
  )

  const createReservation = useCallback(
    (payload) => {
      const sequence = 188 + reservations.length
      const reservation = {
        ...payload,
        id: `RSV-2026-${String(sequence).padStart(4, '0')}`,
        status: 'Held',
        createdAt: new Date().toISOString(),
      }
      setReservations((current) => [reservation, ...current])
      setUnits((current) =>
        current.map((unit) =>
          unit.id === payload.unitId
            ? {
                ...unit,
                status: 'Reserved',
                financing:
                  payload.purchaseMethod === 'Financing' ? 'For approval' : '—',
              }
            : unit,
        ),
      )
      logActivity(
        `Maria Santos created ${reservation.id} · ${payload.unitLabel} for ${payload.customerName}`,
      )
      notify(`Reservation ${reservation.id} created`)
      return reservation
    },
    [logActivity, notify, reservations.length],
  )

  const createTransfer = useCallback(
    (payload) => {
      const sequence = 95 + transfers.length
      const transfer = {
        ...payload,
        id: `TRF-2026-${String(sequence).padStart(4, '0')}`,
        status: 'Pending approval',
        requestedAt: `Today, ${todayTime()}`,
        requestedBy: 'Maria Santos',
        createdAt: new Date().toISOString(),
      }
      setTransfers((current) => [transfer, ...current])
      logActivity(
        `Maria Santos submitted ${transfer.id} · ${payload.quantity} ${payload.unit || 'units'} of ${payload.partName} from ${payload.source} to ${payload.destination}`,
      )
      notify(`Transfer request ${transfer.id} submitted`)
      return transfer
    },
    [logActivity, notify, transfers.length],
  )

  const recordPayment = useCallback(
    (invoiceId, method) => {
      const invoice = invoices.find((item) => item.id === invoiceId)
      setInvoices((current) =>
        current.map((item) =>
          item.id === invoiceId
            ? {
                ...item,
                status: 'Paid',
                paidAt: new Date().toISOString(),
                paidMethod: method,
              }
            : item,
        ),
      )
      logActivity(
        `Maria Santos recorded ${method} payment for ${invoiceId}${invoice ? ` · ${invoice.customer}` : ''}`,
      )
      notify(`Payment recorded for ${invoiceId}`)
    },
    [invoices, logActivity, notify],
  )

  const markCustomerSms = useCallback(
    (customerId, value) => {
      logActivity(`SMS consent updated for ${customerId} · ${value}`)
      notify('Customer consent preference updated')
    },
    [logActivity, notify],
  )

  const resetWorkspace = useCallback(() => {
    clearWorkspace()
    setBranchState('All branches')
    setUnits(UNITS)
    setReservations([])
    setTransfers([])
    setInvoices(INVOICES)
    setActivities(INITIAL_ACTIVITIES)
    notify('Workspace reset to the default dataset', 'info')
  }, [notify])

  const value = useMemo(
    () => ({
      branch,
      setBranch,
      units,
      reservations,
      transfers,
      invoices,
      activities,
      toasts,
      savedAt,
      notify,
      dismissToast,
      createReservation,
      createTransfer,
      recordPayment,
      markCustomerSms,
      resetWorkspace,
      customers: CUSTOMERS,
      parts: PARTS,
      jobs: JOBS,
      findUnit: (id) => units.find((unit) => unit.id === id),
      findCustomer: (id) => CUSTOMERS.find((customer) => customer.id === id),
      findInvoice: (id) => invoices.find((invoice) => invoice.id === id),
      findReservation: (id) => reservations.find((reservation) => reservation.id === id),
      findTransfer: (id) => transfers.find((transfer) => transfer.id === id),
      latestReservation: reservations[0] || null,
      latestTransfer: transfers[0] || null,
    }),
    [
      activities,
      branch,
      createReservation,
      createTransfer,
      dismissToast,
      invoices,
      markCustomerSms,
      notify,
      recordPayment,
      reservations,
      resetWorkspace,
      savedAt,
      setBranch,
      toasts,
      transfers,
      units,
    ],
  )

  return <DealerContext.Provider value={value}>{children}</DealerContext.Provider>
}

export function useDealer() {
  const context = useContext(DealerContext)
  if (!context) {
    throw new Error('useDealer must be used inside a DealerProvider')
  }
  return context
}
