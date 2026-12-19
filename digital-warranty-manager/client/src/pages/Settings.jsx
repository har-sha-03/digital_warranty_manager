import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { updateProfile, changePassword } from '../services/authService';
import { getErrorMessage, getFieldErrors } from '../services/api';
import { formatDate } from '../utils/format';
import FormField from '../components/FormField';
import Alert from '../components/Alert';

function ProfileForm() {
  const { user, setUser } = useAuth();
  const [values, setValues] = useState({ name: user.name, email: user.email });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState({ type: '', text: '' });
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    setValues((v) => ({ ...v, [e.target.name]: e.target.value }));
    setErrors((er) => ({ ...er, [e.target.name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = {};
    if (values.name.trim().length < 2) found.name = 'Name must be at least 2 characters';
    if (!/^\S+@\S+\.\S+$/.test(values.email)) found.email = 'Enter a valid email address';
    setErrors(found);
    if (Object.keys(found).length) return;

    setSaving(true);
    setMessage({ type: '', text: '' });
    try {
      setUser(await updateProfile(values));
      setMessage({ type: 'success', text: 'Profile updated.' });
    } catch (err) {
      setErrors(getFieldErrors(err));
      setMessage({ type: 'error', text: getErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="card form" onSubmit={handleSubmit} noValidate>
      <h2>Profile</h2>
      <p className="muted">Member since {formatDate(user.createdAt)}</p>
      <Alert type={message.type || 'error'}>{message.text}</Alert>
      <div className="form__grid">
        <FormField label="Full name" name="name" value={values.name} onChange={handleChange} error={errors.name} />
        <FormField label="Email" name="email" type="email" value={values.email} onChange={handleChange} error={errors.email} />
      </div>
      <div className="form__actions">
        <button className="btn btn--primary" disabled={saving}>{saving ? 'Saving...' : 'Update profile'}</button>
      </div>
    </form>
  );
}

function PasswordForm() {
  const empty = { currentPassword: '', newPassword: '', confirmPassword: '' };
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState({ type: '', text: '' });
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    setValues((v) => ({ ...v, [e.target.name]: e.target.value }));
    setErrors((er) => ({ ...er, [e.target.name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = {};
    if (!values.currentPassword) found.currentPassword = 'Current password is required';
    if (values.newPassword.length < 8) found.newPassword = 'Password must be at least 8 characters';
    else if (!/[A-Za-z]/.test(values.newPassword) || !/\d/.test(values.newPassword))
      found.newPassword = 'Password must contain a letter and a number';
    if (values.confirmPassword !== values.newPassword) found.confirmPassword = 'Passwords do not match';
    setErrors(found);
    if (Object.keys(found).length) return;

    setSaving(true);
    setMessage({ type: '', text: '' });
    try {
      await changePassword(values);
      setValues(empty);
      setMessage({ type: 'success', text: 'Password changed.' });
    } catch (err) {
      setErrors(getFieldErrors(err));
      setMessage({ type: 'error', text: getErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="card form" onSubmit={handleSubmit} noValidate>
      <h2>Change password</h2>
      <Alert type={message.type || 'error'}>{message.text}</Alert>
      <div className="form__grid">
        <FormField label="Current password" name="currentPassword" type="password" autoComplete="current-password" value={values.currentPassword} onChange={handleChange} error={errors.currentPassword} />
        <span />
        <FormField label="New password" name="newPassword" type="password" autoComplete="new-password" value={values.newPassword} onChange={handleChange} error={errors.newPassword} />
        <FormField label="Confirm new password" name="confirmPassword" type="password" autoComplete="new-password" value={values.confirmPassword} onChange={handleChange} error={errors.confirmPassword} />
      </div>
      <div className="form__actions">
        <button className="btn btn--primary" disabled={saving}>{saving ? 'Saving...' : 'Change password'}</button>
      </div>
    </form>
  );
}

export default function Settings() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Settings</h1>
          <p>Manage your account.</p>
        </div>
      </div>
      <div className="stack">
        <ProfileForm />
        <PasswordForm />
        <section className="card form">
          <h2>Session</h2>
          <p className="muted">Log out of Digital Warranty Manager on this device.</p>
          <div className="form__actions">
            <button className="btn btn--danger-outline" onClick={handleLogout}><LogOut size={16} /> Log out</button>
          </div>
        </section>
      </div>
    </>
  );
}
