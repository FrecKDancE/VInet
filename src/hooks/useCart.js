import { useMemo, useState } from 'react';
import { getWorkById } from '../data/worksCatalog';
import { normalizeQtyInput } from '../utils/works';

export function useCart() {
  const [cart, setCart] = useState({});

  const reset = () => setCart({});
  const isInCart = (workId) => !!cart[workId];

  const toggleWork = (work) => {
    const full = getWorkById(work.id) ?? work;
    setCart((prev) => {
      const next = { ...prev };
      if (next[work.id]) delete next[work.id];
      else next[work.id] = { work: full, qty: '1' };
      return next;
    });
  };

  const setQty = (workId, value) => {
    const normalized = normalizeQtyInput(value);
    setCart((prev) => {
      const item = prev[workId];
      if (!item) return prev;
      return { ...prev, [workId]: { ...item, qty: normalized } };
    });
  };

  const changeQty = (workId, delta) => {
    setCart((prev) => {
      const item = prev[workId];
      if (!item) return prev;
      const current = parseFloat(item.qty) || 0;
      const next = Math.max(1, current + delta);
      return { ...prev, [workId]: { ...item, qty: String(next) } };
    });
  };

  const addQty = (workId, delta) => {
    setCart((prev) => {
      const item = prev[workId];
      if (!item) return prev;
      const current = parseFloat(item.qty) || 0;
      const next = Math.max(0, current + delta);
      return { ...prev, [workId]: { ...item, qty: String(next) } };
    });
  };

  const removeFromCart = (workId) => {
    setCart((prev) => {
      const next = { ...prev };
      delete next[workId];
      return next;
    });
  };

  const cartItems = useMemo(
    () =>
      Object.values(cart).map((it) => ({
        work: it.work,
        qtyRaw: it.qty,
        qtyNum: parseFloat(it.qty) || 0,
      })),
    [cart]
  );

  const cartTotal = useMemo(
    () => cartItems.reduce((s, it) => s + it.work.price * it.qtyNum, 0),
    [cartItems]
  );

  return {
    cart, cartItems, cartTotal,
    isInCart, toggleWork, setQty, changeQty, addQty, removeFromCart, reset,
  };
}