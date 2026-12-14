import { useEffect, useState } from "react"
import { Minus, Plus, X } from "lucide-react"
import { formatINR } from "../data/bikesData.js"

export default function CartDrawer({ open, items, onClose, onQty, onRemove }) {
  const [reserved, setReserved] = useState(false)
  const count = items.reduce((sum, item) => sum + item.qty, 0)
  const total = items.reduce((sum, item) => sum + item.price * item.qty, 0)

  useEffect(() => {
    setReserved(false)
  }, [count])

  return (
    <div className={open ? "drawer-root is-open" : "drawer-root"} data-ui data-cart>
      <div className="drawer-backdrop" onClick={onClose} />
      <aside className="drawer-panel" role="dialog" aria-modal="true" aria-label="Garage" inert={open ? undefined : true}>
        <div className="drawer-head">
          <h2>Garage {count > 0 ? `· ${count}` : ""}</h2>
          <button type="button" className="cart-btn" onClick={onClose} aria-label="Close garage">
            <X size={18} />
          </button>
        </div>
        <div className="drawer-body">
          {items.length === 0 && (
            <div className="drawer-empty">
              <p>The garage is empty.</p>
              <p>Add a machine from the stage.</p>
            </div>
          )}
          {items.map((item) => (
            <article key={item.uid} className="cart-item">
              <span className="cart-swatch" style={{ background: item.colorHex }} />
              <div>
                <h3>{item.name}</h3>
                <p>{item.colorName}</p>
              </div>
              <div className="cart-meta">
                <div className="qty-wrap">
                  <button
                    type="button"
                    className="qty"
                    aria-label="Decrease quantity"
                    onClick={() => (item.qty <= 1 ? onRemove(item.uid) : onQty(item.uid, item.qty - 1))}
                  >
                    <Minus size={12} />
                  </button>
                  <span>{item.qty}</span>
                  <button
                    type="button"
                    className="qty"
                    aria-label="Increase quantity"
                    onClick={() => onQty(item.uid, item.qty + 1)}
                  >
                    <Plus size={12} />
                  </button>
                </div>
                <span className="item-price">{formatINR(item.price * item.qty)}</span>
              </div>
            </article>
          ))}
        </div>
        <div className="drawer-foot">
          <div className="total-row">
            <strong>Total</strong>
            <b>{formatINR(total)}</b>
          </div>
          <button
            type="button"
            className="cta"
            disabled={items.length === 0 || reserved}
            onClick={() => setReserved(true)}
          >
            {reserved ? "Request noted" : "Reserve"}
          </button>
          {reserved && <p className="reserve-note">A concierge will confirm the hold on these machines.</p>}
        </div>
      </aside>
    </div>
  )
}
