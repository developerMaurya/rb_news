import { Request, Response, NextFunction } from 'express';
import { Category } from './category.model';
import { News, NewsStatus } from '../news/news.model';
import { ApiError } from '../../common/errors/apiError';
import { sendSuccess } from '../../common/utils/response';
import { slugifyString, generateUniqueSlug } from '../../common/utils/slug';
import { logAudit } from '../../common/services/audit.service';
import { isValidObjectId } from '../../common/utils/sanitize';
import { getRequestParams } from '../../common/utils/request';

const getParentIdStr = (parent: any): string | null => {
  if (!parent || parent === 0 || parent === '0' || parent === 'null' || parent === null || parent === undefined) {
    return null;
  }
  if (typeof parent === 'object' && parent._id) {
    return parent._id.toString();
  }
  if (typeof parent === 'string' && parent.trim() !== '' && parent !== '0' && parent !== 'null') {
    return parent.trim();
  }
  return null;
};

export const formatCategoryDTO = (cat: any, categoryMap?: Record<string, any>) => {
  if (!cat) return cat;
  const obj = typeof cat.toObject === 'function' ? cat.toObject() : { ...cat };
  const parentId = getParentIdStr(obj.parent);

  let parentFormatted: any = 0;

  if (parentId) {
    if (typeof obj.parent === 'object' && obj.parent.name) {
      parentFormatted = {
        _id: (obj.parent._id || obj.parent.id).toString(),
        name: obj.parent.name,
        nameHindi: obj.parent.nameHindi || obj.parent.name,
        slug: obj.parent.slug,
        icon: obj.parent.icon || '',
      };
    } else if (categoryMap && categoryMap[parentId]) {
      const parentDoc = categoryMap[parentId];
      parentFormatted = {
        _id: parentDoc._id.toString(),
        name: parentDoc.name,
        nameHindi: parentDoc.nameHindi || parentDoc.name,
        slug: parentDoc.slug,
        icon: parentDoc.icon || '',
      };
    } else {
      parentFormatted = {
        _id: parentId,
        name: 'Parent Category',
        nameHindi: 'मूल श्रेणी',
        slug: '',
        icon: '',
      };
    }
  } else {
    parentFormatted = 0;
  }

  return {
    ...obj,
    parent: parentFormatted,
    parentDetails: typeof parentFormatted === 'object' ? parentFormatted : null,
    parentCategory: typeof parentFormatted === 'object' ? parentFormatted : null,
  };
};

export const getCategories = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const categories = await Category.find()
      .populate('parent', '_id name nameHindi slug icon')
      .sort({ order: 1, name: 1 })
      .lean();

    const categoryMap: Record<string, any> = {};
    categories.forEach((cat: any) => {
      categoryMap[cat._id.toString()] = cat;
    });

    const childrenMap: Record<string, any[]> = {};

    categories.forEach((cat: any) => {
      const parentId = getParentIdStr(cat.parent);
      if (parentId) {
        if (!childrenMap[parentId]) {
          childrenMap[parentId] = [];
        }

        const cleanChild = {
          _id: cat._id,
          name: cat.name,
          nameHindi: cat.nameHindi || cat.name,
          slug: cat.slug,
          icon: cat.icon || '',
          description: cat.description || '',
          order: cat.order || 0,
          isActive: cat.isActive !== undefined ? cat.isActive : true,
          createdAt: cat.createdAt,
          updatedAt: cat.updatedAt,
        };

        childrenMap[parentId].push(cleanChild);
      }
    });

    const isFlat = req.query.flat === 'true' || req.body?.flat === true;

    if (isFlat) {
      const allFormatted = categories.map((cat: any) => {
        const catId = cat._id.toString();
        const subsFromChildren = childrenMap[catId] || [];
        const directSubCategories = Array.isArray(cat.subCategories) ? cat.subCategories : [];
        const mergedSubCategories = [...directSubCategories, ...subsFromChildren];
        return formatCategoryDTO({
          ...cat,
          subCategories: mergedSubCategories,
        }, categoryMap);
      });
      return sendSuccess(res, 'Categories fetched successfully', allFormatted);
    }

    // Return ONLY top-level parent categories in root data array, each with subCategories array
    const parentCategories = categories.filter((cat: any) => getParentIdStr(cat.parent) === null);
    const formatted = parentCategories.map((parentCat: any) => {
      const parentId = parentCat._id.toString();
      const subsFromChildren = childrenMap[parentId] || [];
      const directSubCategories = Array.isArray(parentCat.subCategories) ? parentCat.subCategories : [];
      const mergedSubCategories = [...directSubCategories, ...subsFromChildren];

      return {
        _id: parentCat._id,
        name: parentCat.name,
        nameHindi: parentCat.nameHindi || parentCat.name,
        slug: parentCat.slug,
        icon: parentCat.icon || '',
        description: parentCat.description || '',
        order: parentCat.order || 0,
        isActive: parentCat.isActive !== undefined ? parentCat.isActive : true,
        createdAt: parentCat.createdAt,
        updatedAt: parentCat.updatedAt,
        subCategories: mergedSubCategories,
      };
    });

    return sendSuccess(res, 'Categories fetched successfully', formatted);
  } catch (error) {
    next(error);
  }
};

export const getCategoryById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = getRequestParams(req);

    if (!isValidObjectId(id)) {
      throw ApiError.badRequest('Invalid category ID format');
    }

    const category = await Category.findById(id).populate('parent', '_id name nameHindi slug icon').lean();
    if (!category) {
      throw ApiError.notFound('Category not found');
    }

    const subCategories = await Category.find({ parent: id }).populate('parent', '_id name nameHindi slug icon').lean();

    const dto = formatCategoryDTO(category);
    return sendSuccess(res, 'Category retrieved successfully', {
      ...dto,
      subCategories: subCategories.map((s: any) => formatCategoryDTO(s)),
    });
  } catch (error) {
    next(error);
  }
};

