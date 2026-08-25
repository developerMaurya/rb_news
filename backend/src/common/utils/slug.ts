import { Model } from 'mongoose';

/**
 * Generates a URL-friendly slug supporting Hindi Unicode characters.
 */
export const slugifyString = (text: string): string => {
  if (!text) return '';

  return text
    .trim()
    .toLowerCase()
    // Replace spaces and special characters with hyphens
    .replace(/[\s\t\n\r_]+/g, '-')
    // Remove unwanted symbols while keeping Hindi/Indic Unicode character ranges (U+0900 to U+097F) and alphanumeric chars
    .replace(/[^\w\u0900-\u097F-]/g, '')
    // Collapse multiple hyphens
    .replace(/-+/g, '-')
    // Trim leading and trailing hyphens
    .replace(/^-+|-+$/g, '');
};

/**
 * Generates a unique slug in a target Mongoose model by appending -2, -3 if collision occurs.
 */
export const generateUniqueSlug = async (
  model: Model<any>,
  title: string,
  currentId?: string,
): Promise<string> => {
  const baseSlug = slugifyString(title) || 'item';
  let slug = baseSlug;
  let counter = 1;
  let isUnique = false;

  while (!isUnique) {
    const existing = await model.findOne({
      slug,
      ...(currentId ? { _id: { $ne: currentId } } : {}),
    });

    if (!existing) {
      isUnique = true;
    } else {
      counter += 1;
      slug = `${baseSlug}-${counter}`;
    }
  }

  return slug;
};
