import { useState, useEffect } from "react"
import { type Book } from "./types/Book"
import "./BookList.css"

// Displays books with server-side paging and title sorting.
function BookList() {

    // UI state for records, paging, and sort direction.
    const [books, setBooks] = useState<Book[]>([]);
    const [pageSize, setPageSize] = useState<number>(5);
    const [pageNum, setPageNum] = useState<number>(1);
    const [totalPages, setTotalPages] = useState<number>(0);
    const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

    useEffect(() => {
        // Requests the current page from the API whenever paging/sort changes.
        const fetchBooks = async () => {
            const response = await fetch(
                `http://localhost:5221/book/AllBooks?pageSize=${pageSize}&pageNum=${pageNum}&sortOrder=${sortOrder}`
            );
            if (!response.ok) {
                throw new Error(`Failed to fetch books: ${response.status}`);
            }
            const data = await response.json();
            setBooks(data.books);
            setTotalPages(Math.ceil(data.totalNumBooks / pageSize))
        };

        fetchBooks();
    }, [pageSize, pageNum, sortOrder]);

    return (
        <>
            <div className="container py-4">
                <h1 className="display-6 fw-semibold mb-1">Book Byte</h1>
                <p className="text-secondary mb-4">Browse our bookstore catalog.</p>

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
                {books.map((b) => (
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
                    </div>
                </div>
                ))}

                <div className="d-flex justify-content-center align-items-center gap-2 flex-wrap my-3">

                <button className="btn btn-outline-primary btn-sm" disabled={pageNum === 1} onClick={() => setPageNum(pageNum - 1)}>Previous</button>

                {/* Create page buttons from total pages returned by the API. */}
                {[...Array(totalPages)].map((_, i) => (
                    <button className="btn btn-outline-primary btn-sm" key={i + 1} onClick={() => setPageNum(i + 1)} disabled={pageNum === (i + 1)}>
                        {i + 1}
                    </button>
                ))}

                <button className="btn btn-outline-primary btn-sm" disabled={pageNum === totalPages} onClick={() => setPageNum(pageNum + 1)}>Next</button>

                </div>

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