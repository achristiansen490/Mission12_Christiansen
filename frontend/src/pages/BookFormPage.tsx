import { type FormEvent, useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import type { Book } from '../types/Book';

interface BookPageState {
  page: number;
  pageSize: number;
  sortBy: string;
  selectedCategories: string[];
}

interface FormLocationState {
  book?: Book;
  returnTo?: BookPageState;
}

interface BookFormData {
  title: string;
  author: string;
  publisher: string;
  isbn: string;
  classification: string;
  category: string;
  pageCount: string;
  price: string;
}

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5122';

const EMPTY_BOOK_FORM: BookFormData = {
  title: '',
  author: '',
  publisher: '',
  isbn: '',
  classification: '',
  category: '',
  pageCount: '',
  price: '',
};

function BookFormPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { bookId } = useParams();

  const locationState = location.state as FormLocationState | null;
  const returnTo = locationState?.returnTo;
  const isEditing = Boolean(bookId);

  const [bookForm, setBookForm] = useState<BookFormData>(EMPTY_BOOK_FORM);
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(isEditing);

  const toFormData = (book: Book): BookFormData => ({
    title: book.title,
    author: book.author,
    publisher: book.publisher,
    isbn: book.isbn,
    classification: book.classification,
    category: book.category,
    pageCount: String(book.pageCount),
    price: String(book.price),
  });

  useEffect(() => {
    if (!isEditing) {
      setIsLoading(false);
      return;
    }

    const id = Number(bookId);
    if (!Number.isInteger(id) || id <= 0) {
      setFormError('Invalid book id.');
      setIsLoading(false);
      return;
    }

    if (locationState?.book && locationState.book.bookID === id) {
      setBookForm(toFormData(locationState.book));
      setIsLoading(false);
      return;
    }

    const fetchBook = async () => {
      try {
        const response = await fetch(`${API_BASE}/books/${id}`);
        if (!response.ok) {
          throw new Error('Unable to fetch book');
        }

        const data = (await response.json()) as Book;
        setBookForm(toFormData(data));
        setFormError('');
      } catch {
        setFormError('Unable to load this book for editing.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchBook();
  }, [bookId, isEditing, locationState?.book]);

  const goBackToCatalog = (options?: { refresh?: boolean; toastMessage?: string }) => {
    navigate('/', {
      state: {
        restore: returnTo,
        refresh: options?.refresh,
        toastMessage: options?.toastMessage,
      },
    });
  };

  const handleFormFieldChange = (field: keyof BookFormData, value: string) => {
    setBookForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError('');

    const payload = {
      title: bookForm.title.trim(),
      author: bookForm.author.trim(),
      publisher: bookForm.publisher.trim(),
      isbn: bookForm.isbn.trim(),
      classification: bookForm.classification.trim(),
      category: bookForm.category.trim(),
      pageCount: Number(bookForm.pageCount),
      price: Number(bookForm.price),
    };

    if (
      !payload.title ||
      !payload.author ||
      !payload.publisher ||
      !payload.isbn ||
      !payload.classification ||
      !payload.category
    ) {
      setFormError('All fields are required.');
      return;
    }

    if (!Number.isFinite(payload.pageCount) || payload.pageCount <= 0) {
      setFormError('Page count must be greater than 0.');
      return;
    }

    if (!Number.isFinite(payload.price) || payload.price < 0) {
      setFormError('Price must be 0 or greater.');
      return;
    }

    setIsSubmitting(true);

    try {
      const method = isEditing ? 'PUT' : 'POST';
      const url = isEditing ? `${API_BASE}/books/${bookId}` : `${API_BASE}/books`;

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error('Save failed');
      }

      goBackToCatalog({
        refresh: true,
        toastMessage: isEditing ? `Updated "${payload.title}".` : `Added "${payload.title}".`,
      });
    } catch {
      setFormError('Unable to save this book right now.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="mb-0">{isEditing ? 'Edit Book' : 'Add New Book'}</h1>
        <button className="btn btn-outline-secondary" onClick={() => goBackToCatalog()}>
          Back to Catalog
        </button>
      </div>

      {formError && (
        <div className="alert alert-danger" role="alert">
          {formError}
        </div>
      )}

      {isLoading ? (
        <div className="alert alert-info" role="status">
          Loading book details...
        </div>
      ) : (
        <section className="card shadow-sm">
          <div className="card-body">
            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                <div className="col-12 col-md-6">
                  <label className="form-label" htmlFor="title">
                    Title
                  </label>
                  <input
                    id="title"
                    className="form-control"
                    value={bookForm.title}
                    placeholder="Ex: Les Miserables"
                    maxLength={200}
                    required
                    onChange={(event) => handleFormFieldChange('title', event.target.value)}
                  />
                  <div className="form-text">Full book title.</div>
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label" htmlFor="author">
                    Author
                  </label>
                  <input
                    id="author"
                    className="form-control"
                    value={bookForm.author}
                    placeholder="Ex: Victor Hugo"
                    maxLength={120}
                    required
                    onChange={(event) => handleFormFieldChange('author', event.target.value)}
                  />
                  <div className="form-text">Author first and last name.</div>
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label" htmlFor="publisher">
                    Publisher
                  </label>
                  <input
                    id="publisher"
                    className="form-control"
                    value={bookForm.publisher}
                    placeholder="Ex: Signet"
                    maxLength={120}
                    required
                    onChange={(event) => handleFormFieldChange('publisher', event.target.value)}
                  />
                  <div className="form-text">Publishing company name.</div>
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label" htmlFor="isbn">
                    ISBN
                  </label>
                  <input
                    id="isbn"
                    className="form-control"
                    value={bookForm.isbn}
                    placeholder="Ex: 978-0451419439"
                    pattern="^(97(8|9)[- ]?)?[0-9][-0-9 ]{8,16}$"
                    title="Enter a valid ISBN-10 or ISBN-13 (digits with optional dashes)."
                    maxLength={20}
                    required
                    onChange={(event) => handleFormFieldChange('isbn', event.target.value)}
                  />
                  <div className="form-text">ISBN-10 or ISBN-13, numbers with optional dashes.</div>
                </div>

                <div className="col-12 col-md-4">
                  <label className="form-label" htmlFor="classification">
                    Classification
                  </label>
                  <input
                    id="classification"
                    className="form-control"
                    value={bookForm.classification}
                    placeholder="Ex: Classic"
                    maxLength={50}
                    required
                    onChange={(event) => handleFormFieldChange('classification', event.target.value)}
                  />
                  <div className="form-text">Short genre/classification label.</div>
                </div>

                <div className="col-12 col-md-4">
                  <label className="form-label" htmlFor="category">
                    Category
                  </label>
                  <input
                    id="category"
                    className="form-control"
                    value={bookForm.category}
                    placeholder="Ex: Fiction"
                    maxLength={50}
                    required
                    onChange={(event) => handleFormFieldChange('category', event.target.value)}
                  />
                  <div className="form-text">Main catalog category.</div>
                </div>

                <div className="col-12 col-md-2">
                  <label className="form-label" htmlFor="pageCount">
                    Pages
                  </label>
                  <input
                    id="pageCount"
                    className="form-control"
                    type="number"
                    min={1}
                    max={5000}
                    step={1}
                    value={bookForm.pageCount}
                    placeholder="Ex: 544"
                    required
                    onChange={(event) => handleFormFieldChange('pageCount', event.target.value)}
                  />
                  <div className="form-text">Whole number greater than 0.</div>
                </div>

                <div className="col-12 col-md-2">
                  <label className="form-label" htmlFor="price">
                    Price
                  </label>
                  <input
                    id="price"
                    className="form-control"
                    type="number"
                    min={0}
                    step="0.01"
                    max={9999.99}
                    value={bookForm.price}
                    placeholder="Ex: 14.99"
                    required
                    onChange={(event) => handleFormFieldChange('price', event.target.value)}
                  />
                  <div className="form-text">Dollar amount, e.g. 14.99.</div>
                </div>
              </div>

              <div className="mt-3 d-flex gap-2">
                <button type="submit" className="btn btn-success" disabled={isSubmitting}>
                  {isSubmitting ? 'Saving...' : isEditing ? 'Update Book' : 'Add Book'}
                </button>
                <button type="button" className="btn btn-outline-secondary" onClick={() => goBackToCatalog()}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </section>
      )}
    </div>
  );
}

export default BookFormPage;
