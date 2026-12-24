import React from 'react';
import { Link } from 'react-router-dom';
import ApplyForm from '../components/ApplyForm';
import { site } from '../content/site';

export default function ApplyPage() {
  return (
    <main className="page-shell">
      <section className="page-header">
        <p className="label">Residency applications</p>
        <h1 className="display">Apply to Village Unhu</h1>
        <p>{site.residency.description}</p>
      </section>

      <section className="apply-layout">
        <aside className="apply-details">
          <h2>Residency at a glance</h2>
          <ul>
            {site.residency.details.map((detail) => (
              <li key={detail.label}><strong>{detail.label}:</strong> {detail.value}</li>
            ))}
          </ul>
          <Link className="btn btn--ghost" to="/">Return home</Link>
        </aside>

        <ApplyForm />
      </section>
    </main>
  );
}
