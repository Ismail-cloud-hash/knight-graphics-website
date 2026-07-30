import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Button }      from './ui/button';
import { Input }       from './ui/input';
import { Textarea }    from './ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge }       from './ui/badge';
import {
  LogOut, Plus, Edit2, Trash2, Save, X, Star,
  ChevronDown, ChevronUp, Briefcase, Mail, BarChart3,
  Settings, Eye, EyeOff, MessageSquare, CheckCircle,
  AlertCircle, Package, Image as ImageIcon, DollarSign,
  Link2, Shield, LayoutDashboard, TrendingUp, Users,
  Inbox, RefreshCw, GripVertical, Search, UserCircle,
  Phone, Globe, Layers, Film,
} from 'lucide-react';
import { signOut }           from '../lib/auth';
import { useAuth }           from '../hooks/useAuth';
import {
  portfolioDB, servicesDB, reviewsDB, statsDB, contactDB, teamDB, heroBannersDB, aboutUsDB,
  getDashboardCounts,
  type PortfolioProject, type Service, type ClientReview,
  type HomepageStat, type ContactSubmission, type TeamMember, type HeroBanner, type AboutUs,
} from '../lib/db';
import { SingleImageUploader, MultiImageUploader, VideoUploader } from './ImageUploader';
import { deleteImage } from '../lib/storage';

// ─── shared UI ───────────────────────────────────────────────────────────────
type Tab = 'overview' | 'about' | 'portfolio' | 'services' | 'reviews' | 'contacts' | 'stats' | 'team' | 'banners';

const CATEGORIES = ['Web Design','Branding','Social Media','Video','Packaging','Print','Billing & POS'] as const;
const ICONS = ['Code','Megaphone','Palette','Printer','Package','Video','CreditCard','Sparkles','Star','Globe'];

function Spinner({ sm }: { sm?: boolean }) {
  return (
    <motion.div
      className={sm ? 'w-4 h-4 border border-white/30 border-t-white rounded-full' : 'w-6 h-6 border-2 border-white/30 border-t-white rounded-full'}
      animate={{ rotate: 360 }}
      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
    />
  );
}

function Toast({ msg, type, onClose }: { msg: string; type: 'ok' | 'err'; onClose: () => void }) {
  useEffect(() => { const t = setTimeout(onClose, 4000); return () => clearTimeout(t); }, [onClose]);
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }}
      className={`fixed bottom-6 right-6 z-[200] flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl border text-sm font-medium
        ${type === 'ok' ? 'bg-green-950 border-green-700/50 text-green-300' : 'bg-red-950 border-red-700/50 text-red-300'}`}
    >
      {type === 'ok' ? <CheckCircle className="w-4 h-4 flex-shrink-0" /> : <AlertCircle className="w-4 h-4 flex-shrink-0" />}
      <span>{msg}</span>
      <button onClick={onClose} className="ml-1 opacity-60 hover:opacity-100"><X className="w-3.5 h-3.5" /></button>
    </motion.div>
  );
}

function useToast() {
  const [toast, setToast] = useState<{ msg: string; type: 'ok' | 'err' } | null>(null);
  const ok    = useCallback((msg: string) => setToast({ msg, type: 'ok' }),  []);
  const err   = useCallback((msg: string) => setToast({ msg, type: 'err' }), []);
  const clear = useCallback(() => setToast(null), []);
  return { toast, ok, err, clear };
}

const inp  = (extra = '') => `bg-gray-950 border-gray-700 text-white placeholder:text-gray-600 focus:border-red-500 focus:ring-1 focus:ring-red-500/20 ${extra}`;
const sel  = () => 'w-full bg-gray-950 border border-gray-700 text-white rounded-md px-3 py-2 text-sm focus:border-red-500 focus:outline-none';
const toggle = (on: boolean, set: () => void, label: string) => (
  <label className="flex items-center gap-3 cursor-pointer select-none">
    <div className={`w-10 h-5 rounded-full relative transition-colors duration-200 ${on ? 'bg-red-500' : 'bg-gray-700'}`} onClick={set}>
      <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all duration-200 ${on ? 'left-5' : 'left-0.5'}`} />
    </div>
    <span className="text-gray-300 text-sm font-medium">{label}</span>
  </label>
);

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-gray-500 text-xs font-semibold uppercase tracking-wider mb-1.5">
        {label}{required && <span className="text-red-500 ml-1">*</span>}
      </label>
      {children}
    </div>
  );
}

function Panel({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.2 }}>
      <Card className="bg-gray-900/70 border-gray-700 shadow-xl mb-6">
        <CardHeader className="pb-3 border-b border-gray-800 flex flex-row items-center justify-between">
          <CardTitle className="text-white text-base">{title}</CardTitle>
          <button onClick={onClose} className="text-gray-600 hover:text-white transition-colors"><X className="w-4 h-4" /></button>
        </CardHeader>
        <CardContent className="p-6">{children}</CardContent>
      </Card>
    </motion.div>
  );
}

function StatCard({ icon, label, value, sub, accent }: { icon: React.ReactNode; label: string; value: string | number; sub?: string; accent?: string }) {
  return (
    <Card className="bg-gray-900/50 border-gray-800">
      <CardContent className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${accent ?? 'bg-red-500/15 text-red-400'}`}>{icon}</div>
          {sub && <Badge className="text-xs bg-blue-500/20 text-blue-300 border border-blue-500/30">{sub}</Badge>}
        </div>
        <p className="text-3xl font-black text-white mb-0.5">{value}</p>
        <p className="text-gray-500 text-xs font-medium uppercase tracking-wide">{label}</p>
      </CardContent>
    </Card>
  );
}

