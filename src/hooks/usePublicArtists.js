import { useEffect, useState } from 'react';
import { getPublicArtists, getSavedArtists } from '../data/artists';

// Shows the saved artists at once, then the live list when it arrives (or the saved one if it fails).
// loading stays true until then, so a page can wait instead of saying an artist doesn't exist.
export function usePublicArtists() {
  const [state, setState] = useState(() => ({ artists: getSavedArtists(), loading: true }));

  useEffect(() => {
    let current = true;
    getPublicArtists().then((artists) => {
      if (current) setState({ artists, loading: false });
    });
    return () => {
      current = false;
    };
  }, []);

  return state;
}
