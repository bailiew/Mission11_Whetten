import { useState, useEffect, useRef } from "react";
import { type Book } from "../types/Book";
import "./BookList.css"
import { useNavigate, useSearchParams } from 'react-router-dom';
import { API_BASE_URL } from "../config/api";

// Displays books with server-side paging, sorting, and category filtering
function BookList({ selectedCategories }: { selectedCategories: string[] }) 
    {
    // Reads pageNum/pageSize from URL so "Continue Shopping" returns to the correct page
    const [searchParams] = useSearchParams();
    const [books, setBooks] = useState<Book[]>([]);
    const [pageSize, setPageSize] = useState<number>(Number(searchParams.get('pageSize')) || 5);
    const [pageNum, setPageNum] = useState<number>(Number(searchParams.get('pageNum')) || 1);
    const [totalPages, setTotalPages] = useState<number>(0);
    const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
    const [loading, setLoading] = useState<boolean>(true);
    const [loadError, setLoadError] = useState<string>("");
    const navigate = useNavigate();
    // Tracks the newest fetch so older responses can't overwrite fresh state.
    const requestIdRef = useRef(0);

    // Fetch books from API whenever paging, sorting, or category filters change
    useEffect(() => {
        // Abort any in-flight request when dependencies change.
        const abortController = new AbortController();
        const currentRequestId = ++requestIdRef.current;

        const fetchBooks = async () => {
            
            setLoading(true);
            setLoadError("");
            const categoryParams = selectedCategories
                .map((cat) => `categories=${encodeURIComponent(cat)}`)
                .join('&');

            try {
                const response = await fetch(
                    `${API_BASE_URL}/Book/AllBooks?pageSize=${pageSize}&pageNum=${pageNum}&sortOrder=${sortOrder}${selectedCategories.length ? `&${categoryParams}` : ''}`,
                    { signal: abortController.signal }
                );

                if (!response.ok) {
                    throw new Error(`Request failed with status ${response.status}`);
                }

                const data = await response.json();
                if (currentRequestId !== requestIdRef.current) {
                    return;
                }

                // If a new filter leaves the user on an out-of-range page,
                // jump back to page 1 and refetch instead of showing empty results.
                if (data.totalNumBooks > 0 && data.books.length === 0 && pageNum > 1) {
                    setPageNum(1);
                    return;
                }

                setBooks(data.books);
                setTotalPages(Math.ceil(data.totalNumBooks / pageSize));
                await new Promise(resolve => setTimeout(resolve, 500));
            } catch (error) {
                // Ignore expected cancellation errors when a new request replaces this one.
                if (abortController.signal.aborted) {
                    return;
                }
                console.error("Failed to load books:", error);
                setBooks([]);
                setTotalPages(0);
                setLoadError("Unable to load books right now. Please refresh and try again.");
            } finally {
                if (currentRequestId === requestIdRef.current) {
                    setLoading(false);
                }
            }
        };

        fetchBooks();

        return () => {
            abortController.abort();
        };
    }, [pageSize, pageNum, sortOrder, selectedCategories]);

    return (
        <>
            <div className="container py-4">
                <div className="d-flex justify-content-center mb-4">
                    <label className="d-inline-flex align-items-center gap-2 flex-nowrap text-nowrap fw-semibold">
                        Sort by title:
                        <select
                            className="form-select form-select-sm w-auto"
                            value={sortOrder}
                            onChange={(e) => {
                                // Reset to page 1 when sort changes.
                                setSortOrder(e.target.value as "asc" | "desc");
                                setPageNum(1);
                            }}
                        >
                            <option value="asc">A-Z</option>
                            <option value="desc">Z-A</option>
                        </select>
                    </label>
                </div>
                {/* Bootstrap Spinner - displays spinner while books are loading (Because the database is small and loads quickly I've added some artificial loading time to show proof of concept) */}
                {loading ? (
                    <div className="d-flex justify-content-center my-4">
                        <div className="spinner-border text-primary" role="status">
                            <span className="visually-hidden">Loading...</span>
                        </div>
                    </div>
                ) : loadError ? (
                    <p className="text-danger text-center my-4">{loadError}</p>
                ) : books.length === 0 ? (
                    <p className="text-secondary text-center my-4">No books match the selected categories.</p>
                ) : (
                
                books.map((b) => (
                // display information for each book in database
                <div className="card project-card" key={b.bookID}>
                    <h3 className="card-title">{b.title}</h3>
                    <div className="card-body">
                        <ul className="list-unstyled">
                            <li>
                                <strong>Author: </strong>
                                {b.author}
                            </li>
                            <li>
                                <strong>Publisher: </strong>
                                {b.publisher}
                            </li>
                            <li>
                                <strong>ISBN: </strong>
                                {b.isbn}
                            </li>
                            <li>
                                <strong>Classification/Category: </strong>
                                {b.classification} / {b.category}
                            </li>
                            <li>
                                <strong>Number of Pages: </strong>
                                {b.pageCount}
                            </li>
                            <li>
                                <strong>Price: </strong>
                                ${b.price}
                            </li>
                        </ul>
                        <br/>
                        {/* Passes pageNum/pageSize as state so the cart can navigate back to this page */}
                        <button className='btn btn-success' onClick={() => navigate(`/addToCart/${b.title}/${b.bookID}/${b.price}`, { state: { pageNum, pageSize } })}>Add to Cart</button>
                    </div>
                </div>
                ))
            
            )}

                <nav className="d-flex justify-content-center my-3">
                    <ul className="pagination pagination-sm">
                        <li className={`page-item ${pageNum === 1 ? 'disabled' : ''}`}>
                            <button className="page-link" onClick={() => setPageNum(pageNum - 1)}>Previous</button>
                        </li>
                        {[...Array(totalPages)].map((_, i) => (
                            <li className={`page-item ${pageNum === i + 1 ? 'active' : ''}`} key={i + 1}>
                                <button className="page-link" onClick={() => setPageNum(i + 1)}>{i + 1}</button>
                            </li>
                        ))}
                        <li className={`page-item ${pageNum === totalPages ? 'disabled' : ''}`}>
                            <button className="page-link" onClick={() => setPageNum(pageNum + 1)}>Next</button>
                        </li>
                    </ul>
                </nav>

                <label className="results-label d-inline-flex align-items-center gap-2 flex-nowrap text-nowrap">
                    Results per page:
                    <select className="form-select form-select-sm w-auto" value={pageSize}
                    onChange={(p) => {
                        // Reset to page 1 when page size changes.
                        setPageSize(Number(p.target.value));
                        setPageNum(1);
                    }}
                    >
                        <option value="5">5</option>
                        <option value="10">10</option>
                        <option value="20">20</option>
                    </select>
                </label>
            </div>
        </>
    )

}

export default BookList;