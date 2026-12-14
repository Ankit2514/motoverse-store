import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { ArrowLeft, Lock, LogIn } from "lucide-react"
import { getLockRemainingMs, isAdminAuthenticated, loginAdmin } from "../lib/adminAuth.js"

export default function AdminGate({ children }) {
  const [authed, setAuthed] = useState(() => isAdminAuthenticated())
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const [lockMs, setLockMs] = useState(() => getLockRemainingMs())

  useEffect(() => {
    document.title = "Admin — Motoverse"
    document.documentElement.style.setProperty("--bg-color", "#0e1014")
    document.documentElement.style.setProperty("--accent-color", "#FF5A1F")
    document.documentElement.style.setProperty("--text-color", "#F5F2EB")
    document.body.classList.add("admin-mode")
    return () => document.body.classList.remove("admin-mode")
  }, [])

  useEffect(() => {
    if (lockMs <= 0) return undefined
    const id = window.setInterval(() => {
      const next = getLockRemainingMs()
      setLockMs(next)
      if (next <= 0) setError("")
    }, 250)
    return () => window.clearInterval(id)
  }, [lockMs])

  if (authed) return children

  const onSubmit = async (event) => {
    event.preventDefault()
    if (busy || getLockRemainingMs() > 0) return
    setBusy(true)
    setError("")
    const result = await loginAdmin(username, password)
    setBusy(false)
    if (result.ok) {
      setAuthed(true)
      setPassword("")
      return
    }
    setError(result.error || "Login failed.")
    setLockMs(getLockRemainingMs())
  }

  const locked = lockMs > 0

  return (
    <div className="admin-login">
      <div className="admin-login-card">
        <Link to="/" className="admin-back">
          <ArrowLeft size={16} />
          Storefront
        </Link>
        <div className="admin-login-mark" aria-hidden="true">
          <Lock size={22} />
        </div>
        <h1>Admin access</h1>
        <p>Sign in with your Motoverse credentials to manage the catalogue.</p>
        <form className="admin-login-form" onSubmit={onSubmit}>
          <label>
            Username
            <input
              autoComplete="username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              disabled={busy || locked}
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              disabled={busy || locked}
              required
            />
          </label>
          {error ? <p className="admin-login-error">{error}</p> : null}
          <button type="submit" className="admin-btn solid" disabled={busy || locked}>
            <LogIn size={15} />
            {locked ? `Locked ${Math.ceil(lockMs / 1000)}s` : busy ? "Checking…" : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  )
}
