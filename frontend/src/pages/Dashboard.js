import React, { useEffect, useState } from 'react';
import api from '../services/api';
import FilterBar from '../components/FilterBar';

const Dashboard = () => {
    const [metrics, setMetrics] = useState({});
    const [filters, setFilters] = useState({ date: '', base: '', equipmentType: '' });

    useEffect(() => {
        const params = new URLSearchParams(filters).toString();
        api.get(`/dashboard?${params}`).then(res => setMetrics(res.data));
    }, [filters]);

    return (
        <div>
            <h1>Dashboard</h1>
            <FilterBar filters={filters} setFilters={setFilters} />
            <div className="metrics-grid">
                <div>Opening Balance: {metrics.openingBalance}</div>
                <div>Closing Balance: {metrics.closingBalance}</div>
                <div>Net Movement: {metrics.netMovement}</div>
                <div>Assigned: {metrics.assigned}</div>
                <div>Expended: {metrics.expended}</div>
            </div>
        </div>
    );
};

export default Dashboard;