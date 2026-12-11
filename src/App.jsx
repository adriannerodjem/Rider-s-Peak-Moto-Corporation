import { Route, Routes } from 'react-router-dom'
import AppShell from './components/layout/AppShell'
import ProtectedRoute from './components/layout/ProtectedRoute'
import RequireRole from './components/layout/RequireRole'
import Overview from './pages/Overview'
import UnitInventory from './pages/UnitInventory'
import ReserveUnit from './pages/ReserveUnit'
import ReservationConfirmed from './pages/ReservationConfirmed'
import PartsInventory from './pages/PartsInventory'
import BranchTransfer from './pages/BranchTransfer'
import TransferSubmitted from './pages/TransferSubmitted'
import ServiceBoard from './pages/ServiceBoard'
import JobOrder from './pages/JobOrder'
import Customers from './pages/Customers'
import CustomerProfile from './pages/CustomerProfile'
import Finance from './pages/Finance'
import Invoice from './pages/Invoice'
import Analytics from './pages/Analytics'
import Administration from './pages/Administration'
import NotFound from './pages/NotFound'
import Login from './pages/Login'
import Register from './pages/Register'

export default function App() {
  return (
    <Routes>
      {/* Public auth routes — no shell */}
      <Route path="login" element={<Login />} />
      <Route path="register" element={<Register />} />

      {/* Protected app routes — require authentication + shell */}
      <Route element={<AppShell />}>
        <Route element={<ProtectedRoute />}>
          <Route index element={<Overview />} />
          <Route path="units" element={<UnitInventory />} />
          <Route path="units/reserve" element={<ReserveUnit />} />
          <Route path="units/reserve/confirmed" element={<ReservationConfirmed />} />
          <Route path="parts" element={<PartsInventory />} />
          <Route path="parts/transfer" element={<BranchTransfer />} />
          <Route path="parts/transfer/submitted" element={<TransferSubmitted />} />
          <Route path="service" element={<ServiceBoard />} />
          <Route path="service/jobs/:jobId" element={<JobOrder />} />
          <Route path="customers" element={<Customers />} />
          <Route path="customers/:customerId" element={<CustomerProfile />} />
          <Route path="finance" element={<Finance />} />
          <Route path="finance/invoices/:invoiceId" element={<Invoice />} />
          <Route path="analytics" element={<Analytics />} />
          <Route
            path="administration"
            element={
              <RequireRole roles={['admin']}>
                <Administration />
              </RequireRole>
            }
          />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
