import React, { useState } from 'react';

const FilterBar = ({ onFilter }) => {
    const [filters, setFilters] = useState({
        dateFrom: '',
        dateTo: '',
        base: '',
        equipmentType: '',
        status: '' // optional for transfers
    });

    const handleChange = (e) => {
        setFilters({ ...filters, [e.target.name]: e.target.value });
    };

    const applyFilters = () => {
        // Remove empty values
        const activeFilters = Object.fromEntries(
            Object.entries(filters).filter(([_, v]) => v !== '')
        );
        onFilter(activeFilters);
    };

    return (
        <div className="filter-bar">
            <input
                type="date"
                name="dateFrom"
                value={filters.dateFrom}
                onChange={handleChange}
                placeholder="From Date"
            />
            <input
                type="date"
                name="dateTo"
                value={filters.dateTo}
                onChange={handleChange}
                placeholder="To Date"
            />
            <input
                type="number"
                name="base"
                value={filters.base}
                onChange={handleChange}
                placeholder="Base ID"
            />
            <input
                type="number"
                name="equipmentType"
                value={filters.equipmentType}
                onChange={handleChange}
                placeholder="Equipment Type ID"
            />
            <input
                type="text"
                name="status"
                value={filters.status}
                onChange={handleChange}
                placeholder="Status"
            />
            <button onClick={applyFilters}>Apply Filters</button>
        </div>
    );
};

export default FilterBar;