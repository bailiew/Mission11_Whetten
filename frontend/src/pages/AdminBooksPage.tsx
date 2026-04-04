import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Header from "../components/Header";
import { API_BASE_URL } from "../config/api";
import type { Book } from "../types/Book";

type BookFormState = {
  title: string;
  author: string;
  publisher: string;
  isbn: string;
  classification: string;
  category: string;
  pageCount: string;
  price: string;
};

const emptyForm: BookFormState = {
  title: "",
  author: "",
  publisher: "",
  isbn: "",
  classification: "",
  category: "",
  pageCount: "",
  price: "",
};

// Admin CRUD page used in Mission 13 to manage books.
function AdminBooksPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [form, setForm] = useState<BookFormState>(emptyForm);
  const [editingBookId, setEditingBookId] = useState<number | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [message, setMessage] = useState<string>("");
  const [error, setError] = useState<string>("");

  // True when the form should update an existing record instead of creating one.
  const isEditing = useMemo(() => editingBookId !== null, [editingBookId]);

  // Pulls a large first page so admins can edit/delete from one table view.
  const loadBooks = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`${API_BASE_URL}/Book/AllBooks?pageSize=200&pageNum=1&sortOrder=asc`);
      if (!response.ok) {
        throw new Error("Unable to load books.");
      }
      const data = await response.json();
      setBooks(data.books ?? []);
    } catch {
      setError("Unable to load books from the API.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBooks();
  }, []);

  // Loads selected book data into the form for edit mode.
  const startEdit = (book: Book) => {
    setEditingBookId(book.bookID);
    setForm({
      title: book.title,
      author: book.author,
      publisher: book.publisher,
      isbn: book.isbn,
      classification: book.classification,
      category: book.category,
      pageCount: String(book.pageCount),
      price: String(book.price),
    });
    setError("");
    setMessage("");
  };

  const resetForm = () => {
    setEditingBookId(null);
    setForm(emptyForm);
  };

  const handleInputChange = (field: keyof BookFormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  // Converts form strings into the API payload shape.
  const buildPayload = () => ({
    bookID: editingBookId ?? 0,
    title: form.title.trim(),
    author: form.author.trim(),
    publisher: form.publisher.trim(),
    isbn: form.isbn.trim(),
    classification: form.classification.trim(),
    category: form.category.trim(),
    pageCount: Number(form.pageCount),
    price: Number(form.price),
  });

  const validateForm = () => {
    if (
      !form.title.trim() ||
      !form.author.trim() ||
      !form.publisher.trim() ||
      !form.isbn.trim() ||
      !form.classification.trim() ||
      !form.category.trim()
    ) {
      return "All text fields are required.";
    }

    if (!form.pageCount || Number(form.pageCount) <= 0 || !Number.isFinite(Number(form.pageCount))) {
      return "Page count must be a positive number.";
    }

    if (!form.price || Number(form.price) <= 0 || !Number.isFinite(Number(form.price))) {
      return "Price must be a positive number.";
    }

    return "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    setError("");

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSaving(true);
    try {
      const payload = buildPayload();
      const isUpdate = editingBookId !== null;
      // Route + method switch based on add vs edit mode.
      const url = isUpdate
        ? `${API_BASE_URL}/Book/UpdateBook/${editingBookId}`
        : `${API_BASE_URL}/Book/AddBook`;
      const method = isUpdate ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error("Save failed");
      }

      setMessage(isUpdate ? "Book updated successfully." : "Book added successfully.");
      resetForm();
      // Refresh table immediately so admins see the latest data.
      await loadBooks();
    } catch {
      setError("Unable to save changes. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (bookId: number) => {
    setMessage("");
    setError("");
    setSaving(true);
    try {
      const response = await fetch(`${API_BASE_URL}/Book/DeleteBook/${bookId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Delete failed");
      }

      if (editingBookId === bookId) {
        // If the current edit target is deleted, clear edit mode.
        resetForm();
      }

      setMessage("Book deleted successfully.");
      await loadBooks();
    } catch {
      setError("Unable to delete this book.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container py-4">
      <Header />

      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="mb-0">Admin Books</h2>
        <Link to="/AllBooks" className="btn btn-outline-primary btn-sm">
          Back to Catalog
        </Link>
      </div>

      {message && <div className="alert alert-success py-2">{message}</div>}
      {error && <div className="alert alert-danger py-2">{error}</div>}

      <div className="row g-4">
        <div className="col-lg-5">
          <div className="card">
            <div className="card-body">
              <h5 className="card-title">{isEditing ? "Edit Book" : "Add Book"}</h5>
              <form onSubmit={handleSubmit} className="d-grid gap-2">
                <input className="form-control" placeholder="Title" value={form.title} onChange={(e) => handleInputChange("title", e.target.value)} />
                <input className="form-control" placeholder="Author" value={form.author} onChange={(e) => handleInputChange("author", e.target.value)} />
                <input className="form-control" placeholder="Publisher" value={form.publisher} onChange={(e) => handleInputChange("publisher", e.target.value)} />
                <input className="form-control" placeholder="ISBN" value={form.isbn} onChange={(e) => handleInputChange("isbn", e.target.value)} />
                <input className="form-control" placeholder="Classification" value={form.classification} onChange={(e) => handleInputChange("classification", e.target.value)} />
                <input className="form-control" placeholder="Category" value={form.category} onChange={(e) => handleInputChange("category", e.target.value)} />
                <input
                  type="number"
                  min="1"
                  className="form-control"
                  placeholder="Page Count"
                  value={form.pageCount}
                  onChange={(e) => handleInputChange("pageCount", e.target.value)}
                />
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  className="form-control"
                  placeholder="Price"
                  value={form.price}
                  onChange={(e) => handleInputChange("price", e.target.value)}
                />

                <div className="d-flex gap-2 mt-2">
                  <button type="submit" className="btn btn-primary" disabled={saving}>
                    {isEditing ? "Update Book" : "Add Book"}
                  </button>
                  {isEditing && (
                    <button type="button" className="btn btn-outline-secondary" onClick={resetForm} disabled={saving}>
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>
        </div>

        <div className="col-lg-7">
          <div className="card">
            <div className="card-body">
              <h5 className="card-title mb-3">Current Books</h5>

              {loading ? (
                <p className="text-secondary mb-0">Loading books...</p>
              ) : (
                <div className="table-responsive">
                  <table className="table table-sm align-middle">
                    <thead>
                      <tr>
                        <th>Title</th>
                        <th>Category</th>
                        <th>Price</th>
                        <th className="text-end">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {books.map((book) => (
                        <tr key={book.bookID}>
                          <td>{book.title}</td>
                          <td>{book.category}</td>
                          <td>${book.price.toFixed(2)}</td>
                          <td className="text-end">
                            <div className="d-inline-flex gap-2">
                              <button className="btn btn-outline-primary btn-sm" onClick={() => startEdit(book)} disabled={saving}>
                                Edit
                              </button>
                              <button className="btn btn-outline-danger btn-sm" onClick={() => handleDelete(book.bookID)} disabled={saving}>
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminBooksPage;
