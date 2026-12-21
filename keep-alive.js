// The site's Cloudflare Worker. Pages and files are served straight from the build (dist) as before;
// this script only adds a daily database read so the free Supabase project isn't paused for
// inactivity. It uses the publishable key (public by design) and reads public artist columns only.
// A failed read throws, so it shows as an error under the Worker's cron events and logs.

export default {
  fetch(request, env) {
    return env.ASSETS.fetch(request);
  },

  async scheduled(controller, env) {
    const response = await fetch(`${env.SUPABASE_URL}/rest/v1/artists?select=slug&limit=1`, {
      headers: { apikey: env.SUPABASE_PUBLISHABLE_KEY },
    });
    if (!response.ok) {
      throw new Error(`Keep-alive read failed: HTTP ${response.status}`);
    }
  },
};
