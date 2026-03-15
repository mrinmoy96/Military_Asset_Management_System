import React, { useEffect, useState } from 'react';
import api from '../services/api';
import FilterBar from '../components/FilterBar';

const Assignments = () => {
    const [assignments, setAssignments] = useState([]);
    const [form, setForm] = useState({ asset_id: '', assigned_to: '', base_id: '' });

    useEffect(() => {
        fetchAssignments();
    }, []);

    const fetchAssignments = (filters = {}) => {
        const params = new URLSearchParams(filters).toString();
        api.get(`/assignments?${params}`).then(res => setAssignments(res.data));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        api.post('/assignments', form).then(() => {
            fetchAssignments();
            setForm({ asset_id: '', assigned_to: '', base_id: '' });
        });
    };

    const handleReturn = (id) => {
        api.put(`/assignments/${id}/return`).then(() => fetchAssignments());
    };

    return (
        <div>
            <h1>Assignments</h1>
            <FilterBar onFilter={fetchAssignments} />
            <form onSubmit={handleSubmit}>
                <input
                    type="number"
                    placeholder="Asset ID"
                    value={form.asset_id}
                    onChange={e => setForm({ ...form, asset_id: e.target.value })}
                    required
                />
                <input
                    type="text"
                    placeholder="Assigned To"
                    value={form.assigned_to}
                    onChange={e => setForm({ ...form, assigned_to: e.target.value })}
                    required
                />
                <input
                    type="number"
                    placeholder="Base ID"
                    value={form.base_id}
                    onChange={e => setForm({ ...form, base_id: e.target.value })}
                    required
                />
                <button type="submit">Assign Asset</button>
            </form>
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Asset</th>
                        <th>Assigned To</th>
                        <th>Base</th>
                        <th>Assigned By</th>
                        <th>Assigned At</th>
                        <th>Returned At</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    {assignments.map(a => (
                        <tr key={a.id}>
                            <td>{a.id}</td>
                            <td>{a.asset_name}</td>
                            <td>{a.assigned_to}</td>
                            <td>{a.base_name}</td>
                            <td>{a.assigned_by_name}</td>
                            <td>{new Date(a.assigned_at).toLocaleString()}</td>
                            <td>{a.returned_at ? new Date(a.returned_at).toLocaleString() : '-'}</td>
                            <td>
                                {!a.returned_at && (
                                    <button onClick={() => handleReturn(a.id)}>Return</button>
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default Assignments;