import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import CategoryFilter from '../components/CategoryFilter';
import { useCart } from '../context/CartContext';
import type { Book } from '../types/Book';

interface BookApiResponse {
  books: Book[];
  total: number;
}

interface BookPageState {
  page: number;
  pageSize: number;
  sortBy: string;
  selectedCategories: string[];
}

interface RestoreLocationState {
  restore?: BookPageState;
  refresh?: boolean;
  toastMessage?: string;
}

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5122';

function BooksPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { addToCart, cart, removeFromCart, totalItems, totalPrice } = useCart();

  const [books, setBooks] = useState<Book[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [sortBy, setSortBy] = useState('');
  const [error, setError] = useState('');
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const currentBookPageState = (): BookPageState => ({
    page,
    pageSize,
    sortBy,
    selectedCategories,
  });

  useEffect(() => {
    const restoreState = location.state as RestoreLocationState | null;

    if (!restoreState) {
      return;
    }

    if (restoreState.restore) {
      setPage(restoreState.restore.page);
      setPageSize(restoreState.restore.pageSize);
      setSortBy(restoreState.restore.sortBy);
      setSelectedCategories(restoreState.restore.selectedCategories);
    }

    if (restoreState.refresh) {
      setRefreshKey((current) => current + 1);
    }

    if (restoreState.toastMessage) {
      setToastMessage(restoreState.toastMessage);
      setShowToast(true);
    }

    navigate(location.pathname, { replace: true, state: null });
  }, [location.pathname, location.state, navigate]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch(`${API_BASE}/books/categories`);
        if (!response.ok) {
          throw new Error('Unable to fetch categories.');
        }

        const data = (await response.json()) as string[];
        setCategories(data);
      } catch {
        setError('Unable to load categories from the server.');
      }
    };

    fetchCategories();
  }, [refreshKey]);

  useEffect(() => {
    const fetchBooks = async () => {
      try {
        const params = new URLSearchParams();
        params.set('page', String(page));
        params.set('pageSize', String(pageSize));

        if (sortBy) {
          params.set('sortBy', sortBy);
        }

        selectedCategories.forEach((category) => {
          params.append('categories', category);
        });

        const response = await fetch(`${API_BASE}/books?${params.toString()}`);
        if (!response.ok) {
          throw new Error('Unable to fetch books.');
        }

        const data = (await response.json()) as BookApiResponse;
        const recalculatedTotalPages = Math.max(1, Math.ceil(data.total / pageSize));

        if (page > recalculatedTotalPages) {
          setPage(recalculatedTotalPages);
          return;
        }

        setBooks(data.books);
        setTotal(data.total);
        setError('');
      } catch {
        setError('Unable to load books from the server.');
      }
    };

    fetchBooks();
  }, [page, pageSize, selectedCategories, sortBy, refreshKey]);

  useEffect(() => {
    if (!showToast) {
      return;
    }

    const timer = window.setTimeout(() => {
      setShowToast(false);
    }, 2200);

    return () => window.clearTimeout(timer);
  }, [showToast]);

  const handleCategoryToggle = (category: string) => {
    setSelectedCategories((current) => {
      if (current.includes(category)) {
        return current.filter((c) => c !== category);
      }

      return [...current, category];
    });

    setPage(1);
  };

  const handleAddToCart = (book: Book) => {
    addToCart(book, 1);
    setToastMessage(`Added "${book.title}" to your cart.`);
    setShowToast(true);
  };

  const handleEditClick = (book: Book) => {
    navigate(`/books/edit/${book.bookID}`, {
      state: {
        book,
        returnTo: currentBookPageState(),
      },
    });
  };

  const handleDeleteClick = async (book: Book) => {
    const shouldDelete = window.confirm(`Delete "${book.title}"? This cannot be undone.`);
    if (!shouldDelete) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/books/${book.bookID}`, { method: 'DELETE' });

      if (!response.ok) {
        throw new Error('Delete failed');
      }

      setToastMessage(`Deleted "${book.title}".`);
      setShowToast(true);
      setRefreshKey((current) => current + 1);
      setError('');
    } catch {
      setError('Unable to delete this book right now.');
    }
  };

  return (
    <div className="container py-4">
      <nav aria-label="breadcrumb" className="mb-3">
        <ol className="breadcrumb">
          <li className="breadcrumb-item active" aria-current="page">
            Book Catalog
          </li>
        </ol>
      </nav>

      <div className="row mb-3 align-items-end g-3">
        <div className="col-12 col-md-6">
          <h1 className="mb-1">Discover Our Collection</h1>
          <p className="text-secondary mb-0">Browse, filter by category, and add books to your cart.</p>
        </div>

        <div className="col-12 col-md-6 d-flex justify-content-md-end">
          <button
            className="btn btn-success"
            onClick={() => navigate('/books/new', { state: { returnTo: currentBookPageState() } })}
          >
            Add New Book
          </button>
        </div>

        <div className="col-6 col-md-3">
          <label htmlFor="pageSize" className="form-label">
            Books per page
          </label>
          <select
            id="pageSize"
            className="form-select"
            value={pageSize}
            onChange={(event) => {
              setPageSize(Number(event.target.value));
              setPage(1);
            }}
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
          </select>
        </div>

        <div className="col-6 col-md-3 d-grid">
          <button
            className="btn btn-primary"
            onClick={() => setSortBy((current) => (current === 'Title' ? '' : 'Title'))}
          >
            {sortBy === 'Title' ? 'Unsort' : 'Sort by Title'}
          </button>
        </div>

        <div className="col-12 d-flex justify-content-end">
          <button
            className="btn btn-warning"
            type="button"
            data-bs-toggle="offcanvas"
            data-bs-target="#cartOffcanvas"
            aria-controls="cartOffcanvas"
          >
            Open Cart ({totalItems})
          </button>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      <div className="row g-4">
        <aside className="col-12 col-lg-3">
          <div className="sticky-lg-top pt-lg-2">
            <CategoryFilter
              categories={categories}
              selectedCategories={selectedCategories}
              onCategoryToggle={handleCategoryToggle}
            />
          </div>
        </aside>

        <section className="col-12 col-lg-9">
          <div className="row g-3">
            {books.map((book) => (
              <div key={book.bookID} className="col-12 col-md-6 col-xl-4 d-flex">
                <div className="card shadow-sm w-100">
                  <div className="card-body d-flex flex-column">
                    <h2 className="h5 card-title">{book.title}</h2>
                    <p className="mb-1">
                      <strong>Author:</strong> {book.author}
                    </p>
                    <p className="mb-1">
                      <strong>Publisher:</strong> {book.publisher}
                    </p>
                    <p className="mb-1">
                      <strong>ISBN:</strong> {book.isbn}
                    </p>
                    <p className="mb-1">
                      <strong>Category:</strong> {book.category}
                    </p>
                    <p className="mb-1">
                      <strong>Classification:</strong> {book.classification}
                    </p>
                    <p className="mb-1">
                      <strong>Pages:</strong> {book.pageCount}
                    </p>
                    <p className="mb-3 fw-semibold">Price: ${book.price.toFixed(2)}</p>
                    <div className="mt-auto d-grid gap-2">
                      <button className="btn btn-outline-primary" onClick={() => handleAddToCart(book)}>
                        Add to Cart
                      </button>
                      <div className="d-flex gap-2">
                        <button className="btn btn-outline-secondary flex-fill" onClick={() => handleEditClick(book)}>
                          Edit
                        </button>
                        <button className="btn btn-outline-danger flex-fill" onClick={() => handleDeleteClick(book)}>
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <nav aria-label="Book pagination" className="mt-4">
            <ul className="pagination flex-wrap">
              <li className={`page-item ${page === 1 ? 'disabled' : ''}`}>
                <button className="page-link" onClick={() => setPage((current) => Math.max(1, current - 1))}>
                  Prev
                </button>
              </li>

              {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => (
                <li key={pageNumber} className={`page-item ${pageNumber === page ? 'active' : ''}`}>
                  <button className="page-link" onClick={() => setPage(pageNumber)}>
                    {pageNumber}
                  </button>
                </li>
              ))}

              <li className={`page-item ${page === totalPages ? 'disabled' : ''}`}>
                <button
                  className="page-link"
                  onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                >
                  Next
                </button>
              </li>
            </ul>
          </nav>
        </section>
      </div>

      <div
        className="offcanvas offcanvas-end"
        tabIndex={-1}
        id="cartOffcanvas"
        aria-labelledby="cartOffcanvasLabel"
      >
        <div className="offcanvas-header">
          <h2 className="offcanvas-title h5" id="cartOffcanvasLabel">
            Shopping Cart
          </h2>
          <button type="button" className="btn-close" data-bs-dismiss="offcanvas" aria-label="Close"></button>
        </div>
        <div className="offcanvas-body">
          {cart.length === 0 ? (
            <p className="text-secondary">Your cart is empty.</p>
          ) : (
            <>
              <ul className="list-group mb-3">
                {cart.map((item) => (
                  <li
                    key={item.bookID}
                    className="list-group-item d-flex justify-content-between align-items-start gap-2"
                  >
                    <div>
                      <div className="fw-semibold">{item.title}</div>
                      <small className="text-secondary">
                        Qty: {item.quantity} x ${item.price.toFixed(2)}
                      </small>
                    </div>
                    <div className="text-end">
                      <div className="fw-semibold">${(item.quantity * item.price).toFixed(2)}</div>
                      <button
                        className="btn btn-sm btn-outline-danger mt-1"
                        onClick={() => removeFromCart(item.bookID)}
                      >
                        Remove
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
              <p className="fw-semibold mb-3">Total: ${totalPrice.toFixed(2)}</p>
            </>
          )}

          <div className="d-grid gap-2">
            <button
              className="btn btn-primary"
              onClick={() => {
                navigate('/cart', { state: { returnTo: currentBookPageState() } });
              }}
            >
              View Full Cart Page
            </button>
            <button className="btn btn-outline-secondary" type="button" data-bs-dismiss="offcanvas">
              Continue Shopping
            </button>
          </div>
        </div>
      </div>

      <div className="toast-container position-fixed top-0 end-0 p-3">
        <div className={`toast text-bg-success border-0 ${showToast ? 'show' : 'hide'}`} role="alert">
          <div className="d-flex">
            <div className="toast-body">{toastMessage}</div>
            <button
              type="button"
              className="btn-close btn-close-white me-2 m-auto"
              onClick={() => setShowToast(false)}
              aria-label="Close"
            ></button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BooksPage;
