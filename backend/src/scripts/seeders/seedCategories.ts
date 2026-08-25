import { Category } from '../../modules/categories/category.model';
import { Tag } from '../../modules/tags/tag.model';
import slugify from 'slugify';

export const seedCategoriesAndTags = async () => {
  console.log('  └─ [2/6] Seeding Categories, Subcategories & Tags...');

  const categoriesRaw = [
    { name: 'Top Headlines', nameHindi: 'मुख्य समाचार', slug: 'main-news', icon: '📰', order: 1 },
    { name: 'Breaking News', nameHindi: 'ब्रेकिंग न्यूज़', slug: 'breaking-news', icon: '⚡', order: 2 },
    { name: 'Trending News', nameHindi: 'ताज़ा और ख़ास', slug: 'trending-news', icon: '🔥', order: 3 },
    { name: 'Politics', nameHindi: 'राजनीति', slug: 'politics', icon: '🏛️', order: 4 },
    { name: 'Sports', nameHindi: 'खेल समाचार', slug: 'sports', icon: '⚽', order: 5 },
    { name: 'Technology', nameHindi: 'तकनीक एवं ऑटो', slug: 'technology', icon: '💻', order: 6 },
    { name: 'Entertainment', nameHindi: 'मनोरंजन', slug: 'entertainment', icon: '🎬', order: 7 },
    { name: 'Business', nameHindi: 'व्यापार एवं शेयर बाजार', slug: 'business', icon: '📈', order: 8 },
    { name: 'Uttar Pradesh', nameHindi: 'उत्तर प्रदेश', slug: 'uttar-pradesh', icon: '🗺️', order: 9 },
  ];

  const categoryDocsMap: Record<string, any> = {};
  for (const c of categoriesRaw) {
    const doc = await Category.findOneAndUpdate(
      { slug: c.slug },
      { ...c, isActive: true, description: `${c.nameHindi} समाचार ताज़ा अपडेट` },
      { upsert: true, new: true }
    );
    categoryDocsMap[c.slug] = doc;
  }

  // Subcategories
  const subCategoriesRaw = [
    { parentSlug: 'sports', name: 'Cricket', nameHindi: 'क्रिकेट', slug: 'cricket', icon: '🏏', order: 1 },
    { parentSlug: 'entertainment', name: 'Bollywood', nameHindi: 'बॉलीवुड', slug: 'bollywood', icon: '🌟', order: 1 },
    { parentSlug: 'business', name: 'Stock Market', nameHindi: 'शेयर बाजार', slug: 'stock-market', icon: '📈', order: 1 },
    { parentSlug: 'technology', name: 'Smartphones', nameHindi: 'स्मार्टफोन', slug: 'smartphones', icon: '📱', order: 1 },
  ];

  for (const sub of subCategoriesRaw) {
    const parentDoc = categoryDocsMap[sub.parentSlug];
    if (parentDoc) {
      const doc = await Category.findOneAndUpdate(
        { slug: sub.slug },
        { ...sub, parent: parentDoc._id, isActive: true },
        { upsert: true, new: true }
      );
      categoryDocsMap[sub.slug] = doc;
    }
  }

  // Tags
  const tagList = ['उत्तर प्रदेश', 'वाराणसी', 'लखनऊ', 'प्रयागराज', 'क्रिकेट', 'तकनीक', 'बॉलीवुड', 'शेयर बाजार'];
  const tagDocsMap: Record<string, any> = {};
  for (const tName of tagList) {
    const slug = slugify(tName, { lower: true });
    const doc = await Tag.findOneAndUpdate(
      { slug },
      { name: tName, slug },
      { upsert: true, new: true }
    );
    tagDocsMap[tName] = doc;
  }

  return { categoryDocsMap, tagDocsMap };
};
