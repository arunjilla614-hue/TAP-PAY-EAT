import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';
import { Utensils, ClipboardList, CheckCircle } from 'lucide-react';

const VendorDashboard = () => {
  const { user } = useContext(AuthContext);
  const [items, setItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState('orders');
  const [newItem, setNewItem] = useState({ name: '', description: '', price: '', isAvailable: true });

  const config = { headers: { Authorization: `Bearer ${user.token}` } };

  useEffect(() => {
    fetchItems();
    fetchOrders();
    const interval = setInterval(fetchOrders, 10000); // Poll for new orders every 10s
    return () => clearInterval(interval);
  }, []);

  const fetchItems = async () => {
    try {
      const { data } = await axios.get('http://localhost:5000/api/vendor/items', config);
      setItems(data);
    } catch (error) { console.error(error); }
  };

  const fetchOrders = async () => {
    try {
      const { data } = await axios.get('http://localhost:5000/api/vendor/orders', config);
      setOrders(data);
    } catch (error) { console.error(error); }
  };

  const handleAddItem = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/vendor/items', newItem, config);
      setNewItem({ name: '', description: '', price: '', isAvailable: true });
      fetchItems();
    } catch (error) { alert('Failed to add item'); }
  };

  const toggleAvailability = async (item) => {
    try {
      await axios.put(`http://localhost:5000/api/vendor/items/${item._id}`, { isAvailable: !item.isAvailable }, config);
      fetchItems();
    } catch (error) { console.error(error); }
  };

  const deleteItem = async (id) => {
    if (!window.confirm('Are you sure?')) return;
    try {
      await axios.delete(`http://localhost:5000/api/vendor/items/${id}`, config);
      fetchItems();
    } catch (error) { console.error(error); }
  };

  const markCompleted = async (id) => {
    try {
      await axios.put(`http://localhost:5000/api/vendor/orders/${id}/status`, { status: 'completed' }, config);
      fetchOrders();
    } catch (error) { console.error(error); }
  };

  const pendingOrders = orders.filter(o => o.status === 'pending');
  const completedOrders = orders.filter(o => o.status === 'completed');

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
        <button className={activeTab === 'orders' ? 'btn-primary' : 'btn-secondary'} onClick={() => setActiveTab('orders')}>
          <ClipboardList size={18} style={{marginRight: '8px', verticalAlign: 'middle'}}/> Live Orders
          {pendingOrders.length > 0 && <span style={{ marginLeft: '8px', background: 'white', color: 'var(--primary)', padding: '2px 8px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: 'bold' }}>{pendingOrders.length}</span>}
        </button>
        <button className={activeTab === 'menu' ? 'btn-primary' : 'btn-secondary'} onClick={() => setActiveTab('menu')}>
          <Utensils size={18} style={{marginRight: '8px', verticalAlign: 'middle'}}/> Manage Menu
        </button>
      </div>

      {activeTab === 'orders' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
          <div>
            <h3 style={{ marginBottom: '1.5rem', color: 'var(--secondary)' }}>Pending Orders</h3>
            {pendingOrders.length === 0 ? <p style={{ color: 'var(--text-muted)' }}>No pending orders.</p> : null}
            {pendingOrders.map(o => (
              <div key={o._id} className="card" style={{ marginBottom: '1rem', borderLeft: '4px solid var(--secondary)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  <div>
                    <strong>{o.studentId?.name} ({o.studentId?.rollNumber})</strong>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{new Date(o.createdAt).toLocaleTimeString()}</div>
                  </div>
                  <span style={{ fontWeight: 'bold', fontSize: '1.2rem' }}>₹{o.totalAmount}</span>
                </div>
                <div style={{ background: 'var(--surface-light)', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}>
                  {o.items.map(i => (
                    <div key={i._id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                      <span>{i.quantity}x {i.name}</span>
                    </div>
                  ))}
                </div>
                <button className="btn-primary" style={{ width: '100%', background: 'var(--success)' }} onClick={() => markCompleted(o._id)}>
                  <CheckCircle size={18} style={{marginRight: '8px', verticalAlign: 'middle'}}/> Mark Completed
                </button>
              </div>
            ))}
          </div>

          <div>
            <h3 style={{ marginBottom: '1.5rem', color: 'var(--success)' }}>Completed Today</h3>
            {completedOrders.slice(0, 10).map(o => (
              <div key={o._id} className="card" style={{ marginBottom: '1rem', opacity: 0.8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <strong>{o.studentId?.name}</strong>
                  <span>₹{o.totalAmount}</span>
                </div>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{o.items.map(i => `${i.quantity}x ${i.name}`).join(', ')}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'menu' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
          <div className="card" style={{ height: 'fit-content' }}>
            <h3 style={{ marginBottom: '1.5rem' }}>Add New Item</h3>
            <form onSubmit={handleAddItem}>
              <div className="input-group">
                <label className="input-label">Item Name</label>
                <input type="text" className="input-field" value={newItem.name} onChange={e => setNewItem({...newItem, name: e.target.value})} required />
              </div>
              <div className="input-group">
                <label className="input-label">Description</label>
                <input type="text" className="input-field" value={newItem.description} onChange={e => setNewItem({...newItem, description: e.target.value})} />
              </div>
              <div className="input-group">
                <label className="input-label">Price (₹)</label>
                <input type="number" className="input-field" value={newItem.price} onChange={e => setNewItem({...newItem, price: e.target.value})} required min="1" />
              </div>
              <button type="submit" className="btn-primary" style={{ width: '100%' }}>Add Item</button>
            </form>
          </div>

          <div>
            <h3 style={{ marginBottom: '1.5rem' }}>Current Menu</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1rem' }}>
              {items.map(item => (
                <div key={item._id} className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <h4 style={{ margin: 0 }}>{item.name}</h4>
                    <strong style={{ color: 'var(--primary)' }}>₹{item.price}</strong>
                  </div>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1rem' }}>{item.description}</p>
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <button 
                      onClick={() => toggleAvailability(item)}
                      style={{ 
                        background: item.isAvailable ? 'var(--success)' : 'var(--surface-light)',
                        color: item.isAvailable ? 'white' : 'var(--text-muted)',
                        padding: '0.3rem 0.8rem', borderRadius: '4px', border: 'none', cursor: 'pointer'
                      }}
                    >
                      {item.isAvailable ? 'Available' : 'Out of Stock'}
                    </button>
                    <button onClick={() => deleteItem(item._id)} style={{ background: 'transparent', color: 'var(--danger)', border: 'none', cursor: 'pointer' }}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VendorDashboard;
