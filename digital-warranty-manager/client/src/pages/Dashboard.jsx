import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, ShieldCheck, Clock, ShieldOff, PlusCircle } from 'lucide-react';
import { getDashboardStats } from '../services/dashboardService';
import { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import ProductThumb from '../components/ProductThumb';
import Loader from '../components/Loader';
import Alert from '../components/Alert';
import EmptyState from '../components/EmptyState';
import { formatDate, formatRemaining } from '../utils/format';

function Bar({ label, value, max, tone = 'blue' }) {
  const pct = max ? Math.round((value / max) * 100) : 0;
  return (
    <li className="bar">
      <div className="bar__head">
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
      <div className="bar__track">
        <div className={`bar__fill bar__fill--${tone}`} style={{ width: `${pct}%` }} />
      </div>
    </li>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getDashboardStats().then(setData).catch((e) => setError(getErrorMessage(e)));
  }, []);

  if (error) return <Alert>{error}</Alert>;
  if (!data) return <Loader />;

  const { stats, recentProducts, upcomingExpirations, categorySummary } = data;
  const maxCategory = Math.max(0, ...categorySummary.map((c) => c.count));

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Hello, {user.name.split(' ')[0]}</h1>
          <p>Here is the state of your warranties today.</p>
        </div>
        <Link to="/products/new" className="btn btn--primary">
          <PlusCircle size={18} /> Add product
        </Link>
      </div>

      <section className="stats-grid">
        <StatCard label="Total products" value={stats.total} icon={Package} tone="blue" />
        <StatCard label="Active warranties" value={stats.active} icon={ShieldCheck} tone="green" />
        <StatCard label="Expiring soon" value={stats.expiring} icon={Clock} tone="amber" />
        <StatCard label="Expired warranties" value={stats.expired} icon={ShieldOff} tone="red" />
      </section>

      {stats.total === 0 ? (
        <div className="card">
          <EmptyState
            icon={Package}
            title="No products yet"
            message="Add your first product to start tracking its warranty."
            action={<Link to="/products/new" className="btn btn--primary">Add your first product</Link>}
          />
        </div>
      ) : (
        <div className="dashboard-grid">
          <section className="card">
            <div className="card__head">
              <h2>Upcoming expirations</h2>
              <Link to="/expiring-soon">View all</Link>
            </div>
            {upcomingExpirations.length === 0 ? (
              <p className="muted">Nothing expires in the next 30 days.</p>
            ) : (
              <ul className="list">
                {upcomingExpirations.map((p) => (
                  <li key={p._id}>
                    <Link to={`/products/${p._id}`} className="list__item">
                      <ProductThumb product={p} />
                      <div className="list__text">
                        <strong>{p.productName}</strong>
                        <span>{formatDate(p.warrantyExpiryDate)} &middot; {formatRemaining(p.daysRemaining, p.warrantyStatus)}</span>
                      </div>
                      <StatusBadge status={p.warrantyStatus} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="card">
            <div className="card__head">
              <h2>Warranty status overview</h2>
            </div>
            <ul className="bars">
              <Bar label="Active" value={stats.active} max={stats.total} tone="green" />
              <Bar label="Expiring soon" value={stats.expiring} max={stats.total} tone="amber" />
              <Bar label="Expired" value={stats.expired} max={stats.total} tone="red" />
            </ul>
          </section>

          <section className="card">
            <div className="card__head">
              <h2>Recently added</h2>
              <Link to="/products">View all</Link>
            </div>
            <ul className="list">
              {recentProducts.map((p) => (
                <li key={p._id}>
                  <Link to={`/products/${p._id}`} className="list__item">
                    <ProductThumb product={p} />
                    <div className="list__text">
                      <strong>{p.productName}</strong>
                      <span>{p.brand} &middot; {p.category}</span>
                    </div>
                    <StatusBadge status={p.warrantyStatus} />
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section className="card">
            <div className="card__head">
              <h2>Category summary</h2>
            </div>
            <ul className="bars">
              {categorySummary.map((c) => (
                <Bar key={c.category} label={c.category} value={c.count} max={maxCategory} />
              ))}
            </ul>
          </section>
        </div>
      )}
    </>
  );
}
