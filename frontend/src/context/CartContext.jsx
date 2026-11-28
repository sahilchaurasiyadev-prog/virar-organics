import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';

const CartContext = createContext(null);
const STORAGE_KEY = 'virar-organics-cart';

function readCart() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(stored) ? stored : [];
  } catch {
    localStorage.removeItem(STORAGE_KEY);
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readCart);
  const itemsRef = useRef(items);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  function commit(nextItems) {
    itemsRef.current = nextItems;
    setItems(nextItems);
  }

  function addToCart(product, quantity = 1) {
    if (!product?._id || product.stock < 1) return 0;
    const cartProduct = { ...product, imageUrl: product.imageUrl || product.image || '' };
    const current = itemsRef.current;
    const existing = current.find((item) => item._id === cartProduct._id);
    const alreadyAdded = existing?.quantity || 0;
    const requested = Math.max(0, Number(quantity) || 0);
    const added = Math.max(0, Math.min(requested, cartProduct.stock - alreadyAdded));
    if (!added) return 0;
    const nextItems = existing
      ? current.map((item) => item._id === cartProduct._id
        ? { ...cartProduct, quantity: alreadyAdded + added }
        : item)
      : [...current, { ...cartProduct, quantity: added }];
    commit(nextItems);
    return added;
  }

  function updateQuantity(productId, quantity) {
    const nextQuantity = Number(quantity);
    commit(itemsRef.current.map((item) => item._id === productId
      ? { ...item, quantity: Math.max(1, Math.min(item.stock, nextQuantity || 1)) }
      : item));
  }

  function removeFromCart(productId) {
    commit(itemsRef.current.filter((item) => item._id !== productId));
  }

  function clearCart() {
    commit([]);
  }

  const value = useMemo(() => ({
    items,
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    subtotal: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
  }), [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
}
