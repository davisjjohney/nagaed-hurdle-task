import { useState } from 'react';
import { authService, aiService } from '../services/api';

export default function Register({ onSuccessNavigateToLogin }) {
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    address: '',
  });
  const [interests, setInterests] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSuggestUsername = async () => {
    if (!interests.trim()) {
      setError('Enter a few interests first to generate username ideas.');
      return;
    }
    setError('');
    setAiLoading(true);
    try {
      const data = await aiService.suggestUsernames(interests.trim());
      setSuggestions(data.suggestions || []);
    } catch (err) {
      setError(`AI Suggestion Error: ${err.message}`);
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      await authService.register(form);
      setSuccess('Account created! Redirecting to login...');
      setTimeout(() => {
        onSuccessNavigateToLogin();
      }, 1200);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2>Create Account</h2>
      <p className="subtitle">Register a new developer profile</p>

      {error && <div className="alert-error">{error}</div>}
      {success && <div className="alert-success">{success}</div>}

      <div className="ai-box">
        <div className="ai-box-header">
          <span>Need a username? AI Generator (Groq)</span>
        </div>
        <div className="ai-row">
          <input
            type="text"
            placeholder="e.g., cloud, hiking, coffee"
            value={interests}
            onChange={(e) => setInterests(e.target.value)}
          />
          <button
            type="button"
            className="btn-secondary"
            onClick={handleSuggestUsername}
            disabled={aiLoading}
          >
            {aiLoading ? 'Thinking...' : 'Suggest'}
          </button>
        </div>
        {suggestions.length > 0 && (
          <div className="suggestions-list">
            {suggestions.map((name) => (
              <button
                key={name}
                type="button"
                className="suggestion-chip"
                onClick={() => setForm((prev) => ({ ...prev, username: name }))}
                title="Click to use this username"
              >
                {name}
              </button>
            ))}
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="username">Username</label>
          <input
            id="username"
            name="username"
            type="text"
            required
            placeholder="e.g., davis_dev"
            value={form.username}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            required
            placeholder="you@example.com"
            value={form.email}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            required
            minLength={8}
            placeholder="Minimum 8 characters"
            value={form.password}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="address">Address</label>
          <textarea
            id="address"
            name="address"
            rows={2}
            required
            placeholder="Street, City, State"
            value={form.address}
            onChange={handleChange}
          />
        </div>

        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Creating Account...' : 'Register'}
        </button>
      </form>
    </div>
  );
}
