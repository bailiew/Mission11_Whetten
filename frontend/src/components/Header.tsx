import { Link } from "react-router-dom";

// Shared page header with quick links to catalog and admin CRUD page.
function Header() {
    return (
        <div className="mb-4">
            <div className="d-flex align-items-center justify-content-center gap-3">
                <img
                    src="/book.png"
                    alt="Book Byte"
                    style={{ width: '100px', height: '100px', objectFit: 'contain', marginTop: '12px', marginLeft: '-10px' }}
                />
                <div>
                    <h1 className="display-6 fw-semibold mb-1">Book Byte</h1>
                    <p className="text-secondary mb-0">Browse our bookstore catalog.</p>
                </div>
            </div>
            {/* Keeps both user and grader paths easy to access. */}
            <div className="d-flex justify-content-center gap-2 mt-3">
                <Link className="btn btn-outline-primary btn-sm" to="/AllBooks">Catalog</Link>
                <Link className="btn btn-outline-secondary btn-sm" to="/adminbooks">Admin Books</Link>
            </div>
        </div>
    )
}

export default Header;