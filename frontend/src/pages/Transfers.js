import React, { useEffect, useState } from 'react';
import api from '../services/api';
import FilterBar from '../components/FilterBar';

const Transfers = () => {
    const [transfers, setTransfers] = useState([]);
    const [form, setForm] = useState({ asset_id: '', to_base_id: '' });

    useEffect(() => {
        fetchTransfers();
    }, []);

    const fetchTransfers = (filters = {}) => {
        const params = new URLSearchParams(filters).toString();
        api.get(`/transfers?${params}`).then(res => setTransfers(res.data));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        api.post('/transfers', form).then(() => {
            fetchTransfers();
            setForm({ asset_id: '', to_base_id: '' });
        });
    };

    return (
        <div>
            <h1>Transfers</h1>
            <FilterBar onFilter={fetchTransfers} />
            <form onSubmit={handleSubmit}>
                <input
                    type="number"
                    placeholder="Asset ID"
                    value={form.asset_id}
                    onChange={e => setForm({ ...form, asset_id: e.target.value })}
                    required
                />
                <input
                    type="number"
                    placeholder="Destination Base ID"
                    value={form.to_base_id}
                    onChange={e => setForm({ ...form, to_base_id: e.target.value })}
                    required
                />
                <button type="submit">Initiate Transfer</button>
            </form>
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Asset</th>
                        <th>From Base</th>
                        <th>To Base</th>
                        <th>Status</th>
                        <th>Transferred At</th>
                        <th>Completed At</th>
                        <th>Transferred By</th>
                    </tr>
                </thead>
                <tbody>
                    {transfers.map(t => (
                        <tr key={t.id}>
                            <td>{t.id}</td>
                            <td>{t.asset_name}</td>
                            <td>{t.from_base}</td>
                            <td>{t.to_base}</td>
                            <td>{t.status}</td>
                            <td>{new Date(t.transferred_at).toLocaleString()}</td>
                            <td>{t.completed_at ? new Date(t.completed_at).toLocaleString() : '-'}</td>
                            <td>{t.transferred_by_name || t.transferred_by}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default Transfers;