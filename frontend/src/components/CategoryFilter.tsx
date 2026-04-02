interface CategoryFilterProps {
  categories: string[];
  selectedCategories: string[];
  onCategoryToggle: (category: string) => void;
}

function CategoryFilter({
  categories,
  selectedCategories,
  onCategoryToggle,
}: CategoryFilterProps) {
  return (
    <div className="accordion" id="categoryAccordion">
      <div className="accordion-item shadow-sm">
        <h2 className="accordion-header">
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
          <div className="accordion-body">
            {categories.length === 0 && (
              <p className="text-secondary mb-0">No categories found.</p>
            )}
            {categories.map((category) => {
              const inputId = `category-${category.replace(/\s+/g, '-').toLowerCase()}`;

              return (
                <div className="form-check mb-2" key={category}>
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id={inputId}
                    checked={selectedCategories.includes(category)}
                    onChange={() => onCategoryToggle(category)}
                  />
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