export const getCategoryBySlug = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { slug } = getRequestParams(req);

    if (!slug) {
      throw ApiError.badRequest('Category slug is required');
    }

    const category = await Category.findOne({ slug: slugifyString(String(slug)) }).populate('parent', '_id name nameHindi slug icon').lean();
    if (!category) {
      throw ApiError.notFound('Category not found');
    }

    const subCategories = await Category.find({ parent: category._id }).populate('parent', '_id name nameHindi slug icon').lean();

    const dto = formatCategoryDTO(category);
    return sendSuccess(res, 'Category retrieved successfully', {
      ...dto,
      subCategories: subCategories.map((s: any) => formatCategoryDTO(s)),
    });
  } catch (error) {
    next(error);
  }
};

export const createCategory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, nameHindi, description, parent, icon, order, seoTitle, seoDescription, subCategories } = req.body;

    if (parent && !isValidObjectId(parent)) {
      throw ApiError.badRequest('Invalid parent category ID format');
    }

    if (parent) {
      const parentCat = await Category.findById(parent);
      if (!parentCat) {
        throw ApiError.badRequest('Parent category does not exist');
      }
    }

    const slug = await generateUniqueSlug(Category, name);

    const category = await Category.create({
      name,
      nameHindi,
      slug,
      description,
      parent: parent || null,
      icon,
      order: order || 0,
      isActive: true,
      seoTitle,
      seoDescription,
      subCategories: Array.isArray(subCategories) ? subCategories : [],
    });

    await logAudit({
      actorUserId: req.user?.id,
      action: 'CATEGORY_CREATE',
      resource: 'Category',
      resourceId: category._id.toString(),
      req,
      details: { name, slug },
    });

    const populated = await Category.findById(category._id).populate('parent', '_id name nameHindi slug icon').lean();
    return sendSuccess(res, 'Category created successfully', formatCategoryDTO(populated), 201);
  } catch (error) {
    next(error);
  }
};

export const updateCategory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id, name, nameHindi, description, parent, icon, order, isActive, seoTitle, seoDescription, subCategories } = getRequestParams(req);

    if (!isValidObjectId(id)) {
      throw ApiError.badRequest('Invalid category ID format');
    }

    const category = await Category.findById(id);
    if (!category) {
      throw ApiError.notFound('Category not found');
    }

    if (parent !== undefined) {
      if (parent && !isValidObjectId(parent)) {
        throw ApiError.badRequest('Invalid parent category ID format');
      }
      if (parent === id) {
        throw ApiError.badRequest('Category cannot be its own parent');
      }
      category.parent = parent ? (parent as any) : null;
    }

    if (name && name !== category.name) {
      category.name = name;
      category.slug = await generateUniqueSlug(Category, name, id);
    }

    if (nameHindi !== undefined) category.nameHindi = nameHindi;
    if (description !== undefined) category.description = description;
    if (icon !== undefined) category.icon = icon;
    if (order !== undefined) category.order = order;
    if (isActive !== undefined) category.isActive = isActive;
    if (seoTitle !== undefined) category.seoTitle = seoTitle;
    if (seoDescription !== undefined) category.seoDescription = seoDescription;
    if (subCategories !== undefined && Array.isArray(subCategories)) {
      category.subCategories = subCategories;
    }

    await category.save();

    await logAudit({
      actorUserId: req.user?.id,
      action: 'CATEGORY_UPDATE',
      resource: 'Category',
      resourceId: category._id.toString(),
      req,
    });

    const populated = await Category.findById(category._id).populate('parent', '_id name nameHindi slug icon').lean();
    return sendSuccess(res, 'Category updated successfully', formatCategoryDTO(populated));
  } catch (error) {
    next(error);
  }
};

export const updateCategoryStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id, isActive } = getRequestParams(req);

    if (!isValidObjectId(id)) {
      throw ApiError.badRequest('Invalid category ID format');
    }

    const category = await Category.findById(id);
    if (!category) {
      throw ApiError.notFound('Category not found');
    }

    category.isActive = isActive;
    await category.save();

    await logAudit({
      actorUserId: req.user?.id,
      action: 'CATEGORY_STATUS_TOGGLE',
      resource: 'Category',
      resourceId: category._id.toString(),
      req,
      details: { isActive },
    });

    const populated = await Category.findById(category._id).populate('parent', '_id name nameHindi slug icon').lean();
    return sendSuccess(res, `Category status set to ${isActive ? 'active' : 'inactive'}`, formatCategoryDTO(populated));
  } catch (error) {
    next(error);
  }
};

export const deleteCategory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = getRequestParams(req);

    if (!isValidObjectId(id)) {
      throw ApiError.badRequest('Invalid category ID format');
    }

    const category = await Category.findById(id);
    if (!category) {
      throw ApiError.notFound('Category not found');
    }

    const publishedNewsCount = await News.countDocuments({
      category: id,
      status: NewsStatus.PUBLISHED,
    });

    if (publishedNewsCount > 0) {
      throw ApiError.badRequest(
        `Cannot delete category '${category.name}' because it is referenced by ${publishedNewsCount} published news articles. Deactivate the category or reassign the news articles first.`,
      );
    }

    await Category.findByIdAndDelete(id);

    await logAudit({
      actorUserId: req.user?.id,
      action: 'CATEGORY_DELETE',
      resource: 'Category',
      resourceId: id,
      req,
      details: { categoryName: category.name },
    });

    return sendSuccess(res, 'Category deleted successfully', {});
  } catch (error) {
    next(error);
  }
};
