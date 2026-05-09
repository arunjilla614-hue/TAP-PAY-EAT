import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';
import { Users, BarChart, Activity, Trash2 } from 'lucide-react';

const AdminDashboard = () => {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState({ totalStudents: 0, totalVendors: 0, totalOrders: 0, totalRevenue: 0 });
  const [users, setUsers] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');

  const config = { headers: { Authorization: `Bearer ${user.token}` } };

  useEffect(() => {
    fetchStats();
    fetchUsers();
    fetchTransactions();
  }, []);

  const fetchStats = async () => {
    try {
      const { data } = await axios.get('http://localhost:5000/api/admin/stats', config);
      setStats(data);
    } catch (error) { console.error(error); }
  };

  const fetchUsers = async () => {
    try {
      const { data } = await axios.get('http://localhost:5000/api/admin/users', config);
      setUsers(data);
    } catch (error) { console.error(error); }
  };

  const fetchTransactions = async () => {
    try {
      const { data } = await axios.get('http://localhost:5000/api/admin/transactions', config);
      setTransactions(data);
    } catch (error) { console.error(error); }
  };

  const deleteUser = async (id) => {
    if (!window.confirm('Delete this user?')) return;
    try {
      await axios.delete(`http://localhost:5000/api/admin/users/${id}`, config);
      fetchUsers();
      fetchStats();
    } catch (error) { console.error(error); }
  };

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
        <button className={activeTab === 'overview' ? 'btn-primary' : 'btn-secondary'} onClick={() => setActiveTab('overview')}>
          <BarChart size={18} style={{marginRight: '8px', verticalAlign: 'middle'}}/> Overview
        </button>
        <button className={activeTab === 'users' ? 'btn-primary' : 'btn-secondary'} onClick={() => setActiveTab('users')}>
          <Users size={18} style={{marginRight: '8px', verticalAlign: 'middle'}}/> Manage Users
        </button>
        <button className={activeTab === 'transactions' ? 'btn-primary' : 'btn-secondary'} onClick={() => setActiveTab('transactions')}>
          <Activity size={18} style={{marginRight: '8px', verticalAlign: 'middle'}}/> System Logs
        </button>
      </div>

      {activeTab === 'overview' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
          <div className="card" style={{ borderLeft: '4px solid var(--primary)' }}>
            <h3 style={{ color: 'var(--text-muted)' }}>Total Students</h3>
            <h1 style={{ fontSize: '2.5rem', margin: '0.5rem 0' }}>{stats.totalStudents}</h1>
          </div>
          <div className="card" style={{ borderLeft: '4px solid var(--secondary)' }}>
            <h3 style={{ color: 'var(--text-muted)' }}>Total Vendors</h3>
            <h1 style={{ fontSize: '2.5rem', margin: '0.5rem 0' }}>{stats.totalVendors}</h1>
          </div>
          <div className="card" style={{ borderLeft: '4px solid var(--success)' }}>
            <h3 style={{ color: 'var(--text-muted)' }}>Total Orders</h3>
            <h1 style={{ fontSize: '2.5rem', margin: '0.5rem 0' }}>{stats.totalOrders}</h1>
          </div>
          <div className="card" style={{ borderLeft: '4px solid #3b82f6' }}>
            <h3 style={{ color: 'var(--text-muted)' }}>Total Revenue</h3>
            <h1 style={{ fontSize: '2.5rem', margin: '0.5rem 0' }}>₹{stats.totalRevenue}</h1>
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="card">
          <h3 style={{ marginBottom: '1.5rem' }}>All Users</h3>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)' }}>
                  <th style={{ padding: '1rem 0' }}>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u._id} style={{ borderBottom: '1px solid var(--surface-light)' }}>
                    <td style={{ padding: '1rem 0' }}>{u.name}</td>
                    <td>{u.email}</td>
                    <td>
                      <span style={{ 
                        background: u.role === 'admin' ? 'rgba(239, 68, 68, 0.1)' : u.role === 'vendor' ? 'rgba(255, 142, 83, 0.1)' : 'rgba(16, 185, 129, 0.1)',
                        color: u.role === 'admin' ? 'var(--danger)' : u.role === 'vendor' ? 'var(--secondary)' : 'var(--success)',
                        padding: '0.2rem 0.5rem', borderRadius: '4px', textTransform: 'uppercase', fontSize: '0.8rem'
                      }}>
                        {u.role}
                      </span>
                    </td>
                    <td>
                      {u._id !== user._id && (
                        <button onClick={() => deleteUser(u._id)} style={{ background: 'transparent', color: 'var(--danger)', border: 'none', cursor: 'pointer' }}>
                          <Trash2 size={18} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'transactions' && (
        <div className="card">
          <h3 style={{ marginBottom: '1.5rem' }}>System Transactions</h3>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)' }}>
                  <th style={{ padding: '1rem 0' }}>User</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map(t => (
                  <tr key={t._id} style={{ borderBottom: '1px solid var(--surface-light)' }}>
                    <td style={{ padding: '1rem 0' }}>{t.userId?.name} <span style={{fontSize: '0.8rem', color: 'var(--text-muted)'}}>({t.userId?.role})</span></td>
                    <td>
                      <span style={{ 
                        color: t.type === 'recharge' ? 'var(--success)' : 'var(--danger)',
                        textTransform: 'capitalize'
                      }}>{t.type}</span>
                    </td>
                    <td style={{ fontWeight: 'bold' }}>₹{t.amount}</td>
                    <td>{new Date(t.createdAt).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
