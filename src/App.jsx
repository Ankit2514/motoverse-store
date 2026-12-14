import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"
import Storefront from "./pages/Storefront.jsx"
import AdminPage from "./pages/AdminPage.jsx"

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Storefront />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
