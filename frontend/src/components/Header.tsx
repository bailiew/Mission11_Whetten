function Header() {
    return (
        <div className="d-flex align-items-center justify-content-center gap-3 mb-4">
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
    )
}

export default Header;