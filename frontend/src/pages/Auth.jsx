import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const Auth = () => {
    const [role, setRole] = useState('DONOR');
    const [step, setStep] = useState(1);
    const [contact, setContact] = useState('');
    const [otp, setOtp] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [ngoName, setNgoName] = useState('');
    const [isRegistering, setIsRegistering] = useState(false);
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const handleDonorLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            // Bypass OTP sending; directly verify with a dummy code since the backend auto-accepts it
            const res = await api.post('/auth/donor/otp/verify', { contact, otp: '000000' });
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('user', JSON.stringify(res.data.user));
            navigate('/donor-dashboard');
        } catch (err) {
            alert('Login failed');
        }
        setLoading(false);
    };

    const handleNGOAuth = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            // Backend auto-creates or logs in the NGO by email
            const res = await api.post('/auth/ngo/login', { email });
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('user', JSON.stringify(res.data.user));
            navigate('/ngo-dashboard');
        } catch (err) {
            alert('Authentication failed');
        }
        setLoading(false);
    };

    return (
        <div className="main-content flex-col align-center justify-center" style={{ height: '100vh', padding: 0 }}>
            <div className="glass-panel" style={{ width: '100%', maxWidth: '450px', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div style={{ textAlign: 'center' }}>
                    <h2>Welcome to <span style={{ color: 'var(--accent)' }}>DonationConnect</span></h2>
                    <p style={{ color: 'var(--text-muted)' }}>Sign in to make a difference</p>
                </div>

                <div className="flex-row justify-center" style={{ borderBottom: '1px solid var(--border)', paddingBottom: '1rem' }}>
                    <button
                        className={`btn ${role === 'DONOR' ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => setRole('DONOR')}
                        style={{ width: '50%' }}
                    >
                        Donor
                    </button>
                    <button
                        className={`btn ${role === 'NGO' ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => setRole('NGO')}
                        style={{ width: '50%' }}
                    >
                        NGO
                    </button>
                </div>

                {role === 'DONOR' ? (
                    <div>
                        <form onSubmit={handleDonorLogin} className="flex-col">
                            <div style={{ marginBottom: '1rem' }}>
                                <label style={{ color: 'var(--text-muted)' }}>Mobile Number or Email</label>
                                <input
                                    type="text"
                                    className="input-field mt-2"
                                    placeholder="Enter phone or email"
                                    value={contact}
                                    onChange={(e) => setContact(e.target.value)}
                                    required
                                />
                            </div>
                            <button type="submit" className="btn btn-primary" disabled={loading}>
                                {loading ? 'Logging in...' : 'Login Quickly'}
                            </button>
                        </form>
                    </div>
                ) : (
                    <form onSubmit={handleNGOAuth} className="flex-col">
                        <div style={{ marginBottom: '1rem' }}>
                            <label style={{ color: 'var(--text-muted)' }}>NGO Email Address</label>
                            <input
                                type="email"
                                className="input-field mt-2"
                                placeholder="org@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                        <button type="submit" className="btn btn-primary" disabled={loading}>
                            {loading ? 'Processing...' : 'Login as NGOA'}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
};

export default Auth;
