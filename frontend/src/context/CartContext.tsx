import { createContext, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { CartItem } from '../types/CartItem';
import type { Book } from '../types/Book';

interface CartContextType {
  cart: CartItem[];
  addToCart: (book: Book, quantity?: number) => void;
  removeFromCart: (bookID: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);
const CART_STORAGE_KEY = 'bookstore-cart';

function loadInitialCart(): CartItem[] {
  const stored = sessionStorage.getItem(CART_STORAGE_KEY);

  if (!stored) {
    return [];
  }

  try {
    const parsed = JSON.parse(stored) as CartItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>(loadInitialCart);

  const updateCart = (nextCart: CartItem[]) => {
    setCart(nextCart);
    sessionStorage.setItem(CART_STORAGE_KEY, JSON.stringify(nextCart));
  };

  const addToCart = (book: Book, quantity = 1) => {
    setCart((previousCart) => {
      const existing = previousCart.find((item) => item.bookID === book.bookID);

      let nextCart: CartItem[];

      if (existing) {
        nextCart = previousCart.map((item) =>
          item.bookID === book.bookID
            ? { ...item, quantity: item.quantity + quantity }
            : item,
        );
      } else {
        nextCart = [
          ...previousCart,
          {
            bookID: book.bookID,
            title: book.title,
            price: book.price,
            quantity,
          },
        ];
      }

      sessionStorage.setItem(CART_STORAGE_KEY, JSON.stringify(nextCart));
      return nextCart;
    });
  };

  const removeFromCart = (bookID: number) => {
    updateCart(cart.filter((item) => item.bookID !== bookID));
  };

  const clearCart = () => {
    updateCart([]);
  };

  const totalItems = useMemo(
    () => cart.reduce((count, item) => count + item.quantity, 0),
    [cart],
  );

  const totalPrice = useMemo(
    () => cart.reduce((total, item) => total + item.quantity * item.price, 0),
    [cart],
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        clearCart,
        totalItems,
        totalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error('useCart must be used within a CartProvider.');
  }

  return context;
}
