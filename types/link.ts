export type ShortLink = {
  id: string;
  slug: string;
  targetUrl: string;
  createdAt: string;
  clicks: number;
  lastAccessedAt?: string | null;
};

export type LinkInput = {
  targetUrl: string;
  customSlug?: string | null;
};

