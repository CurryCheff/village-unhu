import React from 'react';
import { site } from '../content/site';

export default function Team() {
  if (!site.team.length) return null;

  return (
    <section className="team-block" aria-labelledby="team-title">
      <p className="label">People</p>
      <h3 id="team-title">The village team</h3>
      <div className="team-grid">
        {site.team.map((member) => (
          <article key={member.name} className="team-card">
            <div className="team-card__avatar" aria-hidden="true">{member.name.slice(0, 2).toUpperCase()}</div>
            <div>
              <h4>{member.name}</h4>
              <p className="team-card__role">{member.role}</p>
              <p>{member.bio}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
