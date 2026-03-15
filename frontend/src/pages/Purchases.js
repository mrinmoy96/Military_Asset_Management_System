import React, { useEffect, useState } from 'react';
import api from '../services/api';
import FilterBar from '../components/FilterBar';

const Purchases = () => {
    const [purchases, setPurchases] = useState([]);
    const [form, setForm] = useState({ base_id: '', equipment_type_id: '', quantity: '', purchase_date: '' });

    useEffect(() => {
        fetchPurchases();
    }, []);

    const fetchPurchases = (filters = {}) => {
        const params = new URLSearchParams(filters).toString();
        api.get(`/purchases?${params}`).then(res => setPurchases(res.data));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        api.post('/purchases', form).then(() => {
            fetchPurchases();
            setForm({ base_id: '', equipment_type_id: '', quantity: '', purchase_date: '' });
        });
    };

    return (
        <div>
            <h1>Purchases</h1>
            <FilterBar onFilter={fetchPurchases} />
            <form onSubmit={handleSubmit}>
                <input type="number" placeholder="Base ID" value={form.base_id} onChange={e => setForm({...form, base_id: e.target.value})} required />
                <input type="number" placeholder="Equipment Type ID" value={form.equipment_type_id} onChange={e => setForm({...form, equipment_type_id: e.target.value})} required />
                <input type="number" placeholder="Quantity" value={form.quantity} onChange={e => setForm({...form, quantity: e.target.value})} required />
                <input type="date" value={form.purchase_date} onChange={e => setForm({...form, purchase_date: e.target.value})} required />
                <button type="submit">Add Purchase</button>
            </form>
            <table>
                <thead>
                    <tr><th>ID</th><th>Base</th><th>Equipment</th><th>Quantity</th><th>Date</th></tr>
                </thead>
                <tbody>
                    {purchases.map(p => (
                        <tr key={p.id}>
                            <td>{p.id}</td>
                            <td>{p.base_name}</td>
                            <td>{p.equipment_name}</td>
                            <td>{p.quantity}</td>
                            <td>{p.purchase_date}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default Purchases;