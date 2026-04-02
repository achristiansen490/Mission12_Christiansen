interface CategoryFilterProps {
  // All categories returned by the backend.
  categories: string[];
  // Categories currently selected by the user.
  selectedCategories: string[];
  // Callback to toggle a category in parent state.
  onCategoryToggle: (category: string) => void;
}

function CategoryFilter({
  categories,
  selectedCategories,
  onCategoryToggle,
}: CategoryFilterProps) {
  return (
    // Bootstrap accordion wraps the filter panel.
    <div className="accordion" id="categoryAccordion">
      <div className="accordion-item shadow-sm">
        <h2 className="accordion-header">
          {/* Accordion trigger button controls the collapse region below. */}
          <button
            className="accordion-button"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#categoryCollapse"
            aria-expanded="true"
            aria-controls="categoryCollapse"
          >
            Filter by Category
          </button>
        </h2>
        <div
          id="categoryCollapse"
          className="accordion-collapse collapse show"
          data-bs-parent="#categoryAccordion"
        >
          {/* Collapsible body that contains the checkbox list. */}
          <div className="accordion-body">
            {/* Friendly fallback if categories did not load. */}
            {categories.length === 0 && (
              <p className="text-secondary mb-0">No categories found.</p>
            )}
            {categories.map((category) => {
              // Build a stable, HTML-safe id so label clicks toggle the checkbox.
              const inputId = `category-${category.replace(/\s+/g, '-').toLowerCase()}`;

              return (
                <div className="form-check mb-2" key={category}>
                  {/* Controlled checkbox reflects selectedCategories state from parent. */}
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id={inputId}
                    checked={selectedCategories.includes(category)}
                    onChange={() => onCategoryToggle(category)}
                  />
                  {/* Connected label improves accessibility and click target size. */}
                  <label className="form-check-label" htmlFor={inputId}>
                    {category}
                  </label>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default CategoryFilter;