// ─── Overview ─────────────────────────────────────────────────────────────────
function Overview({ onNav }: { onNav: (t: Tab) => void }) {
  const [counts, setCounts] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboardCounts()
      .then(c => setCounts(c))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const cards = [
    { icon: <Layers className="w-5 h-5" />,    label: 'Hero Banners',       value: counts?.banners   ?? '—', tab: 'banners'   as Tab, accent: 'bg-orange-500/15 text-orange-400' },
    { icon: <ImageIcon className="w-5 h-5" />, label: 'Portfolio Projects', value: counts?.portfolio ?? '—', tab: 'portfolio' as Tab, accent: 'bg-purple-500/15 text-purple-400' },
    { icon: <Briefcase className="w-5 h-5" />, label: 'Services',           value: counts?.services  ?? '—', tab: 'services'  as Tab, accent: 'bg-blue-500/15 text-blue-400' },
    { icon: <Star className="w-5 h-5" />,      label: 'Client Reviews',     value: counts?.reviews   ?? '—', tab: 'reviews'   as Tab, accent: 'bg-yellow-500/15 text-yellow-400' },
    { icon: <Users className="w-5 h-5" />,     label: 'Team Members',       value: counts?.team      ?? '—', tab: 'team'      as Tab, accent: 'bg-cyan-500/15 text-cyan-400' },
    { icon: <Inbox className="w-5 h-5" />,     label: 'Contact Messages',   value: counts?.messages  ?? '—', tab: 'contacts'  as Tab, sub: counts?.newMessages ? `${counts.newMessages} new` : undefined, accent: 'bg-green-500/15 text-green-400' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-black text-white">Dashboard Overview</h2>
        <p className="text-gray-500 text-sm mt-0.5">Knight Graphics content management system</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><Spinner /></div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {cards.map(c => (
            <button key={c.tab} onClick={() => onNav(c.tab)} className="text-left transition-transform hover:-translate-y-0.5">
              <StatCard icon={c.icon} label={c.label} value={c.value} sub={c.sub} accent={c.accent} />
            </button>
          ))}
        </div>
      )}

      <div>
        <h3 className="text-white font-bold mb-3 text-sm uppercase tracking-wider">Quick Actions</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {[
            { label: 'Manage Hero Banners',   tab: 'banners'   as Tab, icon: <Layers className="w-4 h-4" />,    color: 'border-orange-700/40 hover:border-orange-500 text-orange-300' },
            { label: 'Add Portfolio Project', tab: 'portfolio' as Tab, icon: <Plus className="w-4 h-4" />,      color: 'border-purple-700/40 hover:border-purple-500 text-purple-300' },
            { label: 'Add Client Review',     tab: 'reviews'   as Tab, icon: <Plus className="w-4 h-4" />,      color: 'border-yellow-700/40 hover:border-yellow-500 text-yellow-300' },
            { label: 'Edit Statistics',       tab: 'stats'     as Tab, icon: <BarChart3 className="w-4 h-4" />, color: 'border-red-700/40 hover:border-red-500 text-red-300' },
            { label: 'Manage Services',       tab: 'services'  as Tab, icon: <Briefcase className="w-4 h-4" />, color: 'border-blue-700/40 hover:border-blue-500 text-blue-300' },
            { label: 'Manage Team',           tab: 'team'      as Tab, icon: <Users className="w-4 h-4" />,     color: 'border-cyan-700/40 hover:border-cyan-500 text-cyan-300' },
            { label: 'View Messages',         tab: 'contacts'  as Tab, icon: <Mail className="w-4 h-4" />,      color: 'border-green-700/40 hover:border-green-500 text-green-300' },
          ].map(a => (
            <button key={a.tab + a.label} onClick={() => onNav(a.tab)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl bg-gray-900/40 border transition-all duration-200 text-sm font-semibold ${a.color}`}>
              {a.icon}{a.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Portfolio CRUD ───────────────────────────────────────────────────────────
function PortfolioSection({ onToast }: { onToast: (m: string, t: 'ok' | 'err') => void }) {
  const [items, setItems]     = useState<PortfolioProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm]       = useState<Partial<PortfolioProject> & { tagsRaw?: string }>({});
  const [editing, setEditing] = useState<string | null>(null);
  const [open, setOpen]       = useState(false);
  const [saving, setSaving]   = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try { setItems(await portfolioDB.list()); } catch (e: any) { onToast(e.message, 'err'); }
    setLoading(false);
  }, [onToast]);

  useEffect(() => { load(); }, [load]);

  function openCreate() {
    setEditing(null);
    setForm({ is_featured: false, display_order: 99, category: 'Web Design', gallery: [], tags: [], tagsRaw: '' });
    setOpen(true);
  }

  function openEdit(item: PortfolioProject) {
    setEditing(item.id);
    setForm({ ...item, tagsRaw: item.tags.join(', ') });
    setOpen(true);
  }

  function close() { setOpen(false); setEditing(null); setForm({}); }

  async function save() {
    if (!form.title?.trim()) { onToast('Title is required.', 'err'); return; }
    setSaving(true);
    const payload = {
      title:         form.title!,
      category:      form.category ?? 'Web Design',
      description:   form.description ?? null,
      cover_image:   form.cover_image ?? null,
      gallery:       form.gallery ?? [],
      client_name:   form.client_name ?? null,
      tags:          (form.tagsRaw ?? '').split(',').map(s => s.trim()).filter(Boolean),
      results:       form.results ?? null,
      external_link: form.external_link ?? null,
      is_featured:   !!form.is_featured,
      display_order: Number(form.display_order) || 99,
    };
    try {
      if (editing) { await portfolioDB.update(editing, payload); onToast('Project updated!', 'ok'); }
      else         { await portfolioDB.create(payload as any);   onToast('Project created!', 'ok'); }
      await load(); close();
    } catch (e: any) { onToast(e.message, 'err'); }
    setSaving(false);
  }

  async function remove(id: string, title: string) {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return;
    const item = items.find(i => i.id === id);
    try {
      await portfolioDB.delete(id);
      if (item?.cover_image) deleteImage(item.cover_image).catch(() => {});
      (item?.gallery ?? []).forEach(url => deleteImage(url).catch(() => {}));
      onToast('Project deleted.', 'ok'); await load();
    }
    catch (e: any) { onToast(e.message, 'err'); }
  }

  async function toggleFeatured(item: PortfolioProject) {
    try { await portfolioDB.update(item.id, { is_featured: !item.is_featured }); await load(); }
    catch (e: any) { onToast(e.message, 'err'); }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-white">Portfolio Projects</h2>
          <p className="text-gray-500 text-sm mt-0.5">{items.length} project{items.length !== 1 ? 's' : ''}</p>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={load} className="border-gray-700 text-gray-400 hover:text-white h-9"><RefreshCw className="w-3.5 h-3.5" /></Button>
          <Button size="sm" onClick={openCreate} className="bg-gradient-to-r from-red-700 to-red-500 text-white h-9"><Plus className="w-4 h-4 mr-1.5" />Add Project</Button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <Panel title={editing ? 'Edit Project' : 'New Project'} onClose={close}>
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="Title" required>
                  <Input value={form.title ?? ''} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} placeholder="Project title" className={inp()} />
                </Field>
                <Field label="Category">
                  <select value={form.category ?? 'Web Design'} onChange={e => setForm(p => ({ ...p, category: e.target.value as any }))} className={sel()}>
                    {CATEGORIES.map(c => <option key={c} value={c} className="bg-gray-950">{c}</option>)}
                  </select>
                </Field>
                <Field label="Client Name">
                  <Input value={form.client_name ?? ''} onChange={e => setForm(p => ({ ...p, client_name: e.target.value }))} placeholder="Client or company" className={inp()} />
                </Field>
                <Field label="Display Order">
                  <Input type="number" value={form.display_order ?? 99} onChange={e => setForm(p => ({ ...p, display_order: +e.target.value }))} className={inp()} min={1} />
                </Field>
              </div>

              <Field label="Description">
                <Textarea value={form.description ?? ''} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} placeholder="What was done, goals, outcome..." rows={3} className={inp('resize-none')} />
              </Field>

              <Field label="Cover Image">
                <SingleImageUploader
                  value={form.cover_image ?? null}
                  onChange={url => setForm(p => ({ ...p, cover_image: url ?? undefined }))}
                  folder="portfolio"
                />
              </Field>

              <Field label="Gallery Images">
                <MultiImageUploader
                  value={form.gallery ?? []}
                  onChange={urls => setForm(p => ({ ...p, gallery: urls }))}
                  folder="gallery"
                />
              </Field>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="Tags (comma-separated)">
                  <Input value={form.tagsRaw ?? ''} onChange={e => setForm(p => ({ ...p, tagsRaw: e.target.value }))} placeholder="Branding, Print, UI/UX" className={inp()} />
                </Field>
                <Field label="Results / Impact">
                  <Input value={form.results ?? ''} onChange={e => setForm(p => ({ ...p, results: e.target.value }))} placeholder="350% engagement increase" className={inp()} />
                </Field>
              </div>

              <Field label="External Link (optional)">
                <div className="relative">
                  <Link2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
                  <Input value={form.external_link ?? ''} onChange={e => setForm(p => ({ ...p, external_link: e.target.value }))} placeholder="https://..." className={inp('pl-9')} />
                </div>
              </Field>

              {toggle(!!form.is_featured, () => setForm(p => ({ ...p, is_featured: !p.is_featured })), 'Featured on homepage')}

              <div className="flex gap-3 pt-3 border-t border-gray-800">
                <Button onClick={save} disabled={saving} className="bg-gradient-to-r from-red-700 to-red-500 text-white font-semibold">
                  {saving ? <div className="flex items-center gap-2"><Spinner sm /><span>Saving…</span></div> : <><Save className="w-4 h-4 mr-1.5" />{editing ? 'Update' : 'Create'}</>}
                </Button>
                <Button onClick={close} variant="outline" className="border-gray-700 text-gray-400 hover:text-white"><X className="w-4 h-4 mr-1" />Cancel</Button>
              </div>
            </div>
          </Panel>
        )}
      </AnimatePresence>

      {loading ? <div className="flex justify-center py-16"><Spinner /></div> : items.length === 0 ? (
        <div className="text-center py-16 text-gray-600"><ImageIcon className="w-12 h-12 mx-auto mb-3 opacity-20" /><p>No projects yet.</p></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {items.map(item => (
            <motion.div key={item.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <Card className={`bg-gray-900/40 border transition-colors ${editing === item.id ? 'border-red-500/50' : 'border-gray-800 hover:border-gray-700'}`}>
                <CardContent className="p-0">
                  <div className="aspect-video relative overflow-hidden rounded-t-lg bg-gray-900">
                    {item.cover_image && <img src={item.cover_image} alt="" className="w-full h-full object-cover" onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                    <div className="absolute top-2 left-2 flex gap-1.5 flex-wrap">
                      <Badge className="text-xs bg-black/60 border border-white/20 text-white">{item.category}</Badge>
                      {item.is_featured && <Badge className="text-xs bg-red-500/80 text-white">★ Featured</Badge>}
                    </div>
                    {item.gallery.length > 0 && <Badge className="absolute bottom-2 right-2 text-xs bg-black/60 border border-white/20 text-white">{item.gallery.length} gallery</Badge>}
                  </div>
                  <div className="p-4">
                    <h3 className="text-white font-bold text-sm mb-0.5 truncate">{item.title}</h3>
                    {item.client_name && <p className="text-red-400 text-xs font-medium mb-1">{item.client_name}</p>}
                    <p className="text-gray-500 text-xs mb-3 line-clamp-2">{item.description}</p>
                    {item.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-3">
                        {item.tags.slice(0, 3).map((t, i) => <Badge key={i} variant="outline" className="text-xs border-gray-700 text-gray-500 px-1.5 py-0">{t}</Badge>)}
                        {item.tags.length > 3 && <Badge variant="outline" className="text-xs border-gray-700 text-gray-600 px-1.5 py-0">+{item.tags.length - 3}</Badge>}
                      </div>
                    )}
                    <div className="flex gap-1.5">
                      <Button size="sm" onClick={() => openEdit(item)} variant="outline" className="flex-1 border-gray-700 text-gray-400 hover:text-white hover:border-red-500 text-xs h-8"><Edit2 className="w-3 h-3 mr-1" />Edit</Button>
                      <Button size="sm" onClick={() => toggleFeatured(item)} variant="outline" title={item.is_featured ? 'Unfeature' : 'Feature'} className={`border-gray-700 text-xs h-8 px-2 ${item.is_featured ? 'text-red-400' : 'text-gray-600 hover:text-yellow-400'}`}>★</Button>
                      <Button size="sm" onClick={() => remove(item.id, item.title)} variant="outline" className="border-gray-700 text-red-600 hover:text-red-400 hover:border-red-700 text-xs h-8 px-2"><Trash2 className="w-3 h-3" /></Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Services CRUD ────────────────────────────────────────────────────────────
function ServicesSection({ onToast }: { onToast: (m: string, t: 'ok' | 'err') => void }) {
  const [items, setItems]     = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm]       = useState<Partial<Service> & { featuresRaw?: string }>({});
  const [editing, setEditing] = useState<string | null>(null);
  const [open, setOpen]       = useState(false);
  const [saving, setSaving]   = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try { setItems(await servicesDB.list()); } catch (e: any) { onToast(e.message, 'err'); }
    setLoading(false);
  }, [onToast]);

  useEffect(() => { load(); }, [load]);

  function openCreate() {
    setEditing(null);
    setForm({ is_active: true, display_order: 99, icon_name: 'Sparkles', features: [], featuresRaw: '' });
    setOpen(true);
  }

  function openEdit(item: Service) {
    setEditing(item.id);
    setForm({ ...item, featuresRaw: item.features.join('\n') });
    setOpen(true);
  }

  function close() { setOpen(false); setEditing(null); setForm({}); }

  async function save() {
    if (!form.title?.trim()) { onToast('Title is required.', 'err'); return; }
    setSaving(true);
    const payload = {
      title:         form.title!,
      description:   form.description ?? null,
      image_url:     form.image_url   ?? null,
      icon_name:     form.icon_name   ?? 'Sparkles',
      features:      (form.featuresRaw ?? '').split('\n').map(s => s.trim()).filter(Boolean),
      pricing:       form.pricing      ?? null,
      display_order: Number(form.display_order) || 99,
      is_active:     !!form.is_active,
    };
    try {
      if (editing) { await servicesDB.update(editing, payload); onToast('Service updated!', 'ok'); }
      else         { await servicesDB.create(payload as any);   onToast('Service created!', 'ok'); }
      await load(); close();
    } catch (e: any) { onToast(e.message, 'err'); }
    setSaving(false);
  }

  async function remove(id: string, title: string) {
    if (!confirm(`Delete "${title}"?`)) return;
    const item = items.find(i => i.id === id);
    try {
      await servicesDB.delete(id);
      if (item?.image_url) deleteImage(item.image_url).catch(() => {});
      onToast('Service deleted.', 'ok'); await load();
    }
    catch (e: any) { onToast(e.message, 'err'); }
  }

  async function toggleActive(item: Service) {
    try { await servicesDB.update(item.id, { is_active: !item.is_active }); await load(); }
    catch (e: any) { onToast(e.message, 'err'); }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-white">Services</h2>
          <p className="text-gray-500 text-sm mt-0.5">{items.filter(i => i.is_active).length} active · {items.filter(i => !i.is_active).length} hidden</p>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={load} className="border-gray-700 text-gray-400 hover:text-white h-9"><RefreshCw className="w-3.5 h-3.5" /></Button>
          <Button size="sm" onClick={openCreate} className="bg-gradient-to-r from-red-700 to-red-500 text-white h-9"><Plus className="w-4 h-4 mr-1.5" />Add Service</Button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <Panel title={editing ? 'Edit Service' : 'New Service'} onClose={close}>
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="Title" required>
                  <Input value={form.title ?? ''} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} placeholder="Service name" className={inp()} />
                </Field>
                <Field label="Icon">
                  <select value={form.icon_name ?? 'Sparkles'} onChange={e => setForm(p => ({ ...p, icon_name: e.target.value }))} className={sel()}>
                    {ICONS.map(i => <option key={i} value={i} className="bg-gray-950">{i}</option>)}
                  </select>
                </Field>
              </div>

              <Field label="Description">
                <Textarea value={form.description ?? ''} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} placeholder="Brief description of the service" rows={2} className={inp('resize-none')} />
              </Field>

              <Field label="Service Image">
                <SingleImageUploader
                  value={form.image_url ?? null}
                  onChange={url => setForm(p => ({ ...p, image_url: url ?? undefined }))}
                  folder="services"
                />
              </Field>

              <Field label="Features (one per line)">
                <Textarea value={form.featuresRaw ?? ''} onChange={e => setForm(p => ({ ...p, featuresRaw: e.target.value }))} placeholder={"Responsive Design\nSEO Optimization\nFast Turnaround"} rows={5} className={inp('resize-none')} />
              </Field>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="Pricing (optional)">
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
                    <Input value={form.pricing ?? ''} onChange={e => setForm(p => ({ ...p, pricing: e.target.value }))} placeholder="Starting from $500" className={inp('pl-9')} />
                  </div>
                </Field>
                <Field label="Display Order">
                  <Input type="number" value={form.display_order ?? 99} onChange={e => setForm(p => ({ ...p, display_order: +e.target.value }))} className={inp()} min={1} />
                </Field>
              </div>

              {toggle(!!form.is_active, () => setForm(p => ({ ...p, is_active: !p.is_active })), 'Active on website')}

              <div className="flex gap-3 pt-3 border-t border-gray-800">
                <Button onClick={save} disabled={saving} className="bg-gradient-to-r from-red-700 to-red-500 text-white font-semibold">
                  {saving ? <div className="flex items-center gap-2"><Spinner sm /><span>Saving…</span></div> : <><Save className="w-4 h-4 mr-1.5" />{editing ? 'Update' : 'Create'}</>}
                </Button>
                <Button onClick={close} variant="outline" className="border-gray-700 text-gray-400 hover:text-white"><X className="w-4 h-4 mr-1" />Cancel</Button>
              </div>
            </div>
          </Panel>
        )}
      </AnimatePresence>

      {loading ? <div className="flex justify-center py-16"><Spinner /></div> : items.length === 0 ? (
        <div className="text-center py-16 text-gray-600"><Briefcase className="w-12 h-12 mx-auto mb-3 opacity-20" /><p>No services yet.</p></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map(item => (
            <motion.div key={item.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <Card className={`border transition-colors ${item.is_active ? 'bg-gray-900/40 border-gray-800 hover:border-gray-700' : 'bg-gray-900/20 border-gray-800/40 opacity-60'}`}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-3 mb-3">
                    {item.image_url ? (
                      <img src={item.image_url} alt="" className="w-10 h-10 rounded-lg object-cover flex-shrink-0 border border-gray-700"
                        onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                    ) : (
                      <div className="w-10 h-10 bg-red-500/15 rounded-lg flex items-center justify-center text-red-500 flex-shrink-0 border border-red-500/20">
                        <Package className="w-5 h-5" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-white font-bold text-sm truncate">{item.title}</h3>
                        <Badge className={`text-xs flex-shrink-0 ${item.is_active ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-gray-800 text-gray-600 border border-gray-700'}`}>{item.is_active ? 'Active' : 'Hidden'}</Badge>
                      </div>
                      <p className="text-gray-500 text-xs mt-0.5 line-clamp-2">{item.description}</p>
                      {item.pricing && <p className="text-red-400 text-xs mt-1 font-semibold">💰 {item.pricing}</p>}
                      {item.features.length > 0 && <p className="text-gray-600 text-xs mt-0.5">{item.features.length} feature{item.features.length !== 1 ? 's' : ''}</p>}
                    </div>
                  </div>
                  <div className="flex gap-1.5">
                    <Button size="sm" onClick={() => openEdit(item)} variant="outline" className="flex-1 border-gray-700 text-gray-400 hover:text-white hover:border-red-500 text-xs h-8"><Edit2 className="w-3 h-3 mr-1" />Edit</Button>
                    <Button size="sm" onClick={() => toggleActive(item)} variant="outline" title={item.is_active ? 'Hide' : 'Show'} className={`border-gray-700 text-xs h-8 px-2 ${item.is_active ? 'text-yellow-500' : 'text-green-500'}`}>{item.is_active ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}</Button>
                    <Button size="sm" onClick={() => remove(item.id, item.title)} variant="outline" className="border-gray-700 text-red-600 hover:text-red-400 text-xs h-8 px-2"><Trash2 className="w-3 h-3" /></Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Reviews CRUD ─────────────────────────────────────────────────────────────
function ReviewsSection({ onToast }: { onToast: (m: string, t: 'ok' | 'err') => void }) {
  const [items, setItems]     = useState<ClientReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm]       = useState<Partial<ClientReview>>({});
  const [editing, setEditing] = useState<string | null>(null);
  const [open, setOpen]       = useState(false);
  const [saving, setSaving]   = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try { setItems(await reviewsDB.list()); } catch (e: any) { onToast(e.message, 'err'); }
    setLoading(false);
  }, [onToast]);

  useEffect(() => { load(); }, [load]);

  function openCreate() {
    setEditing(null);
    setForm({ rating: 5, is_featured: true });
    setOpen(true);
  }

  function openEdit(item: ClientReview) {
    setEditing(item.id);
    setForm({ ...item });
    setOpen(true);
  }

  function close() { setOpen(false); setEditing(null); setForm({}); }

  async function save() {
    if (!form.name?.trim() || !form.review_text?.trim()) { onToast('Name and review text are required.', 'err'); return; }
    setSaving(true);
    const payload = {
      name:        form.name!,
      company:     form.company     ?? null,
      photo_url:   form.photo_url   ?? null,
      rating:      Math.min(5, Math.max(1, Number(form.rating) || 5)),
      review_text: form.review_text!,
      is_featured: !!form.is_featured,
    };
    try {
      if (editing) { await reviewsDB.update(editing, payload); onToast('Review updated!', 'ok'); }
      else         { await reviewsDB.create(payload as any);   onToast('Review added!',   'ok'); }
      await load(); close();
    } catch (e: any) { onToast(e.message, 'err'); }
    setSaving(false);
  }

  async function remove(id: string, name: string) {
    if (!confirm(`Delete review by "${name}"?`)) return;
    const item = items.find(i => i.id === id);
    try {
      await reviewsDB.delete(id);
      if (item?.photo_url) deleteImage(item.photo_url).catch(() => {});
      onToast('Review deleted.', 'ok'); await load();
    }
    catch (e: any) { onToast(e.message, 'err'); }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-white">Client Reviews</h2>
          <div className="flex items-center gap-1.5 mt-0.5">
            <Shield className="w-3.5 h-3.5 text-red-500" />
            <p className="text-red-400 text-xs font-semibold">Admin-only — no public submissions</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={load} className="border-gray-700 text-gray-400 hover:text-white h-9"><RefreshCw className="w-3.5 h-3.5" /></Button>
          <Button size="sm" onClick={openCreate} className="bg-gradient-to-r from-red-700 to-red-500 text-white h-9"><Plus className="w-4 h-4 mr-1.5" />Add Review</Button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <Panel title={editing ? 'Edit Review' : 'Add Review'} onClose={close}>
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="Client Name" required>
                  <Input value={form.name ?? ''} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="e.g. David Martinez" className={inp()} />
                </Field>
                <Field label="Company / Title">
                  <Input value={form.company ?? ''} onChange={e => setForm(p => ({ ...p, company: e.target.value }))} placeholder="e.g. TechCorp International" className={inp()} />
                </Field>
              </div>

              <Field label="Client Photo (optional)">
                <div className="flex items-start gap-4">
                  <SingleImageUploader
                    value={form.photo_url ?? null}
                    onChange={url => setForm(p => ({ ...p, photo_url: url ?? undefined }))}
                    folder="reviews"
                    circle
                  />
                  {!form.photo_url && (
                    <div className="flex-1 pt-1">
                      <p className="text-gray-600 text-xs leading-relaxed">
                        Upload a photo or logo for the reviewer.<br />
                        A colored avatar will be used if no photo is provided.
                      </p>
                      <div className="mt-3 flex items-center gap-2">
                        <img
                          src={`https://ui-avatars.com/api/?name=${encodeURIComponent(form.name || 'A')}&background=dc2626&color=fff&size=48`}
                          alt="avatar preview"
                          className="w-10 h-10 rounded-full border border-gray-700"
                        />
                        <span className="text-gray-600 text-xs">Auto-generated avatar preview</span>
                      </div>
                    </div>
                  )}
                </div>
              </Field>

              <Field label="Star Rating">
                <div className="flex gap-1 mt-1">
                  {[1,2,3,4,5].map(r => (
                    <button key={r} type="button" onClick={() => setForm(p => ({ ...p, rating: r }))} className={`text-3xl transition-all hover:scale-110 ${r <= (form.rating ?? 5) ? 'text-yellow-400' : 'text-gray-700'}`}>★</button>
                  ))}
                  <span className="text-gray-500 text-sm self-center ml-2">{form.rating ?? 5}/5</span>
                </div>
              </Field>

              <Field label="Review Text" required>
                <Textarea value={form.review_text ?? ''} onChange={e => setForm(p => ({ ...p, review_text: e.target.value }))} placeholder="What the client said…" rows={4} className={inp('resize-none')} />
              </Field>

              {toggle(!!form.is_featured, () => setForm(p => ({ ...p, is_featured: !p.is_featured })), 'Show on homepage')}

              <div className="flex gap-3 pt-3 border-t border-gray-800">
                <Button onClick={save} disabled={saving} className="bg-gradient-to-r from-red-700 to-red-500 text-white font-semibold">
                  {saving ? <div className="flex items-center gap-2"><Spinner sm /><span>Saving…</span></div> : <><Save className="w-4 h-4 mr-1.5" />{editing ? 'Update' : 'Add Review'}</>}
                </Button>
                <Button onClick={close} variant="outline" className="border-gray-700 text-gray-400 hover:text-white"><X className="w-4 h-4 mr-1" />Cancel</Button>
              </div>
            </div>
          </Panel>
        )}
      </AnimatePresence>

      {loading ? <div className="flex justify-center py-16"><Spinner /></div> : items.length === 0 ? (
        <div className="text-center py-16 text-gray-600"><Star className="w-12 h-12 mx-auto mb-3 opacity-20" /><p>No reviews yet.</p></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map(item => (
            <motion.div key={item.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <Card className={`bg-gray-900/40 border transition-colors ${editing === item.id ? 'border-red-500/50' : 'border-gray-800 hover:border-gray-700'}`}>
                <CardContent className="p-5">
                  <div className="flex items-start gap-3 mb-3">
                    <img
                      src={item.photo_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(item.name)}&background=dc2626&color=fff`}
                      alt={item.name} className="w-12 h-12 rounded-full object-cover flex-shrink-0 border border-gray-800"
                      onError={e => { (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(item.name)}&background=dc2626&color=fff`; }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-white font-bold leading-tight">{item.name}</h3>
                          <p className="text-gray-500 text-xs">{item.company}</p>
                        </div>
                        <Badge className={`text-xs flex-shrink-0 ${item.is_featured ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-gray-800 text-gray-600 border border-gray-700'}`}>{item.is_featured ? 'Visible' : 'Hidden'}</Badge>
                      </div>
                      <div className="flex gap-0.5 mt-1">
                        {[...Array(5)].map((_, i) => <Star key={i} className={`w-3 h-3 ${i < item.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-700'}`} />)}
                      </div>
                    </div>
                  </div>
                  <p className="text-gray-400 text-sm italic mb-4 line-clamp-3">"{item.review_text}"</p>
                  <div className="flex gap-1.5">
                    <Button size="sm" onClick={() => openEdit(item)} variant="outline" className="flex-1 border-gray-700 text-gray-400 hover:text-white hover:border-red-500 text-xs h-8"><Edit2 className="w-3 h-3 mr-1" />Edit</Button>
                    <Button size="sm" onClick={() => remove(item.id, item.name)} variant="outline" className="border-gray-700 text-red-600 hover:text-red-400 text-xs h-8 px-2"><Trash2 className="w-3 h-3" /></Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Stats CRUD ───────────────────────────────────────────────────────────────
function StatsSection({ onToast }: { onToast: (m: string, t: 'ok' | 'err') => void }) {
  const [row, setRow]         = useState<HomepageStat | null>(null);
  const [form, setForm]       = useState({ projects_completed: '20+', happy_clients: '10+', years_experience: '3+', client_satisfaction: '100%' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await statsDB.get();
      if (data) { setRow(data); setForm({ projects_completed: data.projects_completed, happy_clients: data.happy_clients, years_experience: data.years_experience, client_satisfaction: data.client_satisfaction }); }
    } catch (e: any) { onToast(e.message, 'err'); }
    setLoading(false);
  }, [onToast]);

  useEffect(() => { load(); }, [load]);

  async function save() {
    setSaving(true);
    try { await statsDB.upsert(form); onToast('Statistics saved!', 'ok'); await load(); }
    catch (e: any) { onToast(e.message, 'err'); }
    setSaving(false);
  }

  const fields = [
    { key: 'projects_completed',  label: 'Projects Completed',  icon: '🚀', hint: 'e.g. 20+' },
    { key: 'happy_clients',       label: 'Happy Clients',        icon: '👥', hint: 'e.g. 10+' },
    { key: 'years_experience',    label: 'Years Experience',     icon: '⭐', hint: 'e.g. 3+'  },
    { key: 'client_satisfaction', label: 'Client Satisfaction',  icon: '😊', hint: 'e.g. 100%' },
  ] as const;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-white">Homepage Statistics</h2>
          <p className="text-gray-500 text-sm mt-0.5">Displayed in the hero section and portfolio page.</p>
        </div>
        <Button size="sm" variant="outline" onClick={load} className="border-gray-700 text-gray-400 hover:text-white h-9"><RefreshCw className="w-3.5 h-3.5" /></Button>
      </div>

      {loading ? <div className="flex justify-center py-16"><Spinner /></div> : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {fields.map(f => (
              <Card key={f.key} className="bg-gray-900/40 border-gray-800 hover:border-gray-700 transition-colors">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-3xl">{f.icon}</span>
                    <div>
                      <p className="text-white font-semibold text-sm">{f.label}</p>
                      <p className="text-gray-600 text-xs">{f.hint}</p>
                    </div>
                  </div>
                  <Input
                    value={form[f.key]}
                    onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                    className={inp('text-3xl font-black h-14 text-red-400')}
                  />
                </CardContent>
              </Card>
            ))}
          </div>

          {row?.updated_at && (
            <p className="text-gray-600 text-xs">Last updated: {new Date(row.updated_at).toLocaleString()}</p>
          )}

          <Button onClick={save} disabled={saving} className="bg-gradient-to-r from-red-700 to-red-500 text-white px-8 py-3 font-bold">
            {saving ? <div className="flex items-center gap-2"><Spinner sm /><span>Saving…</span></div> : <><Save className="w-4 h-4 mr-2" />Save Statistics</>}
          </Button>
        </>
      )}
    </div>
  );
}

// ─── Contact Messages ─────────────────────────────────────────────────────────
function ContactsSection({ onToast }: { onToast: (m: string, t: 'ok' | 'err') => void }) {
  const [items, setItems]     = useState<ContactSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter]   = useState<'all' | 'new' | 'replied' | 'closed'>('all');
  const [expanded, setExpanded] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try { setItems(await contactDB.list()); } catch (e: any) { onToast(e.message, 'err'); }
    setLoading(false);
  }, [onToast]);

  useEffect(() => { load(); }, [load]);

  async function setStatus(id: string, status: ContactSubmission['status']) {
    try { await contactDB.updateStatus(id, status); await load(); onToast(`Marked as ${status}.`, 'ok'); }
    catch (e: any) { onToast(e.message, 'err'); }
  }

  async function remove(id: string) {
    if (!confirm('Delete this message permanently?')) return;
    try { await contactDB.delete(id); onToast('Message deleted.', 'ok'); await load(); }
    catch (e: any) { onToast(e.message, 'err'); }
  }

  const counts = {
    all:     items.length,
    new:     items.filter(i => i.status === 'new').length,
    replied: items.filter(i => i.status === 'replied').length,
    closed:  items.filter(i => i.status === 'closed').length,
  };

  const filtered = filter === 'all' ? items : items.filter(i => i.status === filter);

  const statusStyle: Record<string, string> = {
    new:     'bg-blue-500/20 text-blue-300 border-blue-500/30',
    replied: 'bg-green-500/20 text-green-300 border-green-500/30',
    closed:  'bg-gray-700/50 text-gray-400 border-gray-600/30',
  };

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-black text-white">Contact Messages</h2>
          <p className="text-gray-500 text-sm mt-0.5">{counts.new} new · {counts.replied} replied · {counts.closed} closed</p>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={load} className="border-gray-700 text-gray-400 hover:text-white h-9"><RefreshCw className="w-3.5 h-3.5" /></Button>
          <div className="flex gap-1 bg-gray-900/50 border border-gray-800 p-1 rounded-lg">
            {(['all','new','replied','closed'] as const).map(f => (
              <button key={f} onClick={() => setFilter(f)}
                className={`px-3 py-1 rounded text-xs font-semibold capitalize transition-all ${filter === f ? 'bg-red-500 text-white' : 'text-gray-500 hover:text-white'}`}>
                {f}{f !== 'all' && counts[f] > 0 ? ` (${counts[f]})` : ''}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading ? <div className="flex justify-center py-16"><Spinner /></div>
       : filtered.length === 0 ? (
          <div className="text-center py-16 text-gray-600"><MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-20" /><p>{filter === 'all' ? 'No messages yet.' : `No ${filter} messages.`}</p></div>
       ) : (
          <div className="space-y-2">
            {filtered.map(item => (
              <motion.div key={item.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <Card className={`border transition-colors ${item.status === 'new' ? 'border-blue-500/25 bg-blue-950/10' : 'border-gray-800 bg-gray-900/30'}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-4 cursor-pointer" onClick={() => setExpanded(expanded === item.id ? null : item.id)}>
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className="w-9 h-9 bg-gray-800 rounded-full flex items-center justify-center flex-shrink-0 border border-gray-700">
                          <span className="text-sm font-bold text-gray-300">{item.name?.[0]?.toUpperCase()}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-white font-semibold text-sm">{item.name}</span>
                            <Badge className={`text-xs border ${statusStyle[item.status]}`}>{item.status}</Badge>
                            {item.status === 'new' && <span className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />}
                          </div>
                          <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                            <p className="text-gray-500 text-xs">{item.email}</p>
                            {item.service && <span className="text-red-400/70 text-xs hidden sm:inline">• {item.service}</span>}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className="text-gray-600 text-xs hidden sm:block">{new Date(item.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                        {expanded === item.id ? <ChevronUp className="w-4 h-4 text-gray-600" /> : <ChevronDown className="w-4 h-4 text-gray-600" />}
                      </div>
                    </div>

                    <AnimatePresence>
                      {expanded === item.id && (
                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                          <div className="pt-4 mt-4 border-t border-gray-800 space-y-4">
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                              <div><p className="text-gray-600 text-xs uppercase tracking-wide mb-1">Email</p><a href={`mailto:${item.email}`} className="text-blue-400 hover:underline text-sm break-all">{item.email}</a></div>
                              {item.phone && <div><p className="text-gray-600 text-xs uppercase tracking-wide mb-1">Phone</p><p className="text-gray-300 text-sm">{item.dial_code} {item.phone}</p></div>}
                              {item.service && <div><p className="text-gray-600 text-xs uppercase tracking-wide mb-1">Service</p><p className="text-gray-300 text-sm">{item.service}</p></div>}
                              <div><p className="text-gray-600 text-xs uppercase tracking-wide mb-1">Received</p><p className="text-gray-300 text-sm">{new Date(item.created_at).toLocaleString()}</p></div>
                            </div>

                            <div>
                              <p className="text-gray-600 text-xs uppercase tracking-wide mb-2">Message</p>
                              <div className="bg-black/40 rounded-lg p-3 text-gray-300 text-sm leading-relaxed border border-gray-800 whitespace-pre-wrap">{item.message}</div>
                            </div>

                            <div className="flex flex-wrap gap-2 items-center">
                              <span className="text-gray-600 text-xs uppercase tracking-wide">Mark:</span>
                              {(['new','replied','closed'] as const).map(s => (
                                <button key={s} onClick={() => setStatus(item.id, s)} disabled={item.status === s}
                                  className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition-all disabled:opacity-40 disabled:cursor-not-allowed
                                    ${s === 'new' ? 'bg-blue-600 hover:bg-blue-500 text-white' : s === 'replied' ? 'bg-green-600 hover:bg-green-500 text-white' : 'bg-gray-700 hover:bg-gray-600 text-white'}`}>
                                  {s}
                                </button>
                              ))}
                              <div className="flex gap-1.5 ml-auto">
                                <Button size="sm" onClick={() => window.open(`mailto:${item.email}`, '_blank')} className="bg-red-600 hover:bg-red-500 text-white text-xs h-7 px-3"><Mail className="w-3 h-3 mr-1" />Reply</Button>
                                <Button size="sm" onClick={() => remove(item.id)} variant="outline" className="border-gray-700 text-red-600 hover:border-red-700 text-xs h-7 px-2"><Trash2 className="w-3 h-3" /></Button>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
       )
      }
    </div>
  );
}

// ─── Team CRUD ────────────────────────────────────────────────────────────────
function TeamSection({ onToast }: { onToast: (m: string, t: 'ok' | 'err') => void }) {
  const [items, setItems]     = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm]       = useState<Partial<TeamMember>>({});
  const [editing, setEditing] = useState<string | null>(null);
  const [open, setOpen]       = useState(false);
  const [saving, setSaving]   = useState(false);
  const [search, setSearch]   = useState('');
  const [dragId, setDragId]   = useState<string | null>(null);
  const [overId, setOverId]   = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try { setItems(await teamDB.list()); } catch (e: any) { onToast(e.message, 'err'); }
    setLoading(false);
  }, [onToast]);

  useEffect(() => { load(); }, [load]);

  function openCreate() {
    setEditing(null);
    setForm({ is_active: true, display_order: (items.length + 1) });
    setOpen(true);
  }

  function openEdit(item: TeamMember) {
    setEditing(item.id);
    setForm({ ...item });
    setOpen(true);
  }

  function close() { setOpen(false); setEditing(null); setForm({}); }

  async function save() {
    if (!form.full_name?.trim() || !form.job_title?.trim()) {
      onToast('Full name and job title are required.', 'err');
      return;
    }
    setSaving(true);
    const payload = {
      full_name:     form.full_name!,
      job_title:     form.job_title!,
      profile_photo: form.profile_photo ?? null,
      short_bio:     form.short_bio     ?? null,
      email:         form.email         ?? null,
      phone:         form.phone         ?? null,
      linkedin_url:  form.linkedin_url  ?? null,
      facebook_url:  form.facebook_url  ?? null,
      instagram_url: form.instagram_url ?? null,
      display_order: Number(form.display_order) || 99,
      is_active:     !!form.is_active,
    };
    try {
      if (editing) { await teamDB.update(editing, payload); onToast('Member updated!', 'ok'); }
      else         { await teamDB.create(payload as any);   onToast('Member added!',   'ok'); }
      await load(); close();
    } catch (e: any) { onToast(e.message, 'err'); }
    setSaving(false);
  }

  async function remove(id: string, name: string) {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
    const member = items.find(i => i.id === id);
    try {
      await teamDB.delete(id);
      if (member?.profile_photo) deleteImage(member.profile_photo).catch(() => {});
      onToast('Member deleted.', 'ok'); await load();
    }
    catch (e: any) { onToast(e.message, 'err'); }
  }

  async function toggleActive(item: TeamMember) {
    try {
      await teamDB.update(item.id, { is_active: !item.is_active });
      onToast(item.is_active ? 'Member deactivated.' : 'Member activated.', 'ok');
      await load();
    } catch (e: any) { onToast(e.message, 'err'); }
  }

  // ── Drag and drop reorder ──────────────────────────────────
  function onDragStart(e: React.DragEvent, id: string) {
    setDragId(id);
    e.dataTransfer.effectAllowed = 'move';
  }

  function onDragOver(e: React.DragEvent, id: string) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (id !== dragId) setOverId(id);
  }

  function onDrop(e: React.DragEvent, targetId: string) {
    e.preventDefault();
    if (!dragId || dragId === targetId) { resetDrag(); return; }

    const from = items.findIndex(i => i.id === dragId);
    const to   = items.findIndex(i => i.id === targetId);
    const next = [...items];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);

    const updated = next.map((item, idx) => ({ ...item, display_order: idx + 1 }));
    setItems(updated);
    resetDrag();

    teamDB.reorder(updated.map(({ id, display_order }) => ({ id, display_order })))
      .then(() => onToast('Order saved!', 'ok'))
      .catch((e: any) => onToast(e.message, 'err'));
  }

  function resetDrag() { setDragId(null); setOverId(null); }

  const filtered = search.trim()
    ? items.filter(m => m.full_name.toLowerCase().includes(search.toLowerCase()))
    : items;

  const avatar = (m: Partial<TeamMember>) =>
    m.profile_photo ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(m.full_name || 'A')}&background=dc2626&color=fff&size=80`;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-black text-white">Team Members</h2>
          <p className="text-gray-500 text-sm mt-0.5">
            {items.filter(i => i.is_active).length} active · {items.filter(i => !i.is_active).length} inactive
          </p>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={load} className="border-gray-700 text-gray-400 hover:text-white h-9"><RefreshCw className="w-3.5 h-3.5" /></Button>
          <Button size="sm" onClick={openCreate} className="bg-gradient-to-r from-red-700 to-red-500 text-white h-9"><Plus className="w-4 h-4 mr-1.5" />Add Member</Button>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search by name…"
          className="w-full bg-gray-950 border border-gray-700 text-white placeholder:text-gray-600 rounded-lg pl-9 pr-4 py-2 text-sm focus:border-red-500 focus:outline-none"
        />
        {search && (
          <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 hover:text-white">
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Add / Edit panel */}
      <AnimatePresence>
        {open && (
          <Panel title={editing ? 'Edit Team Member' : 'Add Team Member'} onClose={close}>
            <div className="space-y-5">
              {/* Photo */}
              <Field label="Profile Photo">
                <div className="flex items-start gap-5">
                  <SingleImageUploader
                    value={form.profile_photo ?? null}
                    onChange={url => setForm(p => ({ ...p, profile_photo: url ?? undefined }))}
                    folder="team"
                    circle
                  />
                  {!form.profile_photo && (
                    <div className="flex-1 pt-1">
                      <p className="text-gray-600 text-xs leading-relaxed">
                        Upload a headshot or professional photo.<br />
                        A red avatar will be used as fallback.
                      </p>
                      <img
                        src={avatar(form)}
                        alt=""
                        className="w-10 h-10 rounded-full border border-gray-700 mt-2"
                      />
                    </div>
                  )}
                </div>
              </Field>

              {/* Name + Title */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="Full Name" required>
                  <Input
                    value={form.full_name ?? ''}
                    onChange={e => setForm(p => ({ ...p, full_name: e.target.value }))}
                    placeholder="e.g. Alex Knight"
                    className={inp()}
                  />
                </Field>
                <Field label="Job Title" required>
                  <Input
                    value={form.job_title ?? ''}
                    onChange={e => setForm(p => ({ ...p, job_title: e.target.value }))}
                    placeholder="e.g. Creative Director"
                    className={inp()}
                  />
                </Field>
              </div>

              {/* Bio */}
              <Field label="Short Bio (optional)">
                <Textarea
                  value={form.short_bio ?? ''}
                  onChange={e => setForm(p => ({ ...p, short_bio: e.target.value }))}
                  placeholder="Brief background, expertise, or fun fact…"
                  rows={3}
                  className={inp('resize-none')}
                />
              </Field>

              {/* Contact */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="Email (optional)">
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
                    <Input
                      value={form.email ?? ''}
                      onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                      placeholder="email@domain.com"
                      className={inp('pl-9')}
                    />
                  </div>
                </Field>
                <Field label="Phone (optional)">
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
                    <Input
                      value={form.phone ?? ''}
                      onChange={e => setForm(p => ({ ...p, phone: e.target.value }))}
                      placeholder="+1 555 000 0000"
                      className={inp('pl-9')}
                    />
                  </div>
                </Field>
              </div>

              {/* Social links */}
              <div className="space-y-3">
                <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider">Social Links (optional)</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {[
                    { key: 'linkedin_url',  label: 'LinkedIn URL' },
                    { key: 'facebook_url',  label: 'Facebook URL' },
                    { key: 'instagram_url', label: 'Instagram URL' },
                  ].map(({ key, label }) => (
                    <div key={key} className="relative">
                      <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
                      <Input
                        value={(form as any)[key] ?? ''}
                        onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
                        placeholder={label}
                        className={inp('pl-9 text-xs')}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Order + Active */}
              <div className="flex items-center gap-6">
                <div className="w-36">
                  <Field label="Display Order">
                    <Input
                      type="number"
                      value={form.display_order ?? 99}
                      onChange={e => setForm(p => ({ ...p, display_order: +e.target.value }))}
                      className={inp()}
                      min={1}
                    />
                  </Field>
                </div>
                {toggle(!!form.is_active, () => setForm(p => ({ ...p, is_active: !p.is_active })), 'Active on website')}
              </div>

              <div className="flex gap-3 pt-3 border-t border-gray-800">
                <Button onClick={save} disabled={saving} className="bg-gradient-to-r from-red-700 to-red-500 text-white font-semibold">
                  {saving
                    ? <div className="flex items-center gap-2"><Spinner sm /><span>Saving…</span></div>
                    : <><Save className="w-4 h-4 mr-1.5" />{editing ? 'Update' : 'Add Member'}</>
                  }
                </Button>
                <Button onClick={close} variant="outline" className="border-gray-700 text-gray-400 hover:text-white">
                  <X className="w-4 h-4 mr-1" />Cancel
                </Button>
              </div>
            </div>
          </Panel>
        )}
      </AnimatePresence>

      {/* List */}
      {loading ? (
        <div className="flex justify-center py-16"><Spinner /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-600">
          <UserCircle className="w-12 h-12 mx-auto mb-3 opacity-20" />
          <p>{search ? 'No members match your search.' : 'No team members yet.'}</p>
        </div>
      ) : (
        <>
          {!search && (
            <p className="text-gray-600 text-xs flex items-center gap-1.5">
              <GripVertical className="w-3.5 h-3.5" /> Drag rows to reorder — saved instantly
            </p>
          )}
          <div className="space-y-2" onDragLeave={() => setOverId(null)}>
            {filtered.map(member => {
              const isDragging = dragId === member.id;
              const isOver     = overId  === member.id;
              return (
                <motion.div
                  key={member.id}
                  layout
                  draggable={!search}
                  onDragStart={e => onDragStart(e, member.id)}
                  onDragOver={e => onDragOver(e, member.id)}
                  onDrop={e => onDrop(e, member.id)}
                  onDragEnd={resetDrag}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: isDragging ? 0.4 : 1, y: 0 }}
                  className={`flex items-center gap-3 p-3 rounded-xl border transition-all cursor-default select-none
                    ${isOver     ? 'border-red-500 bg-red-500/10 scale-[1.01]' : ''}
                    ${isDragging ? 'border-gray-600 bg-gray-900/20' : ''}
                    ${!isOver && !isDragging ? 'border-gray-800 bg-gray-900/40 hover:border-gray-700' : ''}
                    ${editing === member.id ? 'border-red-500/50' : ''}
                  `}
                >
                  {/* Drag handle */}
                  {!search && (
                    <div className="text-gray-700 hover:text-gray-500 cursor-grab active:cursor-grabbing flex-shrink-0">
                      <GripVertical className="w-4 h-4" />
                    </div>
                  )}

                  {/* Photo */}
                  <img
                    src={avatar(member)}
                    alt={member.full_name}
                    className="w-10 h-10 rounded-full object-cover border border-gray-700 flex-shrink-0"
                    onError={e => {
                      (e.target as HTMLImageElement).src =
                        `https://ui-avatars.com/api/?name=${encodeURIComponent(member.full_name)}&background=dc2626&color=fff&size=80`;
                    }}
                  />

                  {/* Name + title */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-white font-semibold text-sm truncate">{member.full_name}</span>
                      <Badge className={`text-xs flex-shrink-0 ${member.is_active
                        ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                        : 'bg-gray-800 text-gray-600 border border-gray-700'}`}>
                        {member.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                    <p className="text-red-400 text-xs font-medium">{member.job_title}</p>
                    {member.short_bio && (
                      <p className="text-gray-600 text-xs truncate mt-0.5">{member.short_bio}</p>
                    )}
                  </div>

                  {/* Order badge */}
                  {!search && (
                    <div className="text-gray-700 text-xs font-mono flex-shrink-0 hidden sm:block">
                      #{member.display_order}
                    </div>
                  )}

                  {/* Social indicators */}
                  <div className="flex gap-1 flex-shrink-0">
                    {member.linkedin_url  && <Globe className="w-3 h-3 text-blue-500/60" />}
                    {member.facebook_url  && <Globe className="w-3 h-3 text-blue-400/60" />}
                    {member.instagram_url && <Globe className="w-3 h-3 text-pink-500/60" />}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-1 flex-shrink-0">
                    <Button
                      size="sm"
                      onClick={() => openEdit(member)}
                      variant="outline"
                      className="border-gray-700 text-gray-400 hover:text-white hover:border-red-500 text-xs h-7 px-2"
                    >
                      <Edit2 className="w-3 h-3" />
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => toggleActive(member)}
                      variant="outline"
                      title={member.is_active ? 'Deactivate' : 'Activate'}
                      className={`border-gray-700 text-xs h-7 px-2 ${member.is_active ? 'text-yellow-500 hover:text-yellow-400' : 'text-green-500 hover:text-green-400'}`}
                    >
                      {member.is_active ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => remove(member.id, member.full_name)}
                      variant="outline"
                      className="border-gray-700 text-red-600 hover:text-red-400 hover:border-red-700 text-xs h-7 px-2"
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

// ─── About Us ─────────────────────────────────────────────────────────────────
function AboutUsSection({ onToast }: { onToast: (m: string, t: 'ok' | 'err') => void }) {
  type MediaType = 'image' | 'video' | 'youtube';

  type AboutForm = {
    badge_text: string;
    title: string;
    highlight_word: string;
    short_description: string;
    paragraph_one: string;
    paragraph_two: string;
    paragraph_three: string;
    button_text: string;
    button_link: string;
    media_type: MediaType;
    image_url: string | null;
    video_url: string | null;
    youtube_url: string | null;
    media_position: 'left' | 'right';
    background_style: 'black' | 'gradient';
    is_visible: boolean;
    
  };

  const blank: AboutForm = {
    badge_text: '', title: '', highlight_word: '', short_description: '',
    paragraph_one: '', paragraph_two: '', paragraph_three: '',
    button_text: '', button_link: '',
    media_type: 'image', image_url: null, video_url: null, youtube_url: null,
    media_position: 'right', background_style: 'black', is_visible: true,
  };

  const [form, setForm]       = useState<AboutForm>(blank);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);

  function set<K extends keyof AboutForm>(k: K, v: AboutForm[K]) {
    setForm(f => ({ ...f, [k]: v }));
  }

  function setMediaType(t: MediaType) {
    setForm(f => ({ ...f, media_type: t }));
  }

  async function load() {
    setLoading(true);
    try {
      const data = await aboutUsDB.get();
      if (data) {
        setForm({
          badge_text:        data.badge_text        ?? '',
          title:             data.title,
          highlight_word:    data.highlight_word    ?? '',
          short_description: data.short_description ?? '',
          paragraph_one:     data.paragraph_one     ?? '',
          paragraph_two:     data.paragraph_two     ?? '',
          paragraph_three:   data.paragraph_three   ?? '',
          button_text:       data.button_text        ?? '',
          button_link:       data.button_link        ?? '',
          media_type:        data.media_type,
          image_url:         data.image_url,
          video_url:         data.video_url,
          youtube_url:       data.youtube_url,
          media_position:    data.media_position,
          background_style:  data.background_style,
          is_visible:        data.is_visible,
        });
      }
    } catch (e: any) { onToast(e.message, 'err'); }
    finally { setLoading(false); }
  }

  useEffect(() => { load(); }, []);

  async function save() {
    if (!form.title.trim()) { onToast('Title is required', 'err'); return; }
    setSaving(true);
    try {
      await aboutUsDB.upsert({
        badge_text:        form.badge_text        || null,
        title:             form.title,
        highlight_word:    form.highlight_word    || null,
        short_description: form.short_description || null,
        paragraph_one:     form.paragraph_one     || null,
        paragraph_two:     form.paragraph_two     || null,
        paragraph_three:   form.paragraph_three   || null,
        button_text:       form.button_text        || null,
        button_link:       form.button_link        || null,
        media_type:        form.media_type,
        image_url:         form.image_url,
        video_url:         form.video_url,
        youtube_url:       form.youtube_url,
        media_position:    form.media_position,
        background_style:  form.background_style,
        is_visible:        form.is_visible,
      });
      onToast('About Us saved', 'ok');
      await load();
    } catch (e: any) { onToast(e.message, 'err'); }
    finally { setSaving(false); }
  }

  // Helper: YouTube thumbnail
  function ytThumb(url: string) {
    const m = url.match(/(?:v=|youtu\.be\/|embed\/)([^&?/\n]+)/);
    return `https://img.youtube.com/vi/${m?.[1] ?? url}/hqdefault.jpg`;
  }

  // Active media URL for preview
  function activeMediaUrl() {
    if (form.media_type === 'image')   return form.image_url;
    if (form.media_type === 'video')   return form.video_url;
    if (form.media_type === 'youtube') return form.youtube_url;
    return null;
  }

  const MEDIA_TABS: { value: MediaType; label: string; icon: React.ReactNode }[] = [
    { value: 'image',   label: 'Image',     icon: <ImageIcon className="w-3.5 h-3.5" /> },
    { value: 'video',   label: 'MP4 Video', icon: <Film      className="w-3.5 h-3.5" /> },
    { value: 'youtube', label: 'YouTube',   icon: <Globe     className="w-3.5 h-3.5" /> },
  ];

  // Live preview of about section
  function LivePreview() {
    const mediaUrl = activeMediaUrl();
    const heading  = form.title || 'Our Story';
    const highlight = form.highlight_word;
    const headingParts = highlight && heading.includes(highlight)
      ? heading.split(highlight)
      : null;

    function renderPreviewMedia() {
      if (!mediaUrl) return (
        <div className="w-full h-full min-h-[180px] bg-gray-800 rounded-xl flex items-center justify-center">
          <ImageIcon className="w-8 h-8 text-gray-600" />
        </div>
      );
      if (form.media_type === 'youtube') return (
        <img src={ytThumb(mediaUrl)} alt="" className="w-full h-auto rounded-xl object-contain" />
      );
      if (form.media_type === 'video') return (
        <video src={mediaUrl} className="w-full h-auto rounded-xl" muted playsInline style={{ objectFit: 'contain' }} />
      );
      return (
        <img src={mediaUrl} alt="" className="w-full h-auto rounded-xl" style={{ objectFit: 'contain' }} />
      );
    }

    const textCol = (
      <div className="flex flex-col gap-3">
        {form.badge_text && (
          <span className="inline-flex self-start text-[10px] font-bold uppercase tracking-widest text-red-400 border border-red-500/30 bg-red-500/10 rounded-full px-3 py-1">
            {form.badge_text}
          </span>
        )}
        <h3 className="text-white font-black text-xl leading-tight">
          {headingParts ? (
            <>{headingParts[0]}<span className="text-red-500">{highlight}</span>{headingParts[1]}</>
          ) : heading}
        </h3>
        {form.short_description && (
          <p className="text-gray-400 text-xs leading-relaxed">{form.short_description}</p>
        )}
        {form.paragraph_one && (
          <p className="text-gray-500 text-xs leading-relaxed">{form.paragraph_one}</p>
        )}
        {form.button_text && (
          <div className="mt-1">
            <span className="inline-flex items-center gap-1.5 bg-red-600 text-white text-xs font-bold px-4 py-2 rounded-lg">
              {form.button_text}
            </span>
          </div>
        )}
      </div>
    );

    const mediaCol = (
      <div className="flex-shrink-0 w-full">
        {renderPreviewMedia()}
      </div>
    );

    return (
      <div className={`rounded-xl p-5 ${form.background_style === 'gradient' ? 'bg-gradient-to-br from-[#0f0101] via-red-950/20 to-[#080808]' : 'bg-[#0a0a0a]'} border border-white/[0.05]`}>
        <div className="text-[9px] uppercase tracking-widest text-gray-600 mb-3 font-semibold">Live Preview</div>
        <div className={`flex ${form.media_position === 'left' ? 'flex-row-reverse' : 'flex-row'} gap-4 items-start`}>
          <div className="flex-1 min-w-0">{textCol}</div>
          <div className="w-[45%] flex-shrink-0">{mediaCol}</div>
        </div>
      </div>
    );
  }

  if (loading) return <div className="flex justify-center py-20"><Spinner /></div>;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-black text-white">About Us</h2>
          <p className="text-gray-500 text-sm mt-0.5">Edit the About Us section content — changes are saved to Supabase</p>
        </div>
        <div className="flex items-center gap-3">
          {toggle(form.is_visible, () => set('is_visible', !form.is_visible), form.is_visible ? 'Visible' : 'Hidden')}
          <Button size="sm" variant="outline" onClick={load} className="border-gray-700 text-gray-400 hover:text-white h-9">
            <RefreshCw className="w-3.5 h-3.5" />
          </Button>
          <Button size="sm" onClick={save} disabled={saving} className="bg-gradient-to-r from-red-700 to-red-500 text-white h-9 min-w-[90px]">
            {saving ? <Spinner sm /> : <><Save className="w-3.5 h-3.5 mr-1.5" />Save</>}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-8">

        {/* ── Left: form fields ── */}
        <div className="space-y-6">

          {/* Text content */}
          <Card className="bg-gray-900/50 border-gray-800">
            <CardHeader className="pb-2 border-b border-gray-800">
              <CardTitle className="text-white text-sm font-semibold">Text Content</CardTitle>
            </CardHeader>
            <CardContent className="p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Badge Text">
                  <Input className={inp()} placeholder="Our Story" value={form.badge_text}
                    onChange={e => set('badge_text', e.target.value)} />
                </Field>
                <Field label="Highlight Word">
                  <Input className={inp()} placeholder="Story" value={form.highlight_word}
                    onChange={e => set('highlight_word', e.target.value)} />
                  <p className="text-gray-600 text-[10px] mt-1">Word inside heading to render in red</p>
                </Field>
              </div>
              <Field label="Main Heading" required>
                <Input className={inp()} placeholder="Our Story" value={form.title}
                  onChange={e => set('title', e.target.value)} />
              </Field>
              <Field label="Short Description">
                <Textarea className={inp('min-h-[70px]')} placeholder="Brief intro shown near the heading…"
                  value={form.short_description} onChange={e => set('short_description', e.target.value)} />
              </Field>
              <Field label="First Paragraph">
                <Textarea className={inp('min-h-[80px]')} placeholder="Main body content…"
                  value={form.paragraph_one} onChange={e => set('paragraph_one', e.target.value)} />
              </Field>
              <Field label="Second Paragraph">
                <Textarea className={inp('min-h-[80px]')} placeholder="Additional content…"
                  value={form.paragraph_two} onChange={e => set('paragraph_two', e.target.value)} />
              </Field>
              <Field label="Third Paragraph">
                <Textarea className={inp('min-h-[80px]')} placeholder="Closing content…"
                  value={form.paragraph_three} onChange={e => set('paragraph_three', e.target.value)} />
              </Field>
            </CardContent>
          </Card>

          {/* Button */}
          <Card className="bg-gray-900/50 border-gray-800">
            <CardHeader className="pb-2 border-b border-gray-800">
              <CardTitle className="text-white text-sm font-semibold">Call to Action Button</CardTitle>
            </CardHeader>
            <CardContent className="p-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Button Text">
                  <Input className={inp()} placeholder="Learn More" value={form.button_text}
                    onChange={e => set('button_text', e.target.value)} />
                </Field>
                <Field label="Button Link">
                  <Input className={inp()} placeholder="/contact or https://…" value={form.button_link}
                    onChange={e => set('button_link', e.target.value)} />
                </Field>
              </div>
            </CardContent>
          </Card>

          {/* Media */}
          <Card className="bg-gray-900/50 border-gray-800">
            <CardHeader className="pb-2 border-b border-gray-800">
              <CardTitle className="text-white text-sm font-semibold">Media</CardTitle>
            </CardHeader>
            <CardContent className="p-5 space-y-5">

              {/* Media type tabs */}
              <Field label="Media Type">
                <div className="flex gap-1 bg-gray-900 border border-gray-800 rounded-lg p-1">
                  {MEDIA_TABS.map(mt => (
                    <button
                      key={mt.value}
                      type="button"
                      onClick={() => setMediaType(mt.value)}
                      className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-md text-xs font-semibold transition-all duration-150
                        ${form.media_type === mt.value
                          ? 'bg-red-600 text-white shadow'
                          : 'text-gray-500 hover:text-gray-300'}`}
                    >
                      {mt.icon}{mt.label}
                    </button>
                  ))}
                </div>
              </Field>

              {/* Image upload */}
              {form.media_type === 'image' && (
                <Field label="Image" required>
                  <SingleImageUploader
                    value={form.image_url}
                    onChange={url => {
                      if (!url && form.image_url) deleteImage(form.image_url).catch(() => {});
                      set('image_url', url);
                    }}
                    folder="website/about"
                  />
                </Field>
              )}

              {/* Video upload */}
              {form.media_type === 'video' && (
                <Field label="MP4 / WebM Video">
                  <VideoUploader
                    value={form.video_url}
                    onChange={url => {
                      if (!url && form.video_url) deleteImage(form.video_url).catch(() => {});
                      set('video_url', url);
                    }}
                    folder="website/about"
                  />
                </Field>
              )}

              {/* YouTube URL */}
              {form.media_type === 'youtube' && (
                <Field label="YouTube URL">
                  <Input
                    className={inp()}
                    placeholder="https://youtu.be/... or https://www.youtube.com/watch?v=..."
                    value={form.youtube_url ?? ''}
                    onChange={e => set('youtube_url', e.target.value || null)}
                  />
                  {form.youtube_url && (
                    <img
                      src={ytThumb(form.youtube_url)}
                      alt="Thumbnail"
                      className="mt-2 w-full h-auto rounded-lg border border-gray-700"
                      onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
                    />
                  )}
                </Field>
              )}

              {/* Media position */}
              <Field label="Media Position">
                <div className="flex gap-3">
                  {(['left', 'right'] as const).map(pos => (
                    <label key={pos} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="media_position"
                        value={pos}
                        checked={form.media_position === pos}
                        onChange={() => set('media_position', pos)}
                        className="accent-red-500"
                      />
                      <span className="text-gray-300 text-sm capitalize">{pos}</span>
                    </label>
                  ))}
                </div>
              </Field>
            </CardContent>
          </Card>

          {/* Layout settings */}
          <Card className="bg-gray-900/50 border-gray-800">
            <CardHeader className="pb-2 border-b border-gray-800">
              <CardTitle className="text-white text-sm font-semibold">Layout & Style</CardTitle>
            </CardHeader>
            <CardContent className="p-5 space-y-4">
              <Field label="Background Style">
                <div className="flex gap-3">
                  {([
                    { value: 'black',    label: 'Pure Black' },
                    { value: 'gradient', label: 'Black + Red Gradient' },
                  ] as const).map(opt => (
                    <label key={opt.value} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="background_style"
                        value={opt.value}
                        checked={form.background_style === opt.value}
                        onChange={() => set('background_style', opt.value)}
                        className="accent-red-500"
                      />
                      <span className="text-gray-300 text-sm">{opt.label}</span>
                    </label>
                  ))}
                </div>
              </Field>
              <div>{toggle(form.is_visible, () => set('is_visible', !form.is_visible), 'Show About Us section on website')}</div>
            </CardContent>
          </Card>

        </div>

        {/* ── Right: live preview ── */}
        <div className="space-y-4">
          <div className="sticky top-28">
            <LivePreview />
            <div className="mt-4">
              <Button onClick={save} disabled={saving} className="w-full bg-gradient-to-r from-red-700 to-red-500 text-white h-10">
                {saving ? <Spinner sm /> : <><Save className="w-4 h-4 mr-2" />Save Changes</>}
              </Button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

// ─── Hero Banners CRUD ────────────────────────────────────────────────────────
function HeroBannerSection({ onToast }: { onToast: (m: string, t: 'ok' | 'err') => void }) {
  type MediaType = 'image' | 'video' | 'youtube';
  type BannerForm = {
    image_url: string | null;  // stores media URL for all types
    media_type: MediaType;
    small_title: string;
    main_heading: string;
    description: string;
    primary_button_text: string;
    primary_button_link: string;
    secondary_button_text: string;
    secondary_button_link: string;
    display_order: number;
    is_active: boolean;
    start_date: string;
    end_date: string;
  };

  const blank: BannerForm = {
    image_url: null, media_type: 'image',
    small_title: '', main_heading: '', description: '',
    primary_button_text: '', primary_button_link: '',
    secondary_button_text: '', secondary_button_link: '',
    display_order: 1, is_active: true, start_date: '', end_date: '',
  };

  const [items, setItems]     = useState<HeroBanner[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm]       = useState<BannerForm>(blank);
  const [editing, setEditing] = useState<string | null>(null);
  const [open, setOpen]       = useState(false);
  const [saving, setSaving]   = useState(false);
  const [dragId, setDragId]   = useState<string | null>(null);
  const [overId, setOverId]   = useState<string | null>(null);

  function set<K extends keyof BannerForm>(k: K, v: BannerForm[K]) {
    setForm(f => ({ ...f, [k]: v }));
  }

  function setMediaType(t: MediaType) {
    setForm(f => ({ ...f, media_type: t, image_url: null }));
  }

  async function load() {
    setLoading(true);
    try { setItems(await heroBannersDB.list()); }
    catch (e: any) { onToast(e.message, 'err'); }
    finally { setLoading(false); }
  }

  useEffect(() => { load(); }, []);

  function openCreate() {
    setEditing(null);
    setForm({ ...blank, display_order: items.length + 1 });
    setOpen(true);
  }

  function openEdit(item: HeroBanner) {
    setEditing(item.id);
    setForm({
      image_url: item.image_url,
      media_type: (item.media_type as MediaType | undefined) ?? 'image',
      small_title: item.small_title ?? '',
      main_heading: item.main_heading,
      description: item.description ?? '',
      primary_button_text: item.primary_button_text ?? '',
      primary_button_link: item.primary_button_link ?? '',
      secondary_button_text: item.secondary_button_text ?? '',
      secondary_button_link: item.secondary_button_link ?? '',
      display_order: item.display_order,
      is_active: item.is_active,
      start_date: item.start_date ?? '',
      end_date: item.end_date ?? '',
    });
    setOpen(true);
  }

  function close() { setOpen(false); setEditing(null); }

  function toPayload(f: BannerForm) {
    return {
      image_url: f.image_url,
      media_type: f.media_type,
      small_title: f.small_title || null,
      main_heading: f.main_heading,
      description: f.description || null,
      primary_button_text: f.primary_button_text || null,
      primary_button_link: f.primary_button_link || null,
      secondary_button_text: f.secondary_button_text || null,
      secondary_button_link: f.secondary_button_link || null,
      display_order: f.display_order,
      is_active: f.is_active,
      start_date: f.start_date || null,
      end_date: f.end_date || null,
    };
  }

  async function save() {
    if (!form.main_heading.trim()) { onToast('Main heading is required', 'err'); return; }
    setSaving(true);
    try {
      if (editing) {
        await heroBannersDB.update(editing, toPayload(form));
        onToast('Banner updated', 'ok');
      } else {
        await heroBannersDB.create(toPayload(form));
        onToast('Banner created', 'ok');
      }
      close();
      await load();
    } catch (e: any) {
      onToast(e.message, 'err');
    } finally {
      setSaving(false);
    }
  }

  async function remove(id: string) {
    if (!confirm('Delete this banner?')) return;
    const banner = items.find(i => i.id === id);
    try {
      await heroBannersDB.delete(id);
      // Only delete from Storage for uploaded files (not YouTube URLs)
      if (banner?.image_url && (banner.media_type as string) !== 'youtube') {
        deleteImage(banner.image_url).catch(() => {});
      }
      onToast('Banner deleted', 'ok');
      await load();
    } catch (e: any) { onToast(e.message, 'err'); }
  }

  async function toggleActive(item: HeroBanner) {
    try {
      await heroBannersDB.update(item.id, { is_active: !item.is_active });
      onToast(item.is_active ? 'Banner hidden' : 'Banner activated', 'ok');
      await load();
    } catch (e: any) { onToast(e.message, 'err'); }
  }

  function onDragStart(e: React.DragEvent, id: string) {
    setDragId(id); e.dataTransfer.effectAllowed = 'move';
  }
  function onDragOver(e: React.DragEvent, id: string) {
    e.preventDefault(); setOverId(id);
  }
  function onDrop(e: React.DragEvent, targetId: string) {
    e.preventDefault();
    if (!dragId || dragId === targetId) { setDragId(null); setOverId(null); return; }
    const from = items.findIndex(i => i.id === dragId);
    const to   = items.findIndex(i => i.id === targetId);
    const next = [...items];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    const updated = next.map((item, i) => ({ ...item, display_order: i + 1 }));
    setItems(updated);
    setDragId(null); setOverId(null);
    heroBannersDB.reorder(updated.map(({ id, display_order }) => ({ id, display_order })))
      .then(() => onToast('Order saved!', 'ok'));
  }

  // Helper: YouTube thumbnail
  function ytThumb(url: string) {
    const m = url.match(/(?:v=|youtu\.be\/|embed\/)([^&?/\n]+)/);
    const id = m?.[1] ?? url;
    return `https://img.youtube.com/vi/${id}/hqdefault.jpg`;
  }

  // Live preview media element
  function previewMedia() {
    if (!form.image_url) {
      return (
        <div className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center">
          <ImageIcon className="w-8 h-8 text-gray-600" />
        </div>
      );
    }
    if (form.media_type === 'youtube') {
      return <img src={ytThumb(form.image_url)} alt="" className="w-full h-full object-cover" onError={e => { (e.target as HTMLImageElement).style.opacity = '0.3'; }} />;
    }
    if (form.media_type === 'video') {
      return <video src={form.image_url} className="w-full h-full object-cover" muted playsInline />;
    }
    return <img src={form.image_url} alt="" className="w-full h-full object-cover" onError={e => { (e.target as HTMLImageElement).style.opacity = '0.3'; }} />;
  }

  const MEDIA_TABS: { value: MediaType; label: string; icon: React.ReactNode }[] = [
    { value: 'image',   label: 'Image',     icon: <ImageIcon className="w-3.5 h-3.5" /> },
    { value: 'video',   label: 'MP4 Video', icon: <Film      className="w-3.5 h-3.5" /> },
    { value: 'youtube', label: 'YouTube',   icon: <Globe     className="w-3.5 h-3.5" /> },
  ];

  function mediaTypeLabel(t: string) {
    return MEDIA_TABS.find(m => m.value === t)?.label ?? 'Image';
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-black text-white">Hero Banners</h2>
          <p className="text-gray-500 text-sm mt-0.5">
            {items.length} banner{items.length !== 1 ? 's' : ''} · drag to reorder · supports images, videos &amp; YouTube
          </p>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={load} className="border-gray-700 text-gray-400 hover:text-white h-9">
            <RefreshCw className="w-3.5 h-3.5" />
          </Button>
          <Button size="sm" onClick={openCreate} className="bg-gradient-to-r from-red-700 to-red-500 text-white h-9">
            <Plus className="w-4 h-4 mr-1.5" />Add Banner
          </Button>
        </div>
      </div>

      {/* Form Panel */}
      <AnimatePresence>
        {open && (
          <Panel title={editing ? 'Edit Banner' : 'New Banner'} onClose={close}>
            <div className="grid grid-cols-1 xl:grid-cols-[1fr_300px] gap-8">

              {/* ── Form fields ── */}
              <div className="space-y-5">

                {/* Media type tabs */}
                <Field label="Media Type" required>
                  <div className="flex gap-1 bg-gray-900 border border-gray-800 rounded-lg p-1">
                    {MEDIA_TABS.map(mt => (
                      <button
                        key={mt.value}
                        type="button"
                        onClick={() => setMediaType(mt.value)}
                        className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-md text-xs font-semibold transition-all duration-150 ${
                          form.media_type === mt.value
                            ? 'bg-red-600 text-white shadow-sm'
                            : 'text-gray-400 hover:text-gray-200'
                        }`}
                      >
                        {mt.icon}{mt.label}
                      </button>
                    ))}
                  </div>
                </Field>

                {/* Conditional media input */}
                {form.media_type === 'image' && (
                  <Field label="Banner Image">
                    <SingleImageUploader value={form.image_url} onChange={v => set('image_url', v)} folder="hero-banners" />
                  </Field>
                )}
                {form.media_type === 'video' && (
                  <Field label="MP4 / WebM Video">
                    <VideoUploader value={form.image_url} onChange={v => set('image_url', v)} folder="hero-banners" />
                  </Field>
                )}
                {form.media_type === 'youtube' && (
                  <Field label="YouTube URL">
                    <Input
                      className={inp()}
                      placeholder="https://www.youtube.com/watch?v=..."
                      value={form.image_url ?? ''}
                      onChange={e => set('image_url', e.target.value || null)}
                    />
                    <p className="text-gray-600 text-xs mt-1">Paste any YouTube link — watch, share, or embed URL.</p>
                  </Field>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field label="Badge Text">
                    <Input className={inp()} placeholder="e.g. New Collection" value={form.small_title} onChange={e => set('small_title', e.target.value)} />
                  </Field>
                  <Field label="Main Heading" required>
                    <Input className={inp()} placeholder="e.g. Build Your Brand Digitally" value={form.main_heading} onChange={e => set('main_heading', e.target.value)} />
                  </Field>
                </div>

                <Field label="Description">
                  <Textarea className={inp('min-h-[80px] resize-none')} placeholder="Short subtitle shown below the heading" value={form.description} onChange={e => set('description', e.target.value)} />
                </Field>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field label="Primary Button Text">
                    <Input className={inp()} placeholder="e.g. Get Started" value={form.primary_button_text} onChange={e => set('primary_button_text', e.target.value)} />
                  </Field>
                  <Field label="Primary Button Link">
                    <Input className={inp()} placeholder="e.g. contact  or  https://..." value={form.primary_button_link} onChange={e => set('primary_button_link', e.target.value)} />
                  </Field>
                  <Field label="Secondary Button Text">
                    <Input className={inp()} placeholder="Optional" value={form.secondary_button_text} onChange={e => set('secondary_button_text', e.target.value)} />
                  </Field>
                  <Field label="Secondary Button Link">
                    <Input className={inp()} placeholder="Optional" value={form.secondary_button_link} onChange={e => set('secondary_button_link', e.target.value)} />
                  </Field>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Field label="Display Order">
                    <Input type="number" className={inp()} value={form.display_order} onChange={e => set('display_order', Number(e.target.value))} />
                  </Field>
                  <Field label="Start Date (optional)">
                    <Input type="date" className={inp()} value={form.start_date} onChange={e => set('start_date', e.target.value)} />
                  </Field>
                  <Field label="End Date (optional)">
                    <Input type="date" className={inp()} value={form.end_date} onChange={e => set('end_date', e.target.value)} />
                  </Field>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-gray-800">
                  {toggle(form.is_active, () => set('is_active', !form.is_active), 'Active (visible on homepage)')}
                  <div className="flex gap-2">
                    <Button onClick={save} disabled={saving} className="bg-gradient-to-r from-red-700 to-red-500 text-white min-w-[100px]">
                      {saving ? <Spinner sm /> : <><Save className="w-4 h-4 mr-1" />{editing ? 'Update' : 'Create'}</>}
                    </Button>
                    <Button onClick={close} variant="outline" className="border-gray-700 text-gray-400 hover:text-white">
                      <X className="w-4 h-4 mr-1" />Cancel
                    </Button>
                  </div>
                </div>
              </div>

              {/* ── Live Preview ── */}
              <div className="space-y-3">
                <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider">Live Preview</p>
                <div className="rounded-xl border border-gray-800 bg-gray-950/80 overflow-hidden">
                  <div className="w-full aspect-video bg-gray-900">
                    {previewMedia()}
                  </div>
                  <div className="p-4 space-y-2.5">
                    {form.small_title && (
                      <div className="inline-flex items-center gap-1.5 bg-red-500/10 border border-red-500/20 rounded-full px-2.5 py-1">
                        <div className="w-1 h-1 bg-red-500 rounded-full" />
                        <span className="text-red-400 text-[9px] font-bold uppercase tracking-widest">{form.small_title}</span>
                      </div>
                    )}
                    <p className={`font-black text-sm leading-tight ${form.main_heading ? 'text-white' : 'text-gray-700'}`}>
                      {form.main_heading || 'Main heading will appear here'}
                    </p>
                    {form.description && (
                      <p className="text-gray-500 text-[11px] leading-relaxed line-clamp-2">{form.description}</p>
                    )}
                    {(form.primary_button_text || form.secondary_button_text) && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {form.primary_button_text && (
                          <span className="bg-red-600 text-white text-[9px] font-bold px-2.5 py-1 rounded">{form.primary_button_text}</span>
                        )}
                        {form.secondary_button_text && (
                          <span className="border border-gray-600 text-gray-400 text-[9px] font-bold px-2.5 py-1 rounded">{form.secondary_button_text}</span>
                        )}
                      </div>
                    )}
                    <div className="pt-1.5 border-t border-gray-800 flex items-center gap-1.5 text-[10px] text-gray-700">
                      {form.media_type === 'image'   && <><ImageIcon className="w-3 h-3" /> Image</>}
                      {form.media_type === 'video'   && <><Film className="w-3 h-3" /> MP4 Video</>}
                      {form.media_type === 'youtube' && <><Globe className="w-3 h-3" /> YouTube</>}
                      <span className="ml-auto">{form.is_active ? '● Active' : '○ Inactive'}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Panel>
        )}
      </AnimatePresence>

      {/* Banner list */}
      {loading ? (
        <div className="flex justify-center py-16"><Spinner /></div>
      ) : items.length === 0 ? (
        <div className="text-center py-16 text-gray-600">
          <Layers className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="font-semibold text-gray-500">No banners yet</p>
          <p className="text-sm mt-1">The homepage will show the default hero until you add banners.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map(item => {
            const mt = (item.media_type as string | undefined) ?? 'image';
            const thumb = mt === 'youtube' && item.image_url ? ytThumb(item.image_url) : item.image_url;
            return (
              <motion.div
                key={item.id}
                layout
                draggable
                onDragStart={e => onDragStart(e, item.id)}
                onDragOver={e => onDragOver(e, item.id)}
                onDrop={e => onDrop(e, item.id)}
                onDragEnd={() => { setDragId(null); setOverId(null); }}
                className={`flex items-start gap-3 p-4 rounded-xl bg-gray-900/50 border transition-all duration-200 cursor-grab active:cursor-grabbing
                  ${overId === item.id ? 'border-red-500/50 bg-red-500/5' : 'border-gray-800 hover:border-gray-700'}`}
              >
                <GripVertical className="w-4 h-4 text-gray-700 flex-shrink-0 mt-1.5" />

                {/* Thumbnail */}
                <div className="w-24 h-14 flex-shrink-0 rounded-lg overflow-hidden bg-gray-800 border border-gray-700 relative">
                  {thumb ? (
                    <img src={thumb} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      {mt === 'video'   ? <Film      className="w-5 h-5 text-gray-600" /> :
                       mt === 'youtube' ? <Globe     className="w-5 h-5 text-gray-600" /> :
                                          <ImageIcon className="w-5 h-5 text-gray-600" />}
                    </div>
                  )}
                  {/* Media type badge on thumb */}
                  <div className="absolute bottom-0.5 left-0.5 bg-black/70 rounded text-[8px] text-gray-300 px-1 leading-4">
                    {mt === 'video' ? 'MP4' : mt === 'youtube' ? 'YT' : 'IMG'}
                  </div>
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="text-white font-semibold text-sm truncate">{item.main_heading}</span>
                    {item.small_title && (
                      <span className="text-xs text-red-400 font-medium bg-red-500/10 border border-red-500/20 rounded-full px-2 py-0.5">
                        {item.small_title}
                      </span>
                    )}
                    <Badge className={`text-xs px-1.5 py-0 ${item.is_active ? 'bg-green-500/20 text-green-400 border-green-500/30' : 'bg-gray-700/50 text-gray-500 border-gray-600'}`}>
                      {item.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                    <span className="text-xs text-gray-700 bg-gray-800 border border-gray-700/50 rounded px-1.5 leading-5">
                      {mediaTypeLabel(mt)}
                    </span>
                    <span className="text-xs text-gray-700">#{item.display_order}</span>
                  </div>
                  {item.description && (
                    <p className="text-gray-500 text-xs truncate mb-1">{item.description}</p>
                  )}
                  <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-gray-600">
                    {item.primary_button_text && <span>▶ {item.primary_button_text}</span>}
                    {item.secondary_button_text && <span>◇ {item.secondary_button_text}</span>}
                    {item.start_date && <span>From {item.start_date}</span>}
                    {item.end_date && <span>Until {item.end_date}</span>}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-1.5 flex-shrink-0">
                  <Button size="sm" onClick={() => openEdit(item)} variant="outline" className="border-gray-700 text-gray-400 hover:text-white hover:border-red-500 text-xs h-8">
                    <Edit2 className="w-3 h-3 mr-1" />Edit
                  </Button>
                  <Button size="sm" onClick={() => toggleActive(item)} variant="outline" title={item.is_active ? 'Deactivate' : 'Activate'} className={`border-gray-700 text-xs h-8 px-2 ${item.is_active ? 'text-yellow-500' : 'text-green-500'}`}>
                    {item.is_active ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                  </Button>
                  <Button size="sm" onClick={() => remove(item.id)} variant="outline" className="border-gray-700 text-red-600 hover:text-red-400 hover:border-red-700 text-xs h-8 px-2">
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── Root Admin Dashboard ─────────────────────────────────────────────────────
export function AdminDashboard({ onBack, onLogout }: { onBack: () => void; onLogout: () => void }) {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const { toast, ok, err, clear } = useToast();

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview',  label: 'Overview',    icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'banners',   label: 'Banners',     icon: <Layers className="w-4 h-4" /> },
    { id: 'about',     label: 'About Us',    icon: <UserCircle className="w-4 h-4" /> },
    { id: 'portfolio', label: 'Portfolio',   icon: <ImageIcon className="w-4 h-4" /> },
    { id: 'services',  label: 'Services',    icon: <Briefcase className="w-4 h-4" /> },
    { id: 'reviews',   label: 'Reviews',     icon: <Star className="w-4 h-4" /> },
    { id: 'team',      label: 'Team',        icon: <Users className="w-4 h-4" /> },
    { id: 'contacts',  label: 'Messages',    icon: <Inbox className="w-4 h-4" /> },
    { id: 'stats',     label: 'Statistics',  icon: <BarChart3 className="w-4 h-4" /> },
  ];

  function notify(m: string, t: 'ok' | 'err') { t === 'ok' ? ok(m) : err(m); }

  return (
    <div className="min-h-screen bg-[#080808]">
      {/* Top bar */}
      <div className="sticky top-0 z-50 bg-black/95 backdrop-blur-xl border-b border-gray-900 shadow-2xl shadow-black/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-14">
            <div className="flex items-center gap-3">
              <button onClick={onBack} className="text-gray-600 hover:text-white transition-colors text-xs flex items-center gap-1 hover:bg-gray-900 px-2 py-1.5 rounded">
                ← Website
              </button>
              <div className="h-4 w-px bg-gray-800" />
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 bg-gradient-to-br from-red-700 to-red-500 rounded-lg flex items-center justify-center shadow-lg shadow-red-500/20">
                  <Settings className="w-3.5 h-3.5 text-white" />
                </div>
                <span className="text-white font-bold text-sm hidden sm:block">
                  Knight Graphics <span className="text-gray-500 font-normal">Admin</span>
                </span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {user?.email && (
                <span className="text-gray-600 text-xs hidden md:block truncate max-w-[160px]">{user.email}</span>
              )}
              <Button onClick={onLogout} size="sm" variant="outline" className="border-gray-800 text-gray-500 hover:text-white hover:border-red-500 h-8 text-xs">
                <LogOut className="w-3 h-3 mr-1.5" />Logout
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Tab bar */}
      <div className="sticky top-14 z-40 bg-black/90 backdrop-blur-xl border-b border-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex overflow-x-auto gap-0 scrollbar-hide">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3.5 text-sm font-semibold border-b-2 transition-all duration-150 whitespace-nowrap flex-shrink-0
                  ${activeTab === tab.id
                    ? 'border-red-500 text-white'
                    : 'border-transparent text-gray-500 hover:text-gray-300 hover:border-gray-700'}`}
              >
                {tab.icon}
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.15 }}
          >
            {activeTab === 'overview'  && <Overview          onNav={setActiveTab} />}
            {activeTab === 'banners'   && <HeroBannerSection onToast={notify} />}
            {activeTab === 'about'     && <AboutUsSection    onToast={notify} />}
            {activeTab === 'portfolio' && <PortfolioSection  onToast={notify} />}
            {activeTab === 'services'  && <ServicesSection   onToast={notify} />}
            {activeTab === 'reviews'   && <ReviewsSection    onToast={notify} />}
            {activeTab === 'team'      && <TeamSection       onToast={notify} />}
            {activeTab === 'contacts'  && <ContactsSection   onToast={notify} />}
            {activeTab === 'stats'     && <StatsSection      onToast={notify} />}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Toast */}
      <AnimatePresence>
        {toast && <Toast msg={toast.msg} type={toast.type} onClose={clear} />}
      </AnimatePresence>
    </div>
  );
}
