import { lazy, Suspense } from "react"
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"
import AdminGate from "./components/AdminGate.jsx"
import BrandsPage from "./pages/BrandsPage.jsx"
import Storefront from "./pages/Storefront.jsx"

const AdminPage = lazy(() => import("./pages/AdminPage.jsx"))

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Storefront />} />
        <Route path="/brands" element={<BrandsPage />} />
        <Route
          path="/admin"
          element={
            <AdminGate>
              <Suspense fallback={<div className="admin-boot">Loading admin…</div>}>
                <AdminPage />
              </Suspense>
            </AdminGate>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
