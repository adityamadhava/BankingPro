export default function Card({ title, subtitle, children, right }) {
  return (
    <section className="premium-card">
      {(title || right) && (
        <div className="card-header">
          <div>
            {title && <h3>{title}</h3>}
            {subtitle && <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '4px' }}>{subtitle}</p>}
          </div>
          {right && <div>{right}</div>}
        </div>
      )}
      {children}
    </section>
  );
}
