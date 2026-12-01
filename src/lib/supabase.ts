import { createClient } from '@supabase/supabase-js';
import type { Listing, ListingStatus } from '../types';

const SUPABASE_URL = 'https://ggnuffkhximklteouxss.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_ZwQmt83wLtmjLpD4r98D9Q_eO7dZFzF';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export async function fileToCompressedDataUrl(file: File, maxWidth = 1080): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('파일을 읽을 수 없습니다.'));
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / Math.max(img.width, img.height));
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => resolve(reader.result as string);
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export async function uploadListingImage(file: File): Promise<string> {
  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const filePath = `public/${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${ext}`;

  try {
    const { error } = await supabase.storage
      .from('listing-images')
      .upload(filePath, file, { cacheControl: '3600', upsert: false });

    if (!error) {
      const { data } = supabase.storage.from('listing-images').getPublicUrl(filePath);
      if (data?.publicUrl) {
        return data.publicUrl;
      }
    }
  } catch {
    // Fall back gracefully to compressed DataURL if storage bucket is unavailable or RLS-restricted
  }

  return fileToCompressedDataUrl(file);
}

export function normalizeListingRow(row: Partial<Listing> & { id: string; title: string }): Listing {
  const imageUrls =
    Array.isArray(row.image_urls) && row.image_urls.length > 0
      ? row.image_urls
      : row.image_url
        ? [row.image_url]
        : [];

  return {
    id: String(row.id),
    title: row.title,
    price_krw: Number(row.price_krw ?? 0),
    is_free: Boolean(row.is_free),
    category: row.category || '전공서적',
    department_tags: Array.isArray(row.department_tags) ? row.department_tags : [],
    description: row.description || '',
    seller_name: row.seller_name || '인하학우',
    seller_dept_year: row.seller_dept_year || '인하공전 재학생',
    manner_gpa: Number(row.manner_gpa ?? 4.4),
    campus_zone: row.campus_zone || '학생회관',
    preferred_spots: Array.isArray(row.preferred_spots) ? row.preferred_spots : ['학생회관'],
    available_break_only: row.available_break_only ?? true,
    urgency_badge: row.urgency_badge ?? null,
    likes_count: Number(row.likes_count ?? 0),
    status: (row.status as ListingStatus) || '판매중',
    image_url: row.image_url || imageUrls[0] || '',
    image_urls: imageUrls,
    created_at: row.created_at || new Date().toISOString(),
  };
}

export async function fetchListingsFromSupabase(): Promise<{
  listings: Listing[] | null;
  connected: boolean;
}> {
  try {
    const { data, error } = await supabase
      .from('listings')
      .select(
        'id, title, price_krw, is_free, category, department_tags, description, seller_name, seller_dept_year, manner_gpa, campus_zone, preferred_spots, available_break_only, urgency_badge, likes_count, status, image_url, image_urls, created_at',
      )
      .order('created_at', { ascending: false });

    if (error) {
      return { listings: null, connected: false };
    }
    if (!data || data.length === 0) {
      return { listings: [], connected: true };
    }
    return {
      listings: data.map((row) => normalizeListingRow(row as Listing)),
      connected: true,
    };
  } catch {
    return { listings: null, connected: false };
  }
}

export type NewListingInsert = Omit<Listing, 'id' | 'created_at'>;

export async function createListingInSupabase(
  payload: NewListingInsert,
): Promise<{ listing: Listing; persistedToDb: boolean }> {
  const localListing: Listing = {
    ...payload,
    id: `local-${Date.now()}`,
    created_at: new Date().toISOString(),
  };

  try {
    const { data, error } = await supabase
      .from('listings')
      .insert([payload])
      .select(
        'id, title, price_krw, is_free, category, department_tags, description, seller_name, seller_dept_year, manner_gpa, campus_zone, preferred_spots, available_break_only, urgency_badge, likes_count, status, image_url, image_urls, created_at',
      )
      .single();

    if (!error && data) {
      return {
        listing: normalizeListingRow(data as Listing),
        persistedToDb: true,
      };
    }
  } catch {
    // Graceful local fallback
  }

  return { listing: localListing, persistedToDb: false };
}

export async function updateListingLikesInSupabase(id: string, likesCount: number): Promise<void> {
  if (id.startsWith('sample-') || id.startsWith('local-')) return;
  try {
    await supabase.from('listings').update({ likes_count: likesCount }).eq('id', id);
  } catch {
    // Non-blocking sync
  }
}

export async function updateListingStatusInSupabase(
  id: string,
  status: ListingStatus,
): Promise<void> {
  if (id.startsWith('sample-') || id.startsWith('local-')) return;
  try {
    await supabase.from('listings').update({ status }).eq('id', id);
  } catch {
    // Non-blocking sync
  }
}
