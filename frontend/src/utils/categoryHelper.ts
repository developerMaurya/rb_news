export const getCategoryDisplayName = (category: any, categoriesList: any[] = []): string => {
  if (!category) return 'समाचार';

  let rawVal = '';
  if (typeof category === 'object' && category !== null) {
    rawVal = category.nameHindi || category.name || category.slug || (category._id || category.id || '').toString();
  } else {
    rawVal = String(category).trim();
  }

  if (!rawVal) return 'समाचार';

  // Check if rawVal is a 24-character hexadecimal Mongo ObjectId
  const isMongoId = /^[0-9a-fA-F]{24}$/.test(rawVal);
  if (isMongoId) {
    if (Array.isArray(categoriesList) && categoriesList.length > 0) {
      const matched = categoriesList.find((c: any) =>
        String(c._id || c.id || c.slug) === rawVal
      );
      if (matched) {
        return matched.nameHindi || matched.name;
      }
    }
    return 'समाचार';
  }

  return rawVal;
};
