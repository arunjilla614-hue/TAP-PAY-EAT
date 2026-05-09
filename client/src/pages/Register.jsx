import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', role: 'student', 
    mobileNumber: '', branch: '', rollNumber: '', shopName: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    if (formData.role === 'student' && !formData.email.endsWith('@college.edu')) {
      setError('Students must use a @college.edu email');
      setLoading(false);
      return;
    }

    const res = await register(formData);
    if (res.success) {
      navigate('/');
    } else {
      setError(res.message);
    }
    setLoading(false);
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '70vh', padding: '2rem 0' }}>
      <div className="card" style={{ width: '100%', maxWidth: '500px' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '2rem' }} className="text-gradient">Create Account</h2>
        
        {error && <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', padding: '0.75rem', borderRadius: '8px', marginBottom: '1rem', border: '1px solid rgba(239, 68, 68, 0.2)' }}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label className="input-label">Role</label>
            <select name="role" className="input-field" value={formData.role} onChange={handleChange}>
              <option value="student">Student</option>
              <option value="vendor">Vendor</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <div className="input-group">
            <label className="input-label">Full Name</label>
            <input type="text" name="name" className="input-field" value={formData.name} onChange={handleChange} required />
          </div>

          <div className="input-group">
            <label className="input-label">Email</label>
            <input type="email" name="email" className="input-field" value={formData.email} onChange={handleChange} required placeholder={formData.role === 'student' ? "student@college.edu" : "email@example.com"} />
          </div>

          <div className="input-group">
            <label className="input-label">Password</label>
            <input type="password" name="password" className="input-field" value={formData.password} onChange={handleChange} required />
          </div>

          {formData.role === 'student' && (
            <>
              <div className="input-group">
                <label className="input-label">Mobile Number</label>
                <input type="text" name="mobileNumber" className="input-field" value={formData.mobileNumber} onChange={handleChange} required />
              </div>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <div className="input-group" style={{ flex: 1 }}>
                  <label className="input-label">Branch</label>
                  <input type="text" name="branch" className="input-field" value={formData.branch} onChange={handleChange} required />
                </div>
                <div className="input-group" style={{ flex: 1 }}>
                  <label className="input-label">Roll Number</label>
                  <input type="text" name="rollNumber" className="input-field" value={formData.rollNumber} onChange={handleChange} required />
                </div>
              </div>
            </>
          )}

          {formData.role === 'vendor' && (
            <div className="input-group">
              <label className="input-label">Shop Name</label>
              <input type="text" name="shopName" className="input-field" value={formData.shopName} onChange={handleChange} required />
            </div>
          )}

          <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '1rem' }} disabled={loading}>
            {loading ? 'Registering...' : 'Register'}
          </button>
        </form>
        
        <p style={{ textAlign: 'center', marginTop: '1.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 500 }}>Log In here</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
