// ArtByShreya - Public Frontend Configuration
// Safe for GitHub Pages ONLY because Supabase protects writes with Row Level Security (RLS).
// NEVER put your Supabase service_role / secret key or any password in this file!
//
// After creating your free Supabase project:
// 1. Go to Project Settings -> API (or Data API / API Keys).
// 2. Replace YOUR_PROJECT_ID and YOUR_SUPABASE_ANON_KEY below.
// 3. Save and push this file along with index.html to GitHub Pages.
//
// When running locally with `npm start` (node server.js), values in a local `.env`
// file or environment variables automatically override these values.

window.ARTBYSHREYA_CONFIG = Object.assign(
  {
    SUPABASE_URL: "https://bjcitczzvvwpugjrdesq.supabase.co",
    SUPABASE_ANON_KEY: "sb_publishable_96JcNLBRCLonC9w46x-gPQ_zSFTRM3s",
    STORAGE_BUCKET: "artworks"
  },
  window.ARTBYSHREYA_CONFIG || {}
);
