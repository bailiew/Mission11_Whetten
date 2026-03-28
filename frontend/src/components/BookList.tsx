import { useState, useEffect } from "react";
import { type Book } from "../types/Book";
import "./BookList.css"
import { useNavigate, useSearchParams } from 'react-router-dom';

// Displays books with server-side paging, sorting, and category filtering
function BookList({ selectedCategories }: { selectedCategories: string[] }) 
    {
    // Reads pageNum/pageSize from URL so "Continue Shopping" returns to the correct page
    const [searchParams] = useSearchParams();
    const [books, setBooks] = useState<Book[]>([]);
    const [pageSize, setPageSize] = useState<number>(Number(searchParams.get('pageSize')) || 5);
    const [pageNum, setPageNum] = useState<number>(Number(searchParams.get('pageNum')) || 1);
    const [totalItems, setTotalItems] = useState<number>(0);
    const [totalPages, setTotalPages] = useState<number>(0);
    const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
    const [loading, setLoading] = useState<boolean>(true);
    const navigate = useNavigate();

    useEffect(() => {
        setPageNum(1);
    }, [selectedCategories]);

    // Fetch books from API whenever paging, sorting, or category filters change
    useEffect(() => {
        const fetchBooks = async () => {
            
            setLoading(true);
            const categoryParams = selectedCategories
                .map((cat) => `categories=${encodeURIComponent(cat)}`)
                .join('&');

        const response = await fetch(
            `http://localhost:5221/book/AllBooks?pageSize=${pageSize}&pageNum=${pageNum}&sortOrder=${sortOrder}${selectedCategories.length ? `&${categoryParams}` : ''}`
        );
        const data = await response.json();
        setBooks(data.books);
        setTotalItems(data.totalNumBooks);
        setTotalPages(Math.ceil(data.totalNumBooks / pageSize));
        await new Promise(resolve => setTimeout(resolve, 500));
        setLoading(false);
    };

        fetchBooks();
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