import React from 'react';
import { Link, useParams } from 'react-router-dom';
import PageSkeleton from '../components/skeleton/PageSkeleton';
import { usePublicArtists } from '../hooks/usePublicArtists';

export default function ArtistPage() {
  const { slug } = useParams();
  const { artists, loading } = usePublicArtists();
  const artist = artists.find((entry) => entry.slug === slug);

  if (!artist && loading) return <PageSkeleton variant="artist" />;

  if (!artist) {
    return (
      <main className="page-shell">
        <section className="page-header">
          <p className="label">Artist not found</p>
          <h1 className="display">This artist is not in the archive yet.</h1>
          <Link className="btn btn--primary" to="/">Return to the village</Link>
        </section>
      </main>
    );
  }

  return (
    <main className="page-shell">
      <section className="artist-page">
        <div className="artist-page__hero">
          <div className="artist-avatar" aria-hidden="true">{artist.name.slice(0, 2).toUpperCase()}</div>
          <div>
            <p className="label">Artist profile</p>
            <h1 className="display">{artist.name}</h1>
            <p>{artist.discipline}</p>
          </div>
        </div>
        {artist.bio && <p>{artist.bio}</p>}
        <div className="artist-works">
          <div className="artist-work"><h3>Works coming soon</h3></div>
        </div>
        <Link className="btn btn--ghost" to="/">Back to gallery</Link>
      </section>
    </main>
  );
}
