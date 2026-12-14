import { useEffect, useState } from "react"
import { Check, X } from "lucide-react"

export default function TestRideModal({ open, bike, color, onClose, onConfirm }) {
  const [form, setForm] = useState({ name: "", phone: "", city: "", date: "" })
  const [done, setDone] = useState(false)

  useEffect(() => {
    if (!open) return undefined
    setDone(false)
    setForm({ name: "", phone: "", city: "", date: "" })
    return undefined
  }, [open, bike.id, color.hex])

  useEffect(() => {
    if (!open) return undefined
    const onKey = (event) => {
      if (event.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, onClose])

  const setField = (key) => (event) => {
    setForm((current) => ({ ...current, [key]: event.target.value }))
  }

  const submit = (event) => {
    event.preventDefault()
    setDone(true)
    onConfirm()
  }

  return (
    <div className={open ? "modal-root is-open" : "modal-root"} data-ui>
      <div className="modal-backdrop" onClick={onClose} />
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="testride-title"
        inert={open ? undefined : true}
      >
        <div className="modal-head">
          <p className="eyebrow">Test ride</p>
          <button type="button" className="cart-btn" onClick={onClose} aria-label="Close test ride">
            <X size={18} />
          </button>
        </div>

        <div className="ride-bike">
          <span className="cart-swatch" style={{ background: color.hex }} />
          <div>
            <h2 id="testride-title">{bike.name}</h2>
            <p>
              {color.name} · {bike.codename}
            </p>
          </div>
        </div>

        {done ? (
          <div className="ride-done">
            <Check size={18} />
            <p>
              {form.name.trim() ? `${form.name.trim()} is booked` : "You're booked"} on the {bike.name} in{" "}
              {color.name}. We'll confirm the slot{form.city ? ` in ${form.city}` : ""}.
            </p>
            <button type="button" className="cta" onClick={onClose}>
              Done
            </button>
          </div>
        ) : (
          <form className="ride-form" onSubmit={submit}>
            <label>
              Name
              <input value={form.name} onChange={setField("name")} required autoComplete="name" />
            </label>
            <label>
              Phone
              <input value={form.phone} onChange={setField("phone")} required inputMode="tel" autoComplete="tel" />
            </label>
            <label>
              City
              <input value={form.city} onChange={setField("city")} required autoComplete="address-level2" />
            </label>
            <label>
              Preferred date
              <input value={form.date} onChange={setField("date")} required type="date" />
            </label>
            <button type="submit" className="cta">
              Confirm booking
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
