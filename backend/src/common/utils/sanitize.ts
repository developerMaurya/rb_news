import mongoose from 'mongoose';

export const isValidObjectId = (id: string): boolean => {
  return mongoose.Types.ObjectId.isValid(id) && String(new mongoose.Types.ObjectId(id)) === id;
};

export const sanitizeQueryObject = <T extends Record<string, unknown>>(obj: T): Record<string, unknown> => {
  if (!obj || typeof obj !== 'object') {
    return {};
  }

  const clean: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(obj)) {
    // Prevent Mongo operator injection (keys starting with $)
    if (key.startsWith('$')) {
      continue;
    }

    if (value && typeof value === 'object' && !Array.isArray(value)) {
      clean[key] = sanitizeQueryObject(value as Record<string, unknown>);
    } else {
      clean[key] = value;
    }
  }

  return clean;
};
