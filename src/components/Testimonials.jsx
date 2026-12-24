import React from 'react';
import { site } from '../content/site';

export default function Testimonials() {
  if (!site.testimonials.length) return null;

  return (
    <section className="proof-block" aria-labelledby="testimonials-title">
      <p className="label">What people say</p>
      <h3 id="testimonials-title">Community notes</h3>
      <div className="proof-grid">
        {site.testimonials.map((entry) => (
          <blockquote key={entry.name} className="proof-card">
            <p>“{entry.quote}”</p>
            <footer>{entry.name}</footer>
          </blockquote>
        ))}
      </div>
    </section>
  );
}
