import { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { Upload, X, AlertCircle, CheckCircle, Video as VideoIcon } from 'lucide-react';
import { uploadImage } from '../lib/storage';

const ACCEPT = 'image/jpeg,image/png,image/webp,image/svg+xml';
const MAX_BYTES = 10 * 1024 * 1024;

function validate(file: File): string | null {
  const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'];
  if (!allowed.includes(file.type)) return 'Unsupported format — use JPG, PNG, WEBP or SVG.';
  if (file.size > MAX_BYTES) return `${file.name} exceeds the 10 MB limit.`;
  return null;
}

// ── Fake progress animation ───────────────────────────────────────────────────
function useProgress() {
  const [pct, setPct] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  function start() {
    setPct(18);
    timer.current = setInterval(() => setPct(p => Math.min(p + 12, 84)), 175);
  }
  function done()  { if (timer.current) clearInterval(timer.current); setPct(100); }
  function reset() { if (timer.current) clearInterval(timer.current); setPct(0); }
  return { pct, start, done, reset };
}

// ── Progress bar ──────────────────────────────────────────────────────────────
function ProgressBar({ pct, error }: { pct: number; error?: string | null }) {
  return (
    <div className="space-y-1 mt-2">
      <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${error ? 'bg-red-500' : 'bg-gradient-to-r from-red-700 to-red-400'}`}
          initial={{ width: 0 }}
          animate={{ width: `${error ? 100 : pct}%` }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
        />
      </div>
      <p className={`text-xs ${error ? 'text-red-400' : pct >= 100 ? 'text-green-400' : 'text-gray-500'}`}>
        {error ?? (pct >= 100 ? '✓ Upload complete' : 'Uploading…')}
      </p>
    </div>
  );
}

// ── Drop zone ─────────────────────────────────────────────────────────────────
function Zone({ onFiles, multiple, compact }: {
  onFiles: (files: File[]) => void;
  multiple?: boolean;
  compact?: boolean;
}) {
  const [over, setOver] = useState(false);
  const ref = useRef<HTMLInputElement>(null);

  function collect(list: FileList | null) {
    if (list?.length) onFiles(Array.from(list));
  }

  return (
    <div
      onDrop={e => { e.preventDefault(); setOver(false); collect(e.dataTransfer.files); }}
      onDragOver={e => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onClick={() => ref.current?.click()}
      className={`border-2 border-dashed rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all select-none
        ${compact ? 'h-14 gap-0.5' : 'h-36 gap-1.5'}
        ${over
          ? 'border-red-500 bg-red-500/10'
          : 'border-gray-700 hover:border-gray-500 bg-gray-950/40 hover:bg-gray-900/60'}`}
    >
      <Upload className={`text-gray-600 ${compact ? 'w-4 h-4' : 'w-7 h-7'}`} />
      {compact ? (
        <p className="text-gray-600 text-xs">Add more images</p>
      ) : (
        <>
          <p className="text-gray-500 text-sm">
            Drop here or <span className="text-red-400 font-medium">click to upload</span>
          </p>
          <p className="text-gray-700 text-xs">JPG, PNG, WEBP, SVG · max 10 MB each</p>
        </>
      )}
      <input
        ref={ref}
        type="file"
        accept={ACCEPT}
        multiple={multiple}
        className="hidden"
        onChange={e => { collect(e.target.files); (e.target as HTMLInputElement).value = ''; }}
      />
    </div>
  );
}

// ── Single image uploader ─────────────────────────────────────────────────────
export function SingleImageUploader({ value, onChange, folder = 'general', circle }: {
  value: string | null;
  onChange: (url: string | null) => void;
  folder?: string;
  circle?: boolean;
}) {
  const { pct, start, done, reset } = useProgress();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const replaceRef = useRef<HTMLInputElement>(null);

  async function handle(files: File[]) {
    const file = files[0];
    if (!file) return;
    const err = validate(file);
    if (err) { setError(err); return; }
    setError(null);
    setBusy(true);
    start();
    try {
      const url = await uploadImage(file, folder);
      done();
      onChange(url);
      setTimeout(() => { setBusy(false); reset(); }, 900);
    } catch (e: any) {
      reset();
      setError(e.message ?? 'Upload failed');
      setBusy(false);
    }
  }

  const shape = circle ? 'rounded-full' : 'rounded-xl';

  return (
    <div className={`space-y-2 ${circle ? 'inline-block' : ''}`}>
      {value ? (
        <div className={`relative group ${circle ? 'w-24 h-24' : ''}`}>
          <img
            src={value}
            alt=""
            className={`${circle ? 'w-24 h-24' : 'w-full h-44'} object-cover border border-gray-700 ${shape}`}
            onError={e => { (e.target as HTMLImageElement).style.opacity = '0.35'; }}
          />
          <div className={`absolute inset-0 ${shape} bg-black/65 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2`}>
            <button
              type="button"
              onClick={() => replaceRef.current?.click()}
              className="bg-white/20 hover:bg-white/35 text-white rounded-lg px-2.5 py-1.5 text-xs font-semibold flex items-center gap-1.5 backdrop-blur-sm"
            >
              <Upload className="w-3 h-3" />
              {circle ? '' : 'Change'}
            </button>
            <button
              type="button"
              onClick={() => onChange(null)}
              className="bg-red-600/80 hover:bg-red-500 text-white rounded-lg px-2.5 py-1.5 text-xs font-semibold flex items-center gap-1.5"
            >
              <X className="w-3 h-3" />
              {circle ? '' : 'Remove'}
            </button>
          </div>
          <input
            ref={replaceRef}
            type="file"
            accept={ACCEPT}
            className="hidden"
            onChange={e => { handle(Array.from(e.target.files ?? [])); (e.target as HTMLInputElement).value = ''; }}
          />
        </div>
      ) : (
        <Zone onFiles={handle} />
      )}
      {(busy || error) && <ProgressBar pct={pct} error={error} />}
    </div>
  );
}

// ── Multi-image uploader ──────────────────────────────────────────────────────
interface Pending { id: string; name: string; pct: number; error?: string; }

export function MultiImageUploader({ value, onChange, folder = 'general' }: {
  value: string[];
  onChange: (urls: string[]) => void;
  folder?: string;
}) {
  const [pending, setPending] = useState<Pending[]>([]);
  // ref always holds latest value so concurrent uploads don't stomp each other
  const latestRef = useRef(value);
  latestRef.current = value;

  async function handle(files: File[]) {
    const valid: Array<{ file: File; id: string }> = [];
    const errors: string[] = [];

    for (const f of files) {
      const err = validate(f);
      if (err) errors.push(err);
      else valid.push({ file: f, id: `${Date.now()}-${Math.random().toString(36).slice(2)}` });
    }

    if (!valid.length) {
      // Surface first validation error via a transient pending item
      if (errors[0]) {
        const errId = `err-${Date.now()}`;
        setPending(p => [...p, { id: errId, name: 'Validation error', pct: 0, error: errors[0] }]);
        setTimeout(() => setPending(p => p.filter(x => x.id !== errId)), 4000);
      }
      return;
    }

    const batch: Pending[] = valid.map(({ file, id }) => ({ id, name: file.name, pct: 0 }));
    setPending(p => [...p, ...batch]);

    await Promise.all(valid.map(async ({ file, id }) => {
      const timer = setInterval(() => {
        setPending(p => p.map(x => x.id === id ? { ...x, pct: Math.min(x.pct + 13, 84) } : x));
      }, 175);

      try {
        const url = await uploadImage(file, folder);
        clearInterval(timer);
        const next = [...latestRef.current, url];
        latestRef.current = next;
        onChange(next);
        setPending(p => p.map(x => x.id === id ? { ...x, pct: 100 } : x));
        setTimeout(() => setPending(p => p.filter(x => x.id !== id)), 1200);
      } catch (e: any) {
        clearInterval(timer);
        setPending(p => p.map(x => x.id === id ? { ...x, pct: 0, error: e.message ?? 'Upload failed' } : x));
        setTimeout(() => setPending(p => p.filter(x => x.id !== id)), 4000);
      }
    }));
  }

  function remove(url: string) {
    onChange(value.filter(u => u !== url));
  }

  return (
    <div className="space-y-3">
      {/* Uploaded thumbnails */}
      {value.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
          {value.map((url, i) => (
            <motion.div
              key={url}
              layout
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              className="relative group aspect-square rounded-lg overflow-hidden bg-gray-900 border border-gray-800"
            >
              <img
                src={url}
                alt={`Image ${i + 1}`}
                className="w-full h-full object-cover"
                onError={e => { (e.target as HTMLImageElement).style.opacity = '0.3'; }}
              />
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <button
                  type="button"
                  onClick={() => remove(url)}
                  className="w-7 h-7 bg-red-600 hover:bg-red-500 text-white rounded-full flex items-center justify-center shadow-lg"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="absolute bottom-0.5 right-0.5 bg-black/70 rounded text-white text-[10px] px-1 leading-4 pointer-events-none">
                {i + 1}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* In-flight uploads */}
      {pending.map(p => (
        <motion.div
          key={p.id}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="flex items-center gap-3 bg-gray-900/60 rounded-lg p-3 border border-gray-800"
        >
          {p.error
            ? <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
            : p.pct >= 100
              ? <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />
              : <div className="w-4 h-4 border-2 border-gray-700 border-t-red-400 rounded-full animate-spin flex-shrink-0" />
          }
          <div className="flex-1 min-w-0">
            <p className="text-gray-400 text-xs truncate mb-1">{p.name}</p>
            <div className="h-1 bg-gray-800 rounded-full overflow-hidden">
              <motion.div
                className={`h-full rounded-full ${p.error ? 'bg-red-500' : 'bg-gradient-to-r from-red-700 to-red-400'}`}
                animate={{ width: `${p.error ? 100 : p.pct}%` }}
                transition={{ duration: 0.25 }}
              />
            </div>
            {p.error && <p className="text-red-400 text-xs mt-0.5">{p.error}</p>}
          </div>
        </motion.div>
      ))}

      {/* Drop zone (compact when images already exist) */}
      <Zone onFiles={handle} multiple compact={value.length > 0} />

      {value.length > 0 && (
        <p className="text-gray-600 text-xs">{value.length} image{value.length !== 1 ? 's' : ''} · hover a thumbnail to remove</p>
      )}
    </div>
  );
}

// ── Video uploader (MP4 / WebM) ───────────────────────────────────────────────
const VIDEO_MAX = 200 * 1024 * 1024; // 200 MB

export function VideoUploader({ value, onChange, folder = 'hero-banners' }: {
  value: string | null;
  onChange: (url: string | null) => void;
  folder?: string;
}) {
  const { pct, start, done, reset } = useProgress();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handle(file: File) {
    if (!file.type.startsWith('video/')) { setError('Please upload an MP4 or WebM video file.'); return; }
    if (file.size > VIDEO_MAX) { setError(`File exceeds the 200 MB limit.`); return; }
    setError(null);
    setBusy(true);
    start();
    try {
      const url = await uploadImage(file, folder);
      done();
      onChange(url);
      setTimeout(() => { setBusy(false); reset(); }, 900);
    } catch (e: any) {
      reset();
      setError(e.message ?? 'Upload failed');
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      {value ? (
        <div className="relative group rounded-xl overflow-hidden border border-gray-700 bg-gray-900 aspect-video">
          <video src={value} className="w-full h-full object-cover" muted playsInline />
          <div className="absolute inset-0 bg-black/65 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="bg-white/20 hover:bg-white/35 text-white rounded-lg px-2.5 py-1.5 text-xs font-semibold flex items-center gap-1.5 backdrop-blur-sm"
            >
              <Upload className="w-3 h-3" />Replace
            </button>
            <button
              type="button"
              onClick={() => onChange(null)}
              className="bg-red-600/80 hover:bg-red-500 text-white rounded-lg px-2.5 py-1.5 text-xs font-semibold flex items-center gap-1.5"
            >
              <X className="w-3 h-3" />Remove
            </button>
          </div>
        </div>
      ) : (
        <div
          onClick={() => inputRef.current?.click()}
          className="border-2 border-dashed border-gray-700 hover:border-gray-500 bg-gray-950/40 hover:bg-gray-900/60 rounded-xl h-36 flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-all"
        >
          <VideoIcon className="w-7 h-7 text-gray-600" />
          <p className="text-gray-500 text-sm">Drop video or <span className="text-red-400 font-medium">click to upload</span></p>
          <p className="text-gray-700 text-xs">MP4, WebM · max 200 MB</p>
        </div>
      )}
      {(busy || error) && <ProgressBar pct={pct} error={error} />}
      <input
        ref={inputRef}
        type="file"
        accept="video/mp4,video/webm"
        className="hidden"
        onChange={e => { const f = e.target.files?.[0]; if (f) handle(f); (e.target as HTMLInputElement).value = ''; }}
      />
    </div>
  );
}
