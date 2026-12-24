import React from 'react';
import { site } from '../content/site';

export default function ThisWeek() {
  if (!site.thisWeek.length) return null;

  return (
    <section className="this-week" aria-label="Village Unhu updates">
      <div className="this-week__inner">
        <div className="this-week__grid">
          {site.thisWeek.map((item) => (
            <div key={item.label}>
              <h3>{item.label}</h3>
              <p>{item.value}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
