import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

function CartSummary() {
  const navigate = useNavigate();
  const { totalItems, totalPrice } = useCart();

  return (
    <button
      type="button"
      className="btn btn-warning position-fixed bottom-0 end-0 m-4 p-3 shadow cart-summary"
      onClick={() => navigate('/cart')}
    >
      <span className="fw-semibold d-block">Cart Summary</span>
      <span className="badge text-bg-dark rounded-pill me-2">{totalItems}</span>
      <span>${totalPrice.toFixed(2)}</span>
    </button>
  );
}

export default CartSummary;
