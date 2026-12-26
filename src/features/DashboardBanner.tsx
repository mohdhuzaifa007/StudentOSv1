import { useEffect, useRef, useState, type ReactNode } from "react";
import { ImagePlus, RotateCcw, Check } from "lucide-react";

type Photo = { image: Blob; ratio: number; position: number };

// Photos belong to this device and account. Keep them separate from synced records and exports.
function wallpaper(owner: string, value?: Photo | null) {
  return new Promise<Photo | null>((resolve, reject) => {
    const open = indexedDB.open("studentos-wallpapers", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("photos");
    open.onerror = open.onblocked = () => reject(new Error("Storage unavailable"));
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction("photos", value === undefined ? "readonly" : "readwrite");
      const photos = tx.objectStore("photos");
      const request = value === undefined
        ? photos.get(owner)
        : value === null ? photos.delete(owner) : photos.put(value, owner);
      tx.oncomplete = () => resolve(value === undefined ? request.result ?? null : value);
      tx.onabort = () => reject(tx.error);
      db.close();
    };
  });
}

async function prepare(file: File): Promise<Photo> {
  if (!file.size || file.type === "image/svg+xml" || (file.type && !file.type.startsWith("image/")))
    throw new Error("Choose a photo such as a JPG, PNG or WebP.");
  if (file.size > 32 * 1024 * 1024)
    throw new Error("Choose a photo smaller than 32 MB.");
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const { naturalWidth: w, naturalHeight: h } = image;
    const scale = Math.min(1, 2048 / Math.max(w, h));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(w * scale));
    canvas.height = Math.max(1, Math.round(h * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error();
    context.fillStyle = "#17264a";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    // Store only the resized pixels. Original filenames and camera metadata stay out.
    const copy = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((blob) => blob ? resolve(blob) : reject(), "image/jpeg", 0.88),
    );
    return { image: copy, ratio: w / h, position: 50 };
  } catch {
    throw new Error("Couldn’t open that photo. Try a JPG, PNG or WebP.");
  } finally {
    URL.revokeObjectURL(url);
  }
}

type Props = {
  owner: string;
  children: ReactNode;
  editButton: ReactNode;
};

export default function DashboardBanner({ owner, children, editButton }: Props) {
  const [saved, setSaved] = useState<Photo | null>(null);
  const [draft, setDraft] = useState<Photo | null>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const [ratio, setRatio] = useState(1);
  const [url, setUrl] = useState("");
  const banner = useRef<HTMLElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const photo = open ? draft : saved;
  const horizontal = photo && photo.ratio > ratio;

  useEffect(() => {
    let active = true;
    wallpaper(owner)
      .then((entry) => { if (active) setSaved(entry); })
      .catch(() => { if (active) setError("Photo storage is unavailable on this device."); })
      .finally(() => { if (active) setBusy(false); });
    return () => { active = false; };
  }, [owner]);

  useEffect(() => {
    if (!photo) { setUrl(""); return; }
    const src = URL.createObjectURL(photo.image);
    setUrl(src);
    return () => URL.revokeObjectURL(src);
  }, [photo?.image]);

  useEffect(() => {
    const element = banner.current!;
    const measure = () => setRatio(element.clientWidth / Math.max(1, element.clientHeight));
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  function close() {
    setOpen(false);
    setError("");
    setDraft(null);
    toggle.current?.focus({ preventScroll: true });
  }

  async function choose(file: File) {
    setBusy(true);
    setError("");
    try { setDraft(await prepare(file)); }
    catch (e) { setError(e instanceof Error ? e.message : "Choose another photo."); }
    finally { setBusy(false); }
  }

  async function save() {
    setBusy(true);
    try {
      await wallpaper(owner, draft);
      setSaved(draft);
      close();
    } catch {
      setError("Couldn’t save the wallpaper. Check device storage and try again.");
    } finally { setBusy(false); }
  }

  return (
    <>
      <section ref={banner} className={"hero dashboardBanner" + (photo && url ? " hasPhoto" : "")}>
        {photo && url && (
          <img
            className="wallpaperPhoto"
            src={url}
            alt=""
            style={{ objectPosition: horizontal ? photo.position + "% 50%" : "50% " + photo.position + "%" }}
          />
        )}
        {children}
        <div className="dashTitle">
          <h2>Overview</h2>
          <button
            className="editBtn wallpaperToggle"
            type="button"
            ref={toggle}
            aria-label="Wallpaper"
            aria-expanded={open}
            title="Wallpaper"
            disabled={busy}
            onClick={() => {
              if (open) close();
              else { setDraft(saved); setOpen(true); }
            }}
          >
            <ImagePlus /> Wallpaper
          </button>
          {editButton}
        </div>
      </section>
      {open && (
        <section
          className="wallpaperEditor card"
          aria-label="Dashboard wallpaper"
          onKeyDown={(e) => { if (e.key === "Escape" && !busy) close(); }}
        >
          <div className="wallpaperTools">
            <input
              ref={picker}
              type="file"
              accept="image/*"
              aria-label="Choose wallpaper photo"
              hidden
              onChange={(e) => {
                const file = e.currentTarget.files?.[0];
                e.currentTarget.value = "";
                if (file) void choose(file);
              }}
            />
            <button className="btn" type="button" disabled={busy} onClick={() => picker.current?.click()}>
              <ImagePlus /> Choose photo
            </button>
            {draft && (
              <button className="link" type="button" disabled={busy} onClick={() => {
                setDraft(null);
                setError("");
              }}>
                <RotateCcw /> Restore default
              </button>
            )}
          </div>
          {draft && (
            <label className="wallpaperPosition">
              {horizontal ? "Horizontal position" : "Vertical position"}
              <input
                type="range" min="0" max="100" value={draft.position} disabled={busy}
                onChange={(e) => setDraft({ ...draft, position: Number(e.target.value) })}
              />
            </label>
          )}
          <div className="wallpaperActions">
            <small role="status">{busy ? "Processing…" : "Saved only on this device."}</small>
            <button className="btn" type="button" disabled={busy} onClick={close} data-form-back="">Cancel</button>
            <button className="primary" type="button" disabled={busy || draft === saved} onClick={save}>
              <Check /> Save
            </button>
          </div>
          {error && <small role="alert">{error}</small>}
        </section>
      )}
    </>
  );
}
