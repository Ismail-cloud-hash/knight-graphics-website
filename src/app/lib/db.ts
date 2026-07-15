/**
 * db.ts — typed Supabase query functions for the Admin Dashboard.
 * All functions use the authenticated Supabase client so RLS
 * policies for the `authenticated` role apply automatically.
 */
import { supabase } from './supabase';

// ── Types ─────────────────────────────────────────────────────────────────────

export interface PortfolioProject {
  id: string;
  title: string;
  category: 'Web Design' | 'Branding' | 'Social Media' | 'Video' | 'Packaging' | 'Print' | 'Billing & POS';
  description: string | null;
  cover_image: string | null;
  gallery: string[];
  client_name: string | null;
  tags: string[];
  results: string | null;
  external_link: string | null;
  is_featured: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface Service {
  id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  icon_name: string;
  features: string[];
  pricing: string | null;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ClientReview {
  id: string;
  name: string;
  company: string | null;
  photo_url: string | null;
  rating: number;
  review_text: string;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
}

export interface HomepageStat {
  id: string;
  projects_completed: string;
  happy_clients: string;
  years_experience: string;
  client_satisfaction: string;
  updated_at: string;
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  dial_code: string | null;
  service: string | null;
  message: string;
  status: 'new' | 'replied' | 'closed';
  created_at: string;
  updated_at: string;
}

// ── Helper ────────────────────────────────────────────────────────────────────
function raise(error: any): never {
  throw new Error(error?.message || 'Database error');
}

/** Returns true when the error means the table simply doesn't exist yet. */
function isMissingTable(error: any): boolean {
  const msg: string = error?.message ?? '';
  return (
    msg.includes('schema cache') ||
    msg.includes('does not exist') ||
    msg.includes('relation') ||
    error?.code === '42P01'
  );
}

// ── Portfolio ─────────────────────────────────────────────────────────────────
export const portfolioDB = {
  async list(): Promise<PortfolioProject[]> {
    const { data, error } = await supabase
      .from('portfolio_projects')
      .select('*')
      .order('display_order', { ascending: true });
    if (error) { if (isMissingTable(error)) return []; raise(error); }
    return data ?? [];
  },

  async create(payload: Omit<PortfolioProject, 'id' | 'created_at' | 'updated_at'>): Promise<PortfolioProject> {
    const { data, error } = await supabase
      .from('portfolio_projects')
      .insert(payload)
      .select()
      .single();
    if (error) raise(error);
    return data;
  },

  async update(id: string, payload: Partial<Omit<PortfolioProject, 'id' | 'created_at' | 'updated_at'>>): Promise<PortfolioProject> {
    const { data, error } = await supabase
      .from('portfolio_projects')
      .update(payload)
      .eq('id', id)
      .select()
      .single();
    if (error) raise(error);
    return data;
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('portfolio_projects')
      .delete()
      .eq('id', id);
    if (error) raise(error);
  },
};

// ── Services ──────────────────────────────────────────────────────────────────
export const servicesDB = {
  async list(): Promise<Service[]> {
    const { data, error } = await supabase
      .from('services')
      .select('*')
      .order('display_order', { ascending: true });
    if (error) { if (isMissingTable(error)) return []; raise(error); }
    return data ?? [];
  },

  async create(payload: Omit<Service, 'id' | 'created_at' | 'updated_at'>): Promise<Service> {
    const { data, error } = await supabase
      .from('services')
      .insert(payload)
      .select()
      .single();
    if (error) raise(error);
    return data;
  },

  async update(id: string, payload: Partial<Omit<Service, 'id' | 'created_at' | 'updated_at'>>): Promise<Service> {
    const { data, error } = await supabase
      .from('services')
      .update(payload)
      .eq('id', id)
      .select()
      .single();
    if (error) raise(error);
    return data;
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase.from('services').delete().eq('id', id);
    if (error) raise(error);
  },
};

// ── Reviews ───────────────────────────────────────────────────────────────────
export const reviewsDB = {
  async list(): Promise<ClientReview[]> {
    const { data, error } = await supabase
      .from('client_reviews')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) { if (isMissingTable(error)) return []; raise(error); }
    return data ?? [];
  },

  async create(payload: Omit<ClientReview, 'id' | 'created_at' | 'updated_at'>): Promise<ClientReview> {
    const { data, error } = await supabase
      .from('client_reviews')
      .insert(payload)
      .select()
      .single();
    if (error) raise(error);
    return data;
  },

  async update(id: string, payload: Partial<Omit<ClientReview, 'id' | 'created_at' | 'updated_at'>>): Promise<ClientReview> {
    const { data, error } = await supabase
      .from('client_reviews')
      .update(payload)
      .eq('id', id)
      .select()
      .single();
    if (error) raise(error);
    return data;
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase.from('client_reviews').delete().eq('id', id);
    if (error) raise(error);
  },
};

// ── Homepage Stats ────────────────────────────────────────────────────────────
export const statsDB = {
  async get(): Promise<HomepageStat | null> {
    const { data, error } = await supabase
      .from('homepage_stats')
      .select('*')
      .limit(1)
      .maybeSingle();
    if (error) { if (isMissingTable(error)) return null; raise(error); }
    return data;
  },

  async upsert(payload: Pick<HomepageStat, 'projects_completed' | 'happy_clients' | 'years_experience' | 'client_satisfaction'>): Promise<HomepageStat> {
    // Always update the single existing row
    const existing = await statsDB.get();
    if (existing) {
      const { data, error } = await supabase
        .from('homepage_stats')
        .update(payload)
        .eq('id', existing.id)
        .select()
        .single();
      if (error) raise(error);
      return data;
    }
    const { data, error } = await supabase
      .from('homepage_stats')
      .insert(payload)
      .select()
      .single();
    if (error) raise(error);
    return data;
  },
};

// ── Contact Submissions ───────────────────────────────────────────────────────
export const contactDB = {
  /** Public — called by the website contact form (anon RLS policy allows INSERT). */
  async submit(payload: {
    name: string;
    email: string;
    phone?: string;
    dial_code?: string;
    service?: string;
    message: string;
  }): Promise<ContactSubmission> {
    const { data, error } = await supabase
      .from('contact_submissions')
      .insert({ ...payload, status: 'new' })
      .select()
      .single();
    if (error) raise(error);
    return data;
  },

  async list(): Promise<ContactSubmission[]> {
    const { data, error } = await supabase
      .from('contact_submissions')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) { if (isMissingTable(error)) return []; raise(error); }
    return data ?? [];
  },

