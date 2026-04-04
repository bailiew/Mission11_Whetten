import { useEffect, useState } from 'react';
import { API_BASE_URL } from '../config/api';
// import './BookFilter.css';

// Fetches book categories from the API and renders checkboxes for filtering
function CategoryFilter({
    selectedCategories,
    setSelectedCategories,
}: {
    selectedCategories: string[];
    setSelectedCategories: (categories: string[]) => void;

}) {
    const [categories, setCategories] = useState<string[]>([]);

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const response = await fetch(
                    `${API_BASE_URL}/Book/GetCategories`
                );
                const data = await response.json();
                console.log('Fetched categories:', data);
                setCategories(data);
            } catch (error) {
                console.error('Error fetching categories', error);
            }
        };

        fetchCategories();
    }, []);

    function handleCheckboxChange({ target }: { target: HTMLInputElement }) {
        const updatedCategories = selectedCategories.includes(target.value)
          ? selectedCategories.filter((x) => x !== target.value)
          : [...selectedCategories, target.value];
        setSelectedCategories(updatedCategories);
    }

    return (
        <div className="card p-3 text-start" style={{ borderRadius: '12px', border: '1px solid #d9e2ec', boxShadow: '0 8px 24px rgba(15,23,42,0.08)' }}>
          <h5 className="fw-semibold mb-3" style={{ color: '#0f2d4d' }}>Book Categories</h5>
          <div className="d-flex flex-column gap-2">
            {categories.map((c) => (
              <div key={c} className="form-check">
                <input
                  type="checkbox"
                  id={c}
                  value={c}
                  className="form-check-input"
                  onChange={handleCheckboxChange}
                />
                <label className="form-check-label" style={{ color: '#334155' }} htmlFor={c}>{c}</label>
              </div>
            ))}
          </div>
        </div>
    );
}

export default CategoryFilter;