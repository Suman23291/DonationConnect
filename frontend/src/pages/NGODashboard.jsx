import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import api from '../services/api';

// Fix for default marker icon in Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const LocationSelector = ({ position, setPosition }) => {
    useMapEvents({
        click(e) {
            setPosition([e.latlng.lat, e.latlng.lng]);
        },
    });
    return position ? <Marker position={position} /> : null;
};

const NGODashboard = () => {
    const [profile, setProfile] = useState(null);
    const [donations, setDonations] = useState([]);
    const [isEditing, setIsEditing] = useState(false);

    // Form States
    const [urgency, setUrgency] = useState('FLEXIBLE');
    const [radius, setRadius] = useState(5000);
    const [reqItems, setReqItems] = useState('');
    const [position, setPosition] = useState([21.340, 84.020]);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const profileRes = await api.get('/ngos/me');
            const data = profileRes.data;
            setProfile(data);
            setUrgency(data.urgency_level);
            setRadius(data.service_radius);
            setReqItems(data.required_items.join(', '));
            if (data.lat && data.lng) {
                setPosition([parseFloat(data.lat), parseFloat(data.lng)]);
            }

            const donRes = await api.get('/donations/ngo');
            setDonations(donRes.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        try {
            const itemsArray = reqItems.split(',').map(s => s.trim());
            await api.put('/ngos/me/profile', {
                urgency_level: urgency,
                service_radius: radius,
                required_items: itemsArray,
                lat: position[0],
                lng: position[1]
            });
            alert('Profile Updated Successfully!');
            setIsEditing(false);
            fetchData();
        } catch (err) {
            alert('Update failed');
        }
    };

    const handleSendThanks = async (donationId) => {
        try {
            await api.post(`/donations/${donationId}/thank-you`, {
                message_text: "Thank you for your generous contribution!"
            });
            alert("Thank you note sent!");
            fetchData();
        } catch (err) {
            alert(err.response?.data?.error || "Failed to send note");
        }
    };

    return (
        <div className="main-content">
            <header className="flex-row justify-between align-center" style={{ marginBottom: '2rem' }}>
                <div>
                    <h2>Donation<span style={{ color: 'var(--accent)' }}>Connect</span> | NGO Agent</h2>
                    {profile && <p style={{ color: 'var(--text-muted)' }}>Organization: <strong>{profile.name}</strong></p>}
                </div>
                <button className="btn btn-secondary" onClick={() => {
                    localStorage.clear();
                    window.location.href = '/';
                }}>Logout</button>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                {/* Profile Controls */}
                <div className="glass-panel">
                    <h3>Organization Profile</h3>
                    {isEditing ? (
                        <form onSubmit={handleUpdateProfile} className="flex-col" style={{ marginTop: '1rem' }}>
                            <div style={{ height: '200px', width: '100%', marginBottom: '1rem', borderRadius: '8px', overflow: 'hidden' }}>
                                <p style={{ fontSize: '0.8rem', marginBottom: '0.5rem' }}>Click on map to fix location:</p>
                                <MapContainer center={position} zoom={13} style={{ height: '100%', width: '100%' }}>
                                    <TileLayer
                                        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                                    />
                                    <LocationSelector position={position} setPosition={setPosition} />
                                </MapContainer>
                            </div>
                            <div>
                                <label>Urgency Level</label>
                                <select className="input-field" value={urgency} onChange={e => setUrgency(e.target.value)}>
                                    <option value="FLEXIBLE">Flexible (Green)</option>
                                    <option value="NEEDED_SOON">Needed Soon (Orange)</option>
                                    <option value="URGENT">Urgent (Red)</option>
                                </select>
                            </div>
                            <div>
                                <label>Required Items (comma separated)</label>
                                <input className="input-field" value={reqItems} onChange={e => setReqItems(e.target.value)} placeholder="Food, Clothes, Books" />
                            </div>
                            <div>
                                <label>Service Radius (meters)</label>
                                <input type="number" className="input-field" value={radius} onChange={e => setRadius(parseInt(e.target.value))} />
                            </div>

                            <div className="flex-row" style={{ marginTop: '1rem' }}>
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Save Changes</button>
                                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setIsEditing(false)}>Cancel</button>
                            </div>
                        </form>
                    ) : (
                        <div style={{ marginTop: '1.5rem' }}>
                            <div className="flex-col" style={{ gap: '0.5rem', marginBottom: '1.5rem' }}>
                                <p><strong>Urgency:</strong> <span className={`tag tag-${urgency.toLowerCase().replace('_', '-')}`}>{urgency}</span></p>
                                <p><strong>Needs:</strong> {reqItems || 'None specified'}</p>
                                <p><strong>Radius:</strong> {radius}m</p>
                                <p><strong>Location:</strong> {position[0].toFixed(4)}, {position[1].toFixed(4)}</p>
                            </div>
                            <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => setIsEditing(true)}>Fix Location & Requirements</button>
                        </div>
                    )}
                </div>

                {/* Donation Activity */}
                <div className="glass-panel">
                    <h3>Recent Donations</h3>
                    <div className="flex-col" style={{ marginTop: '1rem', maxHeight: '500px', overflowY: 'auto' }}>
                        {donations.length === 0 ? (
                            <p style={{ color: 'var(--text-muted)' }}>No donations received yet.</p>
                        ) : (
                            donations.map(d => (
                                <div key={d.id} className="bounce-in" style={{ padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px', marginBottom: '0.5rem' }}>
                                    <div className="flex-row justify-between">
                                        <strong>Donor {d.donor?.phone || 'Anonymous'}</strong>
                                        <span className="tag" style={{ background: 'rgba(59,130,246,0.2)', color: '#93c5fd' }}>{d.status}</span>
                                    </div>
                                    <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                                        Contribution: {JSON.stringify(d.amount_or_items)}
                                    </p>
                                    {!d.thankYouNote ? (
                                        <button className="btn btn-secondary" style={{ marginTop: '1rem', padding: '0.4rem 1rem', fontSize: '0.8rem' }} onClick={() => handleSendThanks(d.id)}>
                                            Send Thank You Note
                                        </button>
                                    ) : (
                                        <p style={{ color: 'var(--flexible)', fontSize: '0.8rem', marginTop: '0.5rem' }}>✓ Thank you note sent</p>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default NGODashboard;
