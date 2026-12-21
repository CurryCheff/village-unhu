import React from 'react';
import { usePublicArtists } from '../hooks/usePublicArtists';

export default function PastResidents() {
  const { artists } = usePublicArtists();
  if (!artists.length) return null;

  return (
    <section className="proof-block" aria-labelledby="residents-title">
      <p className="label">Past residents</p>
      <h3 id="residents-title">Recent artists in the village</h3>
      <ul className="resident-list">
        {artists.map((artist) => (
          <li key={artist.slug}>
            <strong>{artist.name}</strong>
            <span>{artist.discipline}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
