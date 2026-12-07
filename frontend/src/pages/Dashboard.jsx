import { useEffect, useState } from 'react';
import { authService } from '../services/api';

export default function Dashboard({ token, user, onLogout }) {
  const [profile, setProfile] = useState(user);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function fetchProfile() {
      try {
        const res = await authService.getUserProfile(user.id, token);
        if (isMounted && res.data) {
          setProfile(res.data);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchProfile();
    return () => {
      isMounted = false;
    };
  }, [user.id, token]);

  return (
    <div className="card">
      <h2>Hello, {profile?.username || user.username}</h2>
      <p className="subtitle">Authenticated session active via JWT</p>

      {error && <div className="alert-error">{error}</div>}

      {loading ? (
        <p className="subtitle">Loading full profile from /api/users/{user.id}...</p>
      ) : (
        <div className="profile-grid">
          <div className="profile-row">
            <span className="profile-label">User ID</span>
            <span className="profile-value">#{profile?.id}</span>
          </div>
          <div className="profile-row">
            <span className="profile-label">Username</span>
            <span className="profile-value">{profile?.username}</span>
          </div>
          <div className="profile-row">
            <span className="profile-label">Email</span>
            <span className="profile-value">{profile?.email}</span>
          </div>
          {profile?.address && (
            <div className="profile-row">
              <span className="profile-label">Address</span>
              <span className="profile-value">{profile.address}</span>
            </div>
          )}
        </div>
      )}

      <button type="button" className="btn-logout" onClick={onLogout}>
        Log Out
      </button>
    </div>
  );
}
