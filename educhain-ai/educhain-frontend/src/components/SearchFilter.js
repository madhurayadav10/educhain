import { useState } from "react";

export default function SearchFilter({
  onSearch,
  onFilter,
  filterOptions = [],
  placeholder = "Search...",
  filterPlaceholder = "Filter by",
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");

  const handleSearch = (e) => {
    const val = e.target.value;
    setQuery(val);
    onSearch?.(val);
  };

  const handleFilter = (e) => {
    const val = e.target.value;
    setFilter(val);
    onFilter?.(val);
  };

  return (
    <div className="search-filter-bar">
      <div className="search-box">
        <span className="search-icon">🔍</span>
        <input
          type="text"
          className="form-input"
          placeholder={placeholder}
          value={query}
          onChange={handleSearch}
        />
      </div>
      {filterOptions.length > 0 && (
        <select className="form-input filter-select" value={filter} onChange={handleFilter}>
          <option value="all">{filterPlaceholder}</option>
          {filterOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      )}
    </div>
  );
}

