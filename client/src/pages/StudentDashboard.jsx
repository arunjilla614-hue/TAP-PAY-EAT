import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';
import { Wallet, CreditCard, History, ShoppingBag, Plus } from 'lucide-react';

const StudentDashboard = () => {
  const { user } = useContext(AuthContext);
  const [balance, setBalance] = useState(0);
  const [rechargeAmount, setRechargeAmount] = useState('');
  const [transactions, setTransactions] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState('wallet');

  const config = { headers: { Authorization: `Bearer ${user.token}` } };

  useEffect(() => {
    fetchUserData();
    fetchTransactions();
    fetchVendors();
    fetchOrders();
  }, []);

  const fetchUserData = async () => {
    try {
      const { data } = await axios.get('http://localhost:5000/api/auth/me', config);
      setBalance(data.walletBalance);
    } catch (error) { console.error(error); }
  };

  const fetchTransactions = async () => {
    try {
      const { data } = await axios.get('http://localhost:5000/api/wallet/transactions', config);
      setTransactions(data);
    } catch (error) { console.error(error); }
  };

  const fetchVendors = async () => {
    try {
      const { data } = await axios.get('http://localhost:5000/api/student/vendors');
      setVendors(data);
    } catch (error) { console.error(error); }
  };

  const fetchMenuItems = async (vendorId) => {
    try {
      const { data } = await axios.get(`http://localhost:5000/api/vendor/items/${vendorId}`);
      setMenuItems(data);
      setSelectedVendor(vendorId);
    } catch (error) { console.error(error); }
  };

  const fetchOrders = async () => {
    try {
      const { data } = await axios.get('http://localhost:5000/api/student/orders', config);
      setOrders(data);
    } catch (error) { console.error(error); }
  };

  const handleRecharge = async (e) => {
    e.preventDefault();
    if (Number(rechargeAmount) < 50) return alert('Minimum recharge amount is ₹50');
    try {
      const { data } = await axios.post('http://localhost:5000/api/wallet/recharge', { amount: Number(rechargeAmount) }, config);
      setBalance(data.balance);
      setRechargeAmount('');
      fetchTransactions();
      alert('Recharge successful!');
    } catch (error) { alert(error.response?.data?.message || 'Recharge failed'); }
  };

  const addToCart = (item) => {
    const existing = cart.find(c => c.itemId === item._id);
    if (existing) {
      setCart(cart.map(c => c.itemId === item._id ? { ...c, quantity: c.quantity + 1 } : c));
    } else {
      setCart([...cart, { itemId: item._id, name: item.name, price: item.price, quantity: 1 }]);
    }
  };

  const placeOrder = async () => {
    try {
      const { data } = await axios.post('http://localhost:5000/api/student/orders', {
        vendorId: selectedVendor,
        items: cart
      }, config);
      setBalance(data.balance);
      setCart([]);
      fetchTransactions();
      fetchOrders();
      alert('Order placed successfully! Amount deducted from smart card.');
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to place order');
    }
  };

  const cartTotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
        <button className={activeTab === 'wallet' ? 'btn-primary' : 'btn-secondary'} onClick={() => setActiveTab('wallet')}><Wallet size={18} style={{marginRight: '8px', verticalAlign: 'middle'}}/> Smart Wallet</button>
        <button className={activeTab === 'order' ? 'btn-primary' : 'btn-secondary'} onClick={() => setActiveTab('order')}><ShoppingBag size={18} style={{marginRight: '8px', verticalAlign: 'middle'}}/> Order Food</button>
        <button className={activeTab === 'history' ? 'btn-primary' : 'btn-secondary'} onClick={() => setActiveTab('history')}><History size={18} style={{marginRight: '8px', verticalAlign: 'middle'}}/> History</button>
      </div>

      {activeTab === 'wallet' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
          <div className="card" style={{ background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)', border: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <h3 style={{ color: 'var(--text-muted)' }}>Smart Card</h3>
              <CreditCard size={32} color="var(--primary)" />
            </div>
            <h1 style={{ fontSize: '3rem', marginBottom: '1rem' }}>₹{balance}</h1>
            <p style={{ color: 'var(--text-muted)', fontFamily: 'monospace' }}>{user.cardId}</p>
            <p style={{ marginTop: '1rem' }}>{user.name} • {user.branch} • {user.rollNumber}</p>
          </div>

          <div className="card">
            <h3 style={{ marginBottom: '1.5rem' }}>Recharge Wallet</h3>
            <form onSubmit={handleRecharge}>
              <div className="input-group">
                <label className="input-label">Amount (Min ₹50)</label>
                <input type="number" className="input-field" value={rechargeAmount} onChange={(e) => setRechargeAmount(e.target.value)} required min="50" />
              </div>
              <button type="submit" className="btn-primary" style={{ width: '100%' }}><Plus size={18} style={{verticalAlign: 'middle'}}/> Add Money</button>
            </form>
          </div>
        </div>
      )}

      {activeTab === 'order' && (
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
          <div>
            <h3 style={{ marginBottom: '1rem' }}>Select Canteen</h3>
            <div style={{ display: 'flex', gap: '1rem', overflowX: 'auto', paddingBottom: '1rem' }}>
              {vendors.map(v => (
                <div key={v._id} className="card" style={{ cursor: 'pointer', minWidth: '200px', border: selectedVendor === v._id ? '2px solid var(--primary)' : '1px solid var(--border)' }} onClick={() => fetchMenuItems(v._id)}>
                  <h4>{v.shopName}</h4>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{v.name}</p>
                </div>
              ))}
            </div>

            {selectedVendor && (
              <div style={{ marginTop: '2rem' }}>
                <h3 style={{ marginBottom: '1rem' }}>Menu</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
                  {menuItems.map(item => (
                    <div key={item._id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                      <div>
                        <h4 style={{ marginBottom: '0.5rem' }}>{item.name}</h4>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1rem' }}>{item.description}</p>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontWeight: 'bold', fontSize: '1.2rem', color: 'var(--secondary)' }}>₹{item.price}</span>
                        <button className="btn-secondary" style={{ padding: '0.4rem 0.8rem' }} onClick={() => addToCart(item)} disabled={!item.isAvailable}>
                          {item.isAvailable ? 'Add' : 'Out'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="card" style={{ height: 'fit-content' }}>
            <h3 style={{ marginBottom: '1.5rem' }}>Current Order</h3>
            {cart.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>Tap items to add to cart.</p>
            ) : (
              <>
                {cart.map((item, idx) => (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>
                    <span>{item.name} x {item.quantity}</span>
                    <span>₹{item.price * item.quantity}</span>
                  </div>
                ))}
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1.5rem', fontWeight: 'bold', fontSize: '1.2rem' }}>
                  <span>Total</span>
                  <span>₹{cartTotal}</span>
                </div>
                <button className="btn-primary" style={{ width: '100%', marginTop: '1.5rem' }} onClick={placeOrder}>
                  Tap to Pay
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {activeTab === 'history' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
          <div className="card">
            <h3 style={{ marginBottom: '1.5rem' }}>Recent Orders</h3>
            {orders.map(o => (
              <div key={o._id} style={{ padding: '1rem', borderBottom: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <strong>{o.vendorId?.shopName}</strong>
                  <span style={{ color: o.status === 'completed' ? 'var(--success)' : 'var(--secondary)' }}>{o.status.toUpperCase()}</span>
                </div>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{o.items.map(i => `${i.quantity}x ${i.name}`).join(', ')}</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem', fontSize: '0.9rem' }}>
                  <span>₹{o.totalAmount}</span>
                  <span>{new Date(o.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="card">
            <h3 style={{ marginBottom: '1.5rem' }}>Wallet Transactions</h3>
            {transactions.map(t => (
              <div key={t._id} style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem', borderBottom: '1px solid var(--border)' }}>
                <div>
                  <div style={{ fontWeight: 'bold', textTransform: 'capitalize' }}>{t.type}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{new Date(t.createdAt).toLocaleDateString()} - {t.reference}</div>
                </div>
                <div style={{ fontWeight: 'bold', color: t.type === 'recharge' ? 'var(--success)' : 'var(--danger)' }}>
                  {t.type === 'recharge' ? '+' : '-'}₹{t.amount}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;
