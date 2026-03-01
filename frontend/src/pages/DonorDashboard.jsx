import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import api from '../services/api';
import L from 'leaflet';

// Fix for default marker icon in Leaflet with Webpack/Vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Custom colored icons based on urgency
const getIconByUrgency = (urgency) => {
    let color = 'blue';
    if (urgency === 'URGENT') color = 'red';
    if (urgency === 'NEEDED_SOON') color = 'orange';
    if (urgency === 'FLEXIBLE') color = 'green';

    return new L.Icon({
        iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-${color}.png`,
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41]
    });
};

// Custom icon for Donor location
const getDonorIcon = () => {
    return new L.Icon({
        iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-violet.png`,
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41]
    });
};

const MapUpdater = ({ center }) => {
    const map = useMap();
    useEffect(() => {
        map.setView(center, 14);
    }, [center, map]);
    return null;
};

const DonorDashboard = () => {
    const [ngos, setNgos] = useState([]);
    const [badges, setBadges] = useState([]);
    const [impactDonations, setImpactDonations] = useState([]);
    const [center, setCenter] = useState([21.340, 84.020]); // Default around 21.34X, 84.02X
    const [showSuccess, setShowSuccess] = useState(false);

    const user = JSON.parse(localStorage.getItem('user') || '{}');

    useEffect(() => {
        // Detect user location
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const { latitude, longitude } = position.coords;
                    setCenter([latitude, longitude]);
                    fetchNGOs(latitude, longitude);
                },
                (error) => {
                    console.error("Error getting location:", error);
                    fetchNGOs(center[0], center[1]); // Fallback to default center
                }
            );
        } else {
            fetchNGOs(center[0], center[1]);
        }
        fetchBadges();
        fetchImpact();
    }, []);

    const fetchNGOs = async (lat, lng) => {
        try {
            const queryLat = lat || center[0];
            const queryLng = lng || center[1];
            const res = await api.get(`/ngos?lat=${queryLat}&lng=${queryLng}&radius=15000`);
            setNgos(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchBadges = async () => {
        try {
            const res = await api.get('/donations/badges');
            setBadges(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchImpact = async () => {
        try {
            const res = await api.get('/donations/donor');
            // Store only those with thank you notes
            setImpactDonations(res.data.filter(d => d.thankYouNote));
        } catch (err) {
            console.error(err);
        }
    };

    const handleDonate = async (ngoId) => {
        try {
            await api.post('/donations', {
                ngo_id: ngoId,
                amount_or_items: { type: "cash", amount: 100 } // Demo value
            });
            setShowSuccess(true);
            setTimeout(() => setShowSuccess(false), 5000); // Auto close after 5s
            fetchBadges(); // Refresh badges after donation
        } catch (err) {
            alert('Failed to donate');
        }
    };

    return (
        <div className="main-content">
            {showSuccess && (
                <div className="modal-overlay" onClick={() => setShowSuccess(false)}>
                    <div className="glass-panel modal-content bounce-in" onClick={e => e.stopPropagation()}>
                        <div style={{ textAlign: 'center', padding: '1rem' }}>
                            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🎉</div>
                            <h3 style={{ color: 'var(--flexible)' }}>Donation Successful!</h3>
                            <p>Thank you for your generous contribution. Your support makes a real difference!</p>
                            <button className="btn btn-primary mt-4" onClick={() => setShowSuccess(false)} style={{ width: '100%' }}>
                                Awesome!
                            </button>
                        </div>
                    </div>
                </div>
            )}
            <header className="flex-row justify-between align-center" style={{ marginBottom: '2rem' }}>
                <div>
                    <h2>Donation<span style={{ color: 'var(--accent)' }}>Connect</span> | Donor</h2>
                    <div className="flex-row mt-2" style={{ flexWrap: 'wrap', gap: '8px' }}>
                        {badges.map(badge => (
                            <div key={badge.id} title={badge.name} style={{
                                background: 'rgba(255,255,255,0.1)',
                                padding: '4px 10px',
                                borderRadius: '20px',
                                fontSize: '0.8rem',
                                border: '1px solid var(--accent)',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '5px'
                            }}>
                                <span>{badge.icon}</span> {badge.name}
                            </div>
                        ))}
                    </div>
                </div>
                <div>
                    <span style={{ marginRight: '1rem' }}>Hello, {user.phone || 'Donor'}</span>
                    <button className="btn btn-secondary" onClick={() => {
                        localStorage.clear();
                        window.location.href = '/';
                    }}>Logout</button>
                </div>
            </header>

            <div className="dashboard-grid">
                {/* Left Panel: NGO List & Impact */}
                <div className="flex-col" style={{ gap: '2rem', height: '100%', overflowY: 'auto' }}>
                    <div className="glass-panel" style={{ flex: 'none' }}>
                        <h3>Priority Needs in Your Area</h3>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                            Recommendations based on proximity & urgency
                        </p>

                        <div className="flex-col">
                            {ngos.map(ngo => (
                                <div
                                    key={ngo.id}
                                    style={{
                                        padding: '1rem',
                                        border: '1px solid var(--border)',
                                        borderRadius: '8px',
                                        background: 'rgba(255,255,255,0.02)',
                                        cursor: 'pointer',
                                        marginBottom: '1rem'
                                    }}
                                    onClick={() => {
                                        if (ngo.lat && ngo.lng) {
                                            setCenter([ngo.lat, ngo.lng]);
                                        }
                                    }}
                                >
                                    <div className="flex-row justify-between align-center" style={{ marginBottom: '0.5rem' }}>
                                        <h4 style={{ margin: 0 }}>{ngo.name}</h4>
                                        <div className="flex-row" style={{ gap: '5px' }}>
                                            {ngo.member_demographics?.targetDesc?.toLowerCase().includes('child') && (
                                                <span className="tag" style={{ background: 'var(--accent)', fontSize: '0.7rem' }}>Child Care</span>
                                            )}
                                            {ngo.member_demographics?.targetDesc?.toLowerCase().includes('old') && (
                                                <span className="tag" style={{ background: 'var(--accent)', fontSize: '0.7rem' }}>Old-age Care</span>
                                            )}
                                            <span className={`tag tag-${ngo.urgency_level.toLowerCase().replace('_', '-')}`}>
                                                {ngo.urgency_level.replace('_', ' ')}
                                            </span>
                                        </div>
                                    </div>
                                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                                        Needs: {JSON.stringify(ngo.required_items)}
                                    </p>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '1rem', display: 'flex', gap: '10px' }}>
                                        <span>📧 {ngo.user?.email || 'N/A'}</span>
                                        <span>📞 {ngo.user?.phone || 'N/A'}</span>
                                    </div>
                                    <button
                                        className="btn btn-primary"
                                        style={{ width: '100%', padding: '0.5rem' }}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleDonate(ngo.user_id);
                                        }}
                                    >
                                        Donate Now
                                    </button>
                                </div>
                            ))}

                            {ngos.length === 0 && <p style={{ color: 'var(--text-muted)' }}>No NGOs found nearby.</p>}
                        </div>
                    </div>

                    {/* Impact Section */}
                    {impactDonations.length > 0 && (
                        <div className="glass-panel" style={{ flex: 'none' }}>
                            <h3>Your Impact Stories</h3>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1rem' }}>
                                Messages from those you've supported
                            </p>
                            <div className="flex-col" style={{ gap: '1rem' }}>
                                {impactDonations.map(d => (
                                    <div key={d.id} className="bounce-in" style={{
                                        padding: '1rem',
                                        borderLeft: '4px solid var(--accent)',
                                        background: 'rgba(255, 255, 255, 0.03)',
                                        borderRadius: '0 8px 8px 0'
                                    }}>
                                        <p style={{ fontStyle: 'italic', fontSize: '0.9rem', marginBottom: '0.5rem' }}>"{d.thankYouNote.message_text}"</p>
                                        <p style={{ fontSize: '0.75rem', color: 'var(--accent)', fontWeight: 'bold' }}>
                                            — {d.ngo?.ngoProfile?.name || 'NGO Partner'}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
                {/* Right Panel: Map View */}
                <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
                    <MapContainer center={center} zoom={13} style={{ height: '100%', width: '100%' }}>
                        <>
                            <TileLayer
                                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                            />
                            <MapUpdater center={center} />

                            {/* Donor Location Marker */}
                            <Marker position={center} icon={getDonorIcon()}>
                                <Popup>Your detected location</Popup>
                            </Marker>

                            {ngos.map(ngo => {
                                if (!ngo.lat || !ngo.lng) return null;
                                const lat = ngo.lat;
                                const lng = ngo.lng;
                                return (
                                    <Marker
                                        key={ngo.id}
                                        position={[lat, lng]}
                                        icon={getIconByUrgency(ngo.urgency_level)}
                                    >
                                        <Popup>
                                            <div>
                                                <strong style={{ color: '#000' }}>{ngo.name}</strong><br />
                                                <span style={{ color: '#555' }}>{ngo.urgency_level}</span>
                                            </div>
                                        </Popup>
                                    </Marker>
                                );
                            })}
                        </>
                    </MapContainer>
                </div>
            </div>
        </div>
    );
};

export default DonorDashboard;
