// ============================================================
// ArtByShreya - Shared Supabase Database, Storage & Auth Service
// ============================================================
// Classic browser script (no bundler needed) so it works on:
// - GitHub Pages (https://kadamshreya2007-commits.github.io/ArtByShreya/)
// - Local Node server (http://localhost:3000)
// - Direct file open (file://)
//
// SECURITY: Uses ONLY the public Supabase URL and public anon/publishable key.
// All write/upload/delete operations are enforced server-side by Supabase RLS
// policies checking public.is_admin() against the authenticated user's JWT.
// ============================================================

(function (global) {
  const ALLOWED_CATEGORIES = [
    "Oil/Canvas",
    "Acrylic/Canvas",
    "Sketch",
    "Water Colours",
    "Gifts"
  ];

  const ALLOWED_IMAGE_TYPES = [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
    "image/gif"
  ];

  const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB

  const config = Object.assign(
    {
      SUPABASE_URL: global.__SUPABASE_URL__ || "",
      SUPABASE_ANON_KEY: global.__SUPABASE_ANON_KEY__ || "",
      STORAGE_BUCKET: "artworks"
    },
    global.ARTBYSHREYA_CONFIG || {}
  );

  function isConfiguredValue(url, key) {
    if (!url || !key) return false;
    if (typeof url !== "string" || typeof key !== "string") return false;
    if (url.includes("YOUR_PROJECT_ID") || url === "https://artbyshreya.supabase.co") return false;
    if (key.includes("YOUR_SUPABASE_ANON_KEY") || key.includes("dummy_anon_key")) return false;
    if (!/^https:\/\/.+\.supabase\.co/i.test(url.trim())) {
      // Allow custom Supabase domains if user enters a valid HTTPS URL
      if (!/^https?:\/\/.+/i.test(url.trim())) return false;
    }
    return key.trim().length >= 20;
  }

  const configured = isConfiguredValue(config.SUPABASE_URL, config.SUPABASE_ANON_KEY);
  let client = null;

  if (configured && global.supabase && typeof global.supabase.createClient === "function") {
    try {
      client = global.supabase.createClient(config.SUPABASE_URL.trim(), config.SUPABASE_ANON_KEY.trim(), {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true
        }
      });
    } catch (err) {
      console.error("Failed to initialize Supabase client:", err);
      client = null;
    }
  }

  function normalizeCategorySafe(cat) {
    if (!cat) return "Oil/Canvas";
    if (ALLOWED_CATEGORIES.includes(cat)) return cat;
    const c = String(cat).toLowerCase();
    if (c.includes("gift") || c.includes("keepsake") || c.includes("mini")) return "Gifts";
    if (c.includes("sketch") || c.includes("charcoal") || c.includes("graphite")) return "Sketch";
    if (c.includes("water") || c.includes("watercolor") || c.includes("gouache")) return "Water Colours";
    if (c.includes("acrylic")) return "Acrylic/Canvas";
    return "Oil/Canvas";
  }

  function normalizeAvailability(value, legacyAvailable) {
    if (value === "available" || value === "prints_only" || value === "unavailable") {
      return value;
    }
    return legacyAvailable === false ? "unavailable" : "available";
  }

  function normalizePrintPrices(prices) {
    const p = prices && typeof prices === "object" ? prices : {};
    return {
      A3: Number(p.A3) > 0 ? Number(p.A3) : 1499,
      A2: Number(p.A2) > 0 ? Number(p.A2) : 2299,
      A1: Number(p.A1) > 0 ? Number(p.A1) : 3199
    };
  }

  function dbRowToArtwork(row) {
    const availability = normalizeAvailability(row.availability, row.available);
    return {
      id: row.id,
      title: row.title || "Untitled Artwork",
      category: normalizeCategorySafe(row.category),
      medium: row.medium || "",
      dimensions: row.dimensions || "",
      image: row.image_url || row.image || "images/krishna.jpeg",
      imagePath: row.image_path || null,
      originalPrice: Number(row.original_price ?? row.originalPrice ?? 0),
      printPrices: normalizePrintPrices(row.print_prices || row.printPrices),
      description: row.description || "",
      availability,
      available: availability !== "unavailable",
      featured: Boolean(row.featured),
      likes: Number(row.likes || 0),
      palette: Array.isArray(row.palette) ? row.palette : [],
      createdAt: row.created_at || null,
      updatedAt: row.updated_at || null
    };
  }

  function artworkToDbPayload(artwork) {
    const availability = normalizeAvailability(artwork.availability, artwork.available);
    return {
      title: String(artwork.title || "").trim(),
      category: normalizeCategorySafe(artwork.category),
      medium: String(artwork.medium || "").trim(),
      dimensions: String(artwork.dimensions || "").trim(),
      image_url: String(artwork.image || artwork.image_url || "images/krishna.jpeg").trim(),
      image_path: artwork.imagePath || artwork.image_path || null,
      original_price: Math.max(0, Number(artwork.originalPrice ?? artwork.original_price ?? 0) || 0),
      print_prices: normalizePrintPrices(artwork.printPrices || artwork.print_prices),
      description: String(artwork.description || "").trim(),
      availability,
      available: availability !== "unavailable",
      featured: Boolean(artwork.featured),
      likes: Math.max(0, Math.round(Number(artwork.likes || 0) || 0)),
      palette: Array.isArray(artwork.palette) ? artwork.palette : []
    };
  }

  function dbRowToFeedback(row) {
    const createdAt = row.created_at || row.date || new Date().toISOString();
    return {
      id: String(row.id),
      name: row.name || "Art Patron",
      city: row.city || "Art Patron",
      artworkTag: row.artwork_tag || row.artworkTag || "Studio Acquisition",
      rating: Math.min(5, Math.max(1, Number(row.rating || 5))),
      message: row.message || "",
      date: String(createdAt).split("T")[0],
      verified: row.verified !== false
    };
  }

  function slugify(text) {
    return (
      String(text || "artwork")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 40) || "artwork"
    );
  }

  function getExtensionFromType(mimeType, fileName) {
    if (fileName && fileName.includes(".")) {
      const ext = fileName.split(".").pop().toLowerCase().replace(/[^a-z0-9]/g, "");
      if (["jpg", "jpeg", "png", "webp", "gif"].includes(ext)) {
        return ext === "jpeg" ? "jpg" : ext;
      }
    }
    const map = {
      "image/jpeg": "jpg",
      "image/jpg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
      "image/gif": "gif"
    };
    return map[(mimeType || "").toLowerCase()] || "jpg";
  }

  function dataUrlToBlob(dataUrl) {
    const parts = String(dataUrl).split(",");
    if (parts.length !== 2) throw new Error("Invalid image data URL.");
    const metaMatch = parts[0].match(/data:([^;]+);base64/i);
    if (!metaMatch) throw new Error("Unsupported image encoding.");
    const mimeType = metaMatch[1].toLowerCase();
    const binary = atob(parts[1]);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new Blob([bytes], { type: mimeType });
  }

  function ensureClient() {
    if (!client) {
      throw new Error("Supabase is not configured yet. Please complete config.js with your Project URL and anon key.");
    }
    return client;
  }

  // --- AUTHENTICATION (Admin only, email + password via Supabase Auth) ---
  async function getSession() {
    if (!client) return null;
    const { data, error } = await client.auth.getSession();
    if (error) {
      console.warn("Auth session error:", error.message);
      return null;
    }
    return data.session || null;
  }

  function onAuthStateChange(callback) {
    if (!client) return { unsubscribe: function () {} };
    const { data } = client.auth.onAuthStateChange(callback);
    return data && data.subscription ? data.subscription : { unsubscribe: function () {} };
  }

  async function isCurrentUserAdmin() {
    if (!client) return false;
    const { data, error } = await client.rpc("is_admin");
    if (error) {
      console.warn("Admin verification check failed:", error.message);
      return false;
    }
    return data === true;
  }

  async function signInAdmin(email, password) {
    const sb = ensureClient();
    const cleanEmail = String(email || "").trim().toLowerCase();
    if (!cleanEmail || !password) {
      throw new Error("Please enter both your admin email and password.");
    }

    const { data, error } = await sb.auth.signInWithPassword({
      email: cleanEmail,
      password: password
    });

    if (error) {
      throw new Error(error.message || "Invalid email or password.");
    }

    const allowed = await isCurrentUserAdmin();
    if (!allowed) {
      await sb.auth.signOut();
      throw new Error("This account is signed in, but is not authorized in public.admin_users.");
    }

    return data.session;
  }

  async function signOutAdmin() {
    if (!client) return;
    await client.auth.signOut();
  }

  // --- IMAGE STORAGE (Public `artworks` bucket, admin-only write/delete) ---
  async function uploadArtworkImage(file, hintTitle) {
    const sb = ensureClient();
    if (!file) throw new Error("No image file selected.");

    const mimeType = (file.type || "").toLowerCase();
    if (!ALLOWED_IMAGE_TYPES.includes(mimeType)) {
      throw new Error("Please upload a JPG, PNG, WebP, or GIF image.");
    }

    if (file.size > MAX_IMAGE_BYTES) {
      throw new Error("Image is too large (max 10 MB). Please choose a smaller photo.");
    }

    const ext = getExtensionFromType(mimeType, file.name);
    const randomSuffix = Math.random().toString(36).slice(2, 8);
    const objectPath = `${Date.now()}-${slugify(hintTitle)}-${randomSuffix}.${ext}`;
    const bucket = config.STORAGE_BUCKET || "artworks";

    const { error: uploadError } = await sb.storage
      .from(bucket)
      .upload(objectPath, file, {
        contentType: mimeType,
        cacheControl: "31536000",
        upsert: false
      });

    if (uploadError) {
      throw new Error(uploadError.message || "Failed to upload image to Supabase Storage.");
    }

    const { data: publicData } = sb.storage.from(bucket).getPublicUrl(objectPath);
    if (!publicData || !publicData.publicUrl) {
      throw new Error("Image uploaded, but could not generate its public URL.");
    }

    return {
      url: publicData.publicUrl,
      path: objectPath
    };
  }

  async function uploadDataUrlImage(dataUrl, hintTitle) {
    const blob = dataUrlToBlob(dataUrl);
    return uploadArtworkImage(blob, hintTitle);
  }

  async function deleteArtworkImage(imagePath) {
    if (!client || !imagePath) return;
    const bucket = config.STORAGE_BUCKET || "artworks";
    const { error } = await client.storage.from(bucket).remove([imagePath]);
    if (error) {
      console.warn("Could not delete old image from Storage:", error.message);
    }
  }

  // --- ARTWORKS CRUD ---
  async function fetchArtworks() {
    const sb = ensureClient();
    const { data, error } = await sb
      .from("artworks")
      .select("*")
      .order("created_at", { ascending: false })
      .order("id", { ascending: false });

    if (error) {
      throw new Error(error.message || "Failed to load artworks from database.");
    }

    return (data || []).map(dbRowToArtwork);
  }

  const LOCAL_TOMBSTONE_KEY = "artbyshreya_deleted_artworks";

  function buildArtworkKey(title, category) {
    return `${String(title || "").trim().toLowerCase()}::${normalizeCategorySafe(category).toLowerCase()}`;
  }

  function isMissingTableError(error) {
    if (!error) return false;
    const code = String(error.code || "");
    const msg = String(error.message || "").toLowerCase();
    return (
      code === "42P01" ||
      code === "PGRST205" ||
      (msg.includes("deleted_artworks") && (msg.includes("does not exist") || msg.includes("not found") || msg.includes("schema cache")))
    );
  }

  function readLocalTombstones() {
    try {
      if (!global.localStorage) return [];
      const raw = global.localStorage.getItem(LOCAL_TOMBSTONE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function writeLocalTombstones(list) {
    try {
      if (!global.localStorage) return;
      global.localStorage.setItem(LOCAL_TOMBSTONE_KEY, JSON.stringify(list));
    } catch (e) {
      console.warn("Could not save local deletion tombstone:", e.message);
    }
  }

  function recordLocalTombstone(artwork) {
    if (!artwork || !artwork.title) return null;
    const normalizedCat = normalizeCategorySafe(artwork.category);
    const key = buildArtworkKey(artwork.title, normalizedCat);
    const entry = {
      artwork_key: key,
      original_id: artwork.id !== undefined && artwork.id !== null && !isNaN(Number(artwork.id)) ? Number(artwork.id) : null,
      title: String(artwork.title).trim(),
      category: normalizedCat,
      deleted_at: new Date().toISOString()
    };
    const existing = readLocalTombstones().filter((t) => t && t.artwork_key !== key);
    existing.unshift(entry);
    writeLocalTombstones(existing);
    return entry;
  }

  function clearLocalTombstone(artwork) {
    if (!artwork || !artwork.title) return;
    const key = buildArtworkKey(artwork.title, artwork.category);
    const filtered = readLocalTombstones().filter((t) => t && t.artwork_key !== key);
    writeLocalTombstones(filtered);
  }

  async function fetchDeletedTombstones() {
    const localList = readLocalTombstones();
    let cloudList = [];
    let cloudTableAvailable = true;

    if (client) {
      const { data, error } = await client
        .from("deleted_artworks")
        .select("artwork_key, original_id, title, category, deleted_at");

      if (error) {
        if (isMissingTableError(error)) {
          cloudTableAvailable = false;
        } else {
          console.warn("Could not fetch cloud deletion tombstones:", error.message);
        }
      } else if (Array.isArray(data)) {
        cloudList = data;
      }
    }

    // Merge cloud + local tombstones by artwork_key (never deletes any entries)
    const mergedMap = new Map();
    localList.forEach((t) => {
      if (t && t.artwork_key) mergedMap.set(t.artwork_key, t);
    });
    cloudList.forEach((t) => {
      if (t && t.artwork_key) mergedMap.set(t.artwork_key, t);
    });

    const merged = Array.from(mergedMap.values());
    if (cloudList.length > 0) {
      writeLocalTombstones(merged);
    }
    return { tombstones: merged, cloudTableAvailable };
  }

  async function recordDeletedTombstone(artwork) {
    const entry = recordLocalTombstone(artwork);
    if (!entry || !client) return { entry, cloudSynced: false };

    const { error } = await client
      .from("deleted_artworks")
      .upsert([entry], { onConflict: "artwork_key" });

    if (error) {
      if (!isMissingTableError(error)) {
        console.warn("Could not save cloud deletion tombstone:", error.message);
      }
      return { entry, cloudSynced: false, cloudTableAvailable: !isMissingTableError(error) };
    }

    return { entry, cloudSynced: true, cloudTableAvailable: true };
  }

  async function clearDeletedTombstone(artwork) {
    if (!artwork || !artwork.title) return;
    const key = buildArtworkKey(artwork.title, artwork.category);
    clearLocalTombstone(artwork);

    if (!client) return;
    const { error } = await client
      .from("deleted_artworks")
      .delete()
      .eq("artwork_key", key);

    if (error && !isMissingTableError(error)) {
      console.warn("Could not clear cloud deletion tombstone:", error.message);
    }
  }

  function isArtworkTombstoned(item, tombstones) {
    if (!item || !item.title || !Array.isArray(tombstones) || tombstones.length === 0) {
      return false;
    }
    const key = buildArtworkKey(item.title, item.category);
    const normalizedTitle = String(item.title).trim().toLowerCase();
    const numericId = item.id !== undefined && item.id !== null && !isNaN(Number(item.id)) ? Number(item.id) : null;

    return tombstones.some((t) => {
      if (!t) return false;
      if (t.artwork_key === key) return true;
      if (
        numericId !== null &&
        t.original_id !== null &&
        t.original_id !== undefined &&
        Number(t.original_id) === numericId &&
        String(t.title || "").trim().toLowerCase() === normalizedTitle
      ) {
        return true;
      }
      return false;
    });
  }

  async function createArtwork(artwork, options) {
    const sb = ensureClient();
    const payload = artworkToDbPayload(artwork);
    if (!payload.title) {
      throw new Error("Artwork title is required.");
    }

    const { data, error } = await sb
      .from("artworks")
      .insert([payload])
      .select("*")
      .single();

    if (error) {
      throw new Error(error.message || "Failed to save new artwork.");
    }

    // If explicitly added via "+ Add New Art", clear any previous tombstone for this title+category.
    if (options && options.clearTombstone) {
      await clearDeletedTombstone(data);
    }

    return dbRowToArtwork(data);
  }

  async function updateArtwork(id, artwork) {
    const sb = ensureClient();
    const payload = artworkToDbPayload(artwork);
    if (!payload.title) {
      throw new Error("Artwork title is required.");
    }

    const { data, error } = await sb
      .from("artworks")
      .update(payload)
      .eq("id", id)
      .select("*")
      .single();

    if (error) {
      throw new Error(error.message || "Failed to update artwork.");
    }

    return dbRowToArtwork(data);
  }

  async function updateArtworkAvailability(id, availability) {
    const sb = ensureClient();
    const normalized = normalizeAvailability(availability, true);

    const { data, error } = await sb
      .from("artworks")
      .update({
        availability: normalized,
        available: normalized !== "unavailable"
      })
      .eq("id", id)
      .select("*")
      .single();

    if (error) {
      throw new Error(error.message || "Failed to update artwork availability.");
    }

    return dbRowToArtwork(data);
  }

  async function deleteArtwork(id, imagePath, artworkMeta) {
    const sb = ensureClient();

    // Capture full artwork metadata before deleting so we always write an accurate tombstone
    let meta = artworkMeta && artworkMeta.title ? artworkMeta : null;
    if (!meta) {
      const { data: existingRow } = await sb
        .from("artworks")
        .select("id, title, category")
        .eq("id", id)
        .maybeSingle();
      if (existingRow) {
        meta = existingRow;
      }
    }

    const { error } = await sb.from("artworks").delete().eq("id", id);

    if (error) {
      throw new Error(error.message || "Failed to delete artwork.");
    }

    // Record tombstone in both Supabase (cross-device) and localStorage (instant fallback)
    // so "Import Local to Cloud" will never resurrect this painting.
    if (meta) {
      await recordDeletedTombstone(Object.assign({ id }, meta));
    }

    if (imagePath) {
      await deleteArtworkImage(imagePath);
    }
  }

  // Migrates only genuinely missing paintings from localStorage (including base64 data-URL photos)
  // into Supabase Database + Storage. Respects deletion tombstones and never modifies localStorage
  // `artbyshreya_artworks` or deletes existing data/images.
  async function importLocalArtworksToCloud(localArtworks, onProgress) {
    ensureClient();
    const existingCloud = await fetchArtworks();
    const existingKeys = new Set(
      existingCloud.map((a) => buildArtworkKey(a.title, a.category))
    );

    const { tombstones, cloudTableAvailable } = await fetchDeletedTombstones();

    let imported = 0;
    let skipped = 0;
    let skippedExisting = 0;
    let skippedDeleted = 0;
    const errors = [];

    for (let i = 0; i < localArtworks.length; i++) {
      const item = localArtworks[i];
      if (!item || !item.title) {
        skipped++;
        continue;
      }

      const key = buildArtworkKey(item.title, item.category);
      if (existingKeys.has(key)) {
        skipped++;
        skippedExisting++;
        continue;
      }

      // Never re-import paintings that were intentionally deleted from Supabase
      if (isArtworkTombstoned(item, tombstones)) {
        skipped++;
        skippedDeleted++;
        continue;
      }

      try {
        if (typeof onProgress === "function") {
          onProgress(`Uploading ${i + 1} of ${localArtworks.length}: "${item.title}"...`);
        }

        let imageUrl = item.image || "images/krishna.jpeg";
        let imagePath = item.imagePath || null;

        if (typeof imageUrl === "string" && imageUrl.startsWith("data:image/")) {
          const uploaded = await uploadDataUrlImage(imageUrl, item.title);
          imageUrl = uploaded.url;
          imagePath = uploaded.path;
        }

        await createArtwork(
          Object.assign({}, item, {
            image: imageUrl,
            imagePath
          })
        );
        existingKeys.add(key);
        imported++;
      } catch (err) {
        errors.push(`${item.title}: ${err.message}`);
      }
    }

    const updatedArtworks = await fetchArtworks();
    return {
      imported,
      skipped,
      skippedExisting,
      skippedDeleted,
      cloudTombstonesActive: cloudTableAvailable,
      errors,
      artworks: updatedArtworks
    };
  }

  // --- FEEDBACK CRUD ---
  async function fetchFeedback() {
    const sb = ensureClient();
    const { data, error } = await sb
      .from("feedback")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(error.message || "Failed to load feedback.");
    }

    return (data || []).map(dbRowToFeedback);
  }

  async function createFeedback(entry) {
    const sb = ensureClient();
    const payload = {
      id: entry.id || "fb-" + Date.now(),
      name: String(entry.name || "").trim(),
      city: String(entry.city || "Art Patron").trim(),
      artwork_tag: String(entry.artworkTag || "Studio Acquisition").trim(),
      rating: Math.min(5, Math.max(1, Number(entry.rating || 5))),
      message: String(entry.message || "").trim(),
      verified: entry.verified !== false,
      created_at: new Date().toISOString()
    };

    const { data, error } = await sb
      .from("feedback")
      .insert([payload])
      .select("*")
      .single();

    if (error) {
      throw new Error(error.message || "Failed to save feedback.");
    }

    return dbRowToFeedback(data);
  }

  async function deleteFeedback(id) {
    const sb = ensureClient();
    const { error } = await sb.from("feedback").delete().eq("id", id);
    if (error) {
      throw new Error(error.message || "Failed to delete feedback.");
    }
  }

  global.ArtByShreyaDB = {
    client,
    config,
    isConfigured: Boolean(configured && client),
    ALLOWED_IMAGE_TYPES,
    MAX_IMAGE_BYTES,
    getSession,
    onAuthStateChange,
    isCurrentUserAdmin,
    signInAdmin,
    signOutAdmin,
    uploadArtworkImage,
    uploadDataUrlImage,
    deleteArtworkImage,
    fetchArtworks,
    createArtwork,
    updateArtwork,
    updateArtworkAvailability,
    deleteArtwork,
    fetchDeletedTombstones,
    recordLocalTombstone,
    recordDeletedTombstone,
    clearDeletedTombstone,
    isArtworkTombstoned,
    buildArtworkKey,
    importLocalArtworksToCloud,
    fetchFeedback,
    createFeedback,
    deleteFeedback,
    dbRowToArtwork,
    dbRowToFeedback
  };
})(window);
