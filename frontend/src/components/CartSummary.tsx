import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

function CartSummary() {
  // Router helper used to send the user to the full cart page.
  const navigate = useNavigate();
  // Pull derived cart values from context so this summary stays in sync globally.
  const { totalItems, totalPrice } = useCart();

  return (
    // Floating action button shown on the books page for quick cart access.
    <button
      type="button"
      className="btn btn-warning position-fixed bottom-0 end-0 m-4 p-3 shadow cart-summary"
      onClick={() => navigate('/cart')}
    >
      {/* Header text for the summary widget. */}
      <span className="fw-semibold d-block">Cart Summary</span>
      {/* Badge shows total quantity of items currently in cart. */}
      <span className="badge text-bg-dark rounded-pill me-2">{totalItems}</span>
      {/* Running cart total, formatted as dollars. */}
      <span>${totalPrice.toFixed(2)}</span>
    </button>
  );
}

export default CartSummary;
