export interface PublicNewsDTO {
  id: string;
  title: string;
  titleHindi?: string;
  slug: string;
  shortDescription?: string;
  content: string;
  excerpt?: string;
  featuredImage?: any;
  imageUrl?: string;
  image?: string;
  place?: string;
  state?: string;
  district?: string;
  tehsil?: string;
  category?: {
    id: string;
    name: string;
    nameHindi?: string;
    slug: string;
  };
  subCategory?: string;
  tags?: Array<{
    id: string;
    name: string;
    slug: string;
  }>;
  author?: {
    id: string;
    displayName: string;
    avatar?: string;
  };
  location?: {
    state?: { id: string; name: string; code: string };
    district?: { id: string; name: string; code: string };
    tehsil?: { id: string; name: string };
  };
  publishedAt?: Date;
  isBreaking: boolean;
  isFeatured: boolean;
  isTrending: boolean;
  allowComments: boolean;
  views: number;
  shares: number;
  seo?: {
    title?: string;
    description?: string;
    keywords?: string[];
    canonicalUrl?: string;
    ogTitle?: string;
    ogDescription?: string;
    ogImage?: string;
  };
}

export interface AdminNewsDTO extends PublicNewsDTO {
  status: string;
  rejectionReason?: string;
  editorNotes?: string;
  scheduledAt?: Date;
  archivedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export const toPublicNewsDTO = (newsDoc: Record<string, any>): PublicNewsDTO => {
  const news = newsDoc.toObject ? newsDoc.toObject() : newsDoc;

  const imageUrlResolved =
    news.imageUrl ||
    news.image ||
    (typeof news.featuredImage === 'object' && news.featuredImage
      ? news.featuredImage.url || news.featuredImage.deliveryUrl || news.featuredImage.thumbnailUrl
      : typeof news.featuredImage === 'string'
      ? news.featuredImage
      : undefined);

  const resolvedPlace = (news.place && news.place.trim() ? news.place : null)
    || (typeof news.state === 'string' && news.state.trim() ? news.state : news.state && typeof news.state === 'object' ? news.state.nameHindi || news.state.name : null)
    || (typeof news.district === 'string' && news.district.trim() ? news.district : news.district && typeof news.district === 'object' ? news.district.nameHindi || news.district.name : null)
    || '';

  return {
    id: news._id ? news._id.toString() : news.id,
    title: news.title,
    titleHindi: news.titleHindi,
    slug: news.slug,
    shortDescription: news.shortDescription,
    content: news.content,
    excerpt: news.excerpt,
    featuredImage: news.featuredImage,
    imageUrl: imageUrlResolved,
    image: imageUrlResolved,
    place: resolvedPlace,
    state: typeof news.state === 'string' ? news.state : news.state && typeof news.state === 'object' ? news.state.nameHindi || news.state.name || news.state.code : news.state,
    district: typeof news.district === 'string' ? news.district : news.district && typeof news.district === 'object' ? news.district.nameHindi || news.district.name : news.district,
    tehsil: typeof news.tehsil === 'string' ? news.tehsil : news.tehsil && typeof news.tehsil === 'object' ? news.tehsil.nameHindi || news.tehsil.name : news.tehsil,
    category: news.category && typeof news.category === 'object' && news.category._id
      ? {
          id: news.category._id.toString(),
          name: news.category.name,
          nameHindi: news.category.nameHindi,
          slug: news.category.slug,
        }
      : typeof news.category === 'string' && news.category.trim() !== ''
      ? {
          id: news.category,
          name: news.category,
          nameHindi: news.category,
          slug: news.category,
        }
      : undefined,
    subCategory: news.subCategory,
    tags: Array.isArray(news.tags)
      ? news.tags
          .filter((t: Record<string, any>) => t && typeof t === 'object' && t._id)
          .map((t: Record<string, any>) => ({
            id: t._id.toString(),
            name: t.name,
            slug: t.slug,
          }))
      : [],
    author: news.author && typeof news.author === 'object' && news.author._id
      ? {
          id: news.author._id.toString(),
          displayName: news.author.displayName || `${news.author.firstName || ''} ${news.author.lastName || ''}`.trim(),
          avatar: news.author.avatar,
        }
      : undefined,
    location: {
      state: news.state && typeof news.state === 'object' && news.state._id
        ? { id: news.state._id.toString(), name: news.state.name, code: news.state.code }
        : typeof news.state === 'string' ? { id: news.state, name: news.state, code: '' } : undefined,
      district: news.district && typeof news.district === 'object' && news.district._id
        ? { id: news.district._id.toString(), name: news.district.name, code: news.district.code }
        : typeof news.district === 'string' ? { id: news.district, name: news.district, code: '' } : undefined,
      tehsil: news.tehsil && typeof news.tehsil === 'object' && news.tehsil._id
        ? { id: news.tehsil._id.toString(), name: news.tehsil.name }
        : typeof news.tehsil === 'string' ? { id: news.tehsil, name: news.tehsil } : undefined,
    },
    publishedAt: news.publishedAt,
    isBreaking: !!news.isBreaking,
    isFeatured: !!news.isFeatured,
    isTrending: !!news.isTrending,
    allowComments: news.allowComments !== undefined ? !!news.allowComments : true,
    views: news.views || 0,
    shares: news.shares || 0,
    seo: {
      title: news.seoTitle,
      description: news.seoDescription,
      keywords: news.seoKeywords,
      canonicalUrl: news.canonicalUrl,
      ogTitle: news.ogTitle,
      ogDescription: news.ogDescription,
      ogImage: news.ogImage,
    },
  };
};

export const toAdminNewsDTO = (newsDoc: Record<string, any>): AdminNewsDTO => {
  const publicDTO = toPublicNewsDTO(newsDoc);
  const news = newsDoc.toObject ? newsDoc.toObject() : newsDoc;

  return {
    ...publicDTO,
    status: news.status,
    rejectionReason: news.rejectionReason,
    editorNotes: news.editorNotes,
    scheduledAt: news.scheduledAt,
    archivedAt: news.archivedAt,
    createdAt: news.createdAt,
    updatedAt: news.updatedAt,
  };
};