  async updateStatus(id: string, status: ContactSubmission['status']): Promise<void> {
    const { error } = await supabase
      .from('contact_submissions')
      .update({ status })
      .eq('id', id);
    if (error) raise(error);
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase.from('contact_submissions').delete().eq('id', id);
    if (error) raise(error);
  },

  async counts(): Promise<{ new: number; replied: number; closed: number; total: number }> {
    const { data, error } = await supabase
      .from('contact_submissions')
      .select('status');
    if (error) raise(error);
    const rows = data ?? [];
    return {
      total:   rows.length,
      new:     rows.filter(r => r.status === 'new').length,
      replied: rows.filter(r => r.status === 'replied').length,
      closed:  rows.filter(r => r.status === 'closed').length,
    };
  },
};

// ── Team Members ──────────────────────────────────────────────────────────────
export interface TeamMember {
  id: string;
  full_name: string;
  job_title: string;
  profile_photo: string | null;
  short_bio: string | null;
  email: string | null;
  phone: string | null;
  linkedin_url: string | null;
  facebook_url: string | null;
  instagram_url: string | null;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export const teamDB = {
  /** Admin: all members regardless of is_active, sorted by display_order. */
  async list(): Promise<TeamMember[]> {
    const { data, error } = await supabase
      .from('team_members')
      .select('*')
      .order('display_order', { ascending: true });
    if (error) { if (isMissingTable(error)) return []; raise(error); }
    return data ?? [];
  },

  /** Public website: only active members, sorted by display_order. */
  async listActive(): Promise<TeamMember[]> {
    const { data, error } = await supabase
      .from('team_members')
      .select('*')
      .eq('is_active', true)
      .order('display_order', { ascending: true });
    if (error) { if (isMissingTable(error)) return []; raise(error); }
    return data ?? [];
  },

  async create(payload: Omit<TeamMember, 'id' | 'created_at' | 'updated_at'>): Promise<TeamMember> {
    const { data, error } = await supabase
      .from('team_members')
      .insert(payload)
      .select()
      .single();
    if (error) raise(error);
    return data;
  },

  async update(id: string, payload: Partial<Omit<TeamMember, 'id' | 'created_at' | 'updated_at'>>): Promise<TeamMember> {
    const { data, error } = await supabase
      .from('team_members')
      .update(payload)
      .eq('id', id)
      .select()
      .single();
    if (error) raise(error);
    return data;
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase.from('team_members').delete().eq('id', id);
    if (error) raise(error);
  },

  /** Bulk-update display_order — called after drag-and-drop reorder. */
  async reorder(updates: Array<{ id: string; display_order: number }>): Promise<void> {
    await Promise.all(
      updates.map(({ id, display_order }) =>
        supabase.from('team_members').update({ display_order }).eq('id', id),
      ),
    );
  },
};

// ── Hero Banners ──────────────────────────────────────────────────────────────
export interface HeroBanner {
  id: string;
  image_url: string | null;
  media_type: 'image' | 'video' | 'youtube';
  small_title: string | null;
  main_heading: string;
  description: string | null;
  primary_button_text: string | null;
  primary_button_link: string | null;
  secondary_button_text: string | null;
  secondary_button_link: string | null;
  display_order: number;
  is_active: boolean;
  start_date: string | null;
  end_date: string | null;
  created_at: string;
  updated_at: string;
}

export const heroBannersDB = {
  async list(): Promise<HeroBanner[]> {
    const { data, error } = await supabase
      .from('hero_banners')
      .select('*')
      .order('display_order', { ascending: true });
    if (error) { if (isMissingTable(error)) return []; raise(error); }
    return data ?? [];
  },

  /** Public: active banners within the optional date window, sorted by display_order. */
  async listActive(): Promise<HeroBanner[]> {
    const today = new Date().toISOString().slice(0, 10);
    const { data, error } = await supabase
      .from('hero_banners')
      .select('*')
      .eq('is_active', true)
      .or(`start_date.is.null,start_date.lte.${today}`)
      .or(`end_date.is.null,end_date.gte.${today}`)
      .order('display_order', { ascending: true });
    if (error) { if (isMissingTable(error)) return []; raise(error); }
    return data ?? [];
  },

  async create(payload: Omit<HeroBanner, 'id' | 'created_at' | 'updated_at'>): Promise<HeroBanner> {
    const { data, error } = await supabase
      .from('hero_banners')
      .insert(payload)
      .select()
      .single();
    if (error) raise(error);
    return data;
  },

  async update(id: string, payload: Partial<Omit<HeroBanner, 'id' | 'created_at' | 'updated_at'>>): Promise<HeroBanner> {
    const { data, error } = await supabase
      .from('hero_banners')
      .update(payload)
      .eq('id', id)
      .select()
      .single();
    if (error) raise(error);
    return data;
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase.from('hero_banners').delete().eq('id', id);
    if (error) raise(error);
  },

  async reorder(updates: Array<{ id: string; display_order: number }>): Promise<void> {
    await Promise.all(
      updates.map(({ id, display_order }) =>
        supabase.from('hero_banners').update({ display_order }).eq('id', id),
      ),
    );
  },
};

// ── About Us ──────────────────────────────────────────────────────────────────
export interface AboutUs {
  id: string;
  badge_text: string | null;
  title: string;
  highlight_word: string | null;
  short_description: string | null;
  paragraph_one: string | null;
  paragraph_two: string | null;
  paragraph_three: string | null;
  button_text: string | null;
  button_link: string | null;
  media_type: 'image' | 'video' | 'youtube';
  image_url: string | null;
  video_url: string | null;
  youtube_url: string | null;
  media_position: 'left' | 'right';
  background_style: 'black' | 'gradient';
  is_visible: boolean;
  created_at: string;
  updated_at: string;
}

export const aboutUsDB = {
  async get(): Promise<AboutUs | null> {
    const { data, error } = await supabase
      .from('about_us')
      .select('*')
      .limit(1)
      .maybeSingle();
    if (error) { if (isMissingTable(error)) return null; raise(error); }
    return data;
  },

  async upsert(payload: Partial<Omit<AboutUs, 'id' | 'created_at' | 'updated_at'>>): Promise<AboutUs> {
    const existing = await aboutUsDB.get();
    if (existing) {
      const { data, error } = await supabase
        .from('about_us')
        .update(payload)
        .eq('id', existing.id)
        .select()
        .single();
      if (error) raise(error);
      return data;
    }
    const { data, error } = await supabase
      .from('about_us')
      .insert({ ...payload, title: (payload as any).title ?? 'About Us' })
      .select()
      .single();
    if (error) raise(error);
    return data;
  },
};

// ── Overview counts ───────────────────────────────────────────────────────────
export async function getDashboardCounts() {
  const [portfolio, services, reviews, contacts, team, banners] = await Promise.all([
    supabase.from('portfolio_projects').select('id', { count: 'exact', head: true }),
    supabase.from('services').select('id', { count: 'exact', head: true }),
    supabase.from('client_reviews').select('id', { count: 'exact', head: true }),
    supabase.from('contact_submissions').select('id, status'),
    supabase.from('team_members').select('id', { count: 'exact', head: true }),
    supabase.from('hero_banners').select('id', { count: 'exact', head: true }),
  ]);
  const msgs = (!contacts.error ? contacts.data : null) ?? [];
  return {
    portfolio:   (!portfolio.error ? portfolio.count : null) ?? 0,
    services:    (!services.error  ? services.count  : null) ?? 0,
    reviews:     (!reviews.error   ? reviews.count   : null) ?? 0,
    team:        (!team.error      ? team.count       : null) ?? 0,
    banners:     (!banners.error   ? banners.count    : null) ?? 0,
    messages:    msgs.length,
    newMessages: msgs.filter((m: any) => m.status === 'new').length,
  };
}
