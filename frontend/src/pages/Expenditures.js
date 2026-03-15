import React, { useEffect, useState } from 'react';
import api from '../services/api';
import FilterBar from '../components/FilterBar';

const Expenditures = () => {
    const [expenditures, setExpenditures] = useState([]);
    const [form, setForm] = useState({ asset_id: '', base_id: '', quantity: 1, reason: '' });

    useEffect(() => {
        fetchExpenditures();
    }, []);

    const fetchExpenditures = (filters = {}) => {
        const params = new URLSearchParams(filters).toString();
        api.get(`/expenditures?${params}`).then(res => setExpenditures(res.data));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        api.post('/expenditures', form).then(() => {
            fetchExpenditures();
            setForm({ asset_id: '', base_id: '', quantity: 1, reason: '' });
        });
    };

    return (
        <div>
            <h1>Expenditures</h1>
            <FilterBar onFilter={fetchExpenditures} />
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
                    placeholder="Base ID"
                    value={form.base_id}
                    onChange={e => setForm({ ...form, base_id: e.target.value })}
                    required
                />
                <input
                    type="number"
                    placeholder="Quantity"
                    value={form.quantity}
                    onChange={e => setForm({ ...form, quantity: e.target.value })}
                    min="1"
                    required
                />
                <input
                    type="text"
                    placeholder="Reason"
                    value={form.reason}
                    onChange={e => setForm({ ...form, reason: e.target.value })}
                />
                <button type="submit">Record Expenditure</button>
            </form>
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Asset</th>
                        <th>Base</th>
                        <th>Quantity</th>
                        <th>Reason</th>
                        <th>Expended By</th>
                        <th>Expended At</th>
                    </tr>
                </thead>
                <tbody>
                    {expenditures.map(e => (
                        <tr key={e.id}>
                            <td>{e.id}</td>
                            <td>{e.asset_name}</td>
                            <td>{e.base_name}</td>
                            <td>{e.quantity}</td>
                            <td>{e.reason}</td>
                            <td>{e.expended_by_name}</td>
                            <td>{new Date(e.expended_at).toLocaleString()}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default Expenditures;