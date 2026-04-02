import { useLocation, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

interface BookPageState {
  page: number;
  pageSize: number;
  sortBy: string;
  selectedCategories: string[];
}

interface CartLocationState {
  returnTo?: BookPageState;
}

function CartPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { cart, removeFromCart, clearCart, totalPrice, totalItems } = useCart();

  const locationState = location.state as CartLocationState | null;

  const handleContinueShopping = () => {
    if (locationState?.returnTo) {
      navigate('/', { state: { restore: locationState.returnTo } });
      return;
    }

    navigate('/');
  };

  return (
    <div className="container py-4">
      <div className="row">
        <div className="col-12">
          <h1 className="mb-3">Your Cart</h1>
          <p className="text-secondary">{totalItems} item(s) selected</p>
        </div>
      </div>

      {cart.length === 0 ? (
        <div className="alert alert-info" role="alert">
          Your cart is empty. Add a few books and come back.
        </div>
      ) : (
        <div className="row g-4">
          <div className="col-12 col-lg-8">
            <div className="table-responsive">
              <table className="table table-striped align-middle">
                <thead>
                  <tr>
                    <th scope="col">Book</th>
                    <th scope="col">Qty</th>
                    <th scope="col">Price</th>
                    <th scope="col">Subtotal</th>
                    <th scope="col"></th>
                  </tr>
                </thead>
                <tbody>
                  {cart.map((item) => (
                    <tr key={item.bookID}>
                      <td>{item.title}</td>
                      <td>{item.quantity}</td>
                      <td>${item.price.toFixed(2)}</td>
                      <td>${(item.price * item.quantity).toFixed(2)}</td>
                      <td>
                        <button
                          className="btn btn-outline-danger btn-sm"
                          onClick={() => removeFromCart(item.bookID)}
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="col-12 col-lg-4">
            <div className="card shadow-sm">
              <div className="card-body">
                <h2 className="h5 card-title">Order Summary</h2>
                <p className="mb-2">Total Items: {totalItems}</p>
                <p className="mb-3 fw-semibold">Order Total: ${totalPrice.toFixed(2)}</p>
                <div className="d-grid gap-2">
                  <button className="btn btn-primary" onClick={handleContinueShopping}>
                    Continue Shopping
                  </button>
                  <button className="btn btn-outline-secondary" onClick={clearCart}>
                    Clear Cart
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {cart.length === 0 && (
        <button className="btn btn-primary" onClick={handleContinueShopping}>
          Continue Shopping
        </button>
      )}
    </div>
  );
}

export default CartPage;
