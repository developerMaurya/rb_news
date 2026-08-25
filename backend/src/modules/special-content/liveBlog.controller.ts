import { Request, Response, NextFunction } from 'express';
import { LiveBlog, LiveBlogStatus } from './liveBlog.model';
import { LiveBlogPost } from './liveBlogPost.model';
import { Category } from '../categories/category.model';
import { parsePagination } from '../../common/utils/pagination';
import { sendSuccess, sendPaginated } from '../../common/utils/response';
import { ApiError } from '../../common/errors/apiError';
import { generateUniqueSlug, slugifyString } from '../../common/utils/slug';
import { logAudit } from '../../common/services/audit.service';
import { isValidObjectId } from '../../common/utils/sanitize';
import { getRequestParams } from '../../common/utils/request';

export const getLiveBlogs = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { limit, skip, getMeta } = parsePagination(req);
    const { category, state, district, status, search, searchKeyword } = getRequestParams(req);

    const filter: Record<string, unknown> = {};

    if (!req.user) {
      filter.status = { $in: [LiveBlogStatus.LIVE, LiveBlogStatus.ENDED] };
    } else if (status) {
      filter.status = status;
    }

    if (category && isValidObjectId(String(category))) filter.category = category;
    if (state && isValidObjectId(String(state))) filter.state = state;
    if (district && isValidObjectId(String(district))) filter.district = district;

    const searchStr = search || searchKeyword;
    if (searchStr) {
      const searchRegex = new RegExp(String(searchStr), 'i');
      filter.$or = [{ title: searchRegex }, { description: searchRegex }];
    }

    const [blogs, total] = await Promise.all([
      LiveBlog.find(filter)
        .sort({ isLive: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('featuredImage')
        .populate('category', 'name nameHindi slug')
        .populate('tags', 'name slug')
        .populate('author', 'firstName lastName displayName avatar'),
      LiveBlog.countDocuments(filter),
    ]);

    return sendPaginated(res, 'Live blogs retrieved successfully', blogs, getMeta(total));
  } catch (error) {
    next(error);
  }
};

export const getLiveBlogById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = getRequestParams(req);

    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid live blog ID format');

    const blog = await LiveBlog.findById(id)
      .populate('featuredImage')
      .populate('category', 'name nameHindi slug')
      .populate('tags', 'name slug')
      .populate('author', 'firstName lastName displayName avatar')
      .populate('state', 'name code')
      .populate('district', 'name code');

    if (!blog) throw ApiError.notFound('Live blog not found');

    if (!req.user && blog.status !== LiveBlogStatus.LIVE && blog.status !== LiveBlogStatus.ENDED) {
      throw ApiError.notFound('Live blog not found');
    }

    return sendSuccess(res, 'Live blog retrieved successfully', blog);
  } catch (error) {
    next(error);
  }
};

export const getLiveBlogBySlug = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { slug } = getRequestParams(req);

    if (!slug) throw ApiError.badRequest('Live blog slug is required');
    const cleanSlug = slugifyString(String(slug));

    const blog = await LiveBlog.findOne({ slug: cleanSlug })
      .populate('featuredImage')
      .populate('category', 'name nameHindi slug')
      .populate('tags', 'name slug')
      .populate('author', 'firstName lastName displayName avatar')
      .populate('state', 'name code')
      .populate('district', 'name code');

    if (!blog) throw ApiError.notFound('Live blog not found');

    if (!req.user && blog.status !== LiveBlogStatus.LIVE && blog.status !== LiveBlogStatus.ENDED) {
      throw ApiError.notFound('Live blog not found');
    }

    return sendSuccess(res, 'Live blog retrieved successfully', blog);
  } catch (error) {
    next(error);
  }
};

export const createLiveBlog = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { title, description, featuredImage, category, tags, state, district, tehsil, seoTitle, seoDescription, seoKeywords } = req.body;
    const authorId = req.user?.id;

    if (category) {
      if (!isValidObjectId(category)) throw ApiError.badRequest('Invalid category ID');
      const catDoc = await Category.findById(category);
      if (!catDoc) throw ApiError.badRequest('Category not found');
    }

    const slug = await generateUniqueSlug(LiveBlog, title);

    const blog = await LiveBlog.create({
      title,
      slug,
      description,
      featuredImage: featuredImage && isValidObjectId(featuredImage) ? featuredImage : undefined,
      category: category && isValidObjectId(category) ? category : undefined,
      tags: tags || [],
      state: state && isValidObjectId(state) ? state : undefined,
      district: district && isValidObjectId(district) ? district : undefined,
      tehsil: tehsil && isValidObjectId(tehsil) ? tehsil : undefined,
      status: LiveBlogStatus.DRAFT,
      isLive: false,
      author: authorId,
      seoTitle,
      seoDescription,
      seoKeywords,
    });

    await logAudit({
      actorUserId: authorId,
      action: 'LIVE_BLOG_CREATE',
      resource: 'LiveBlog',
      resourceId: blog._id.toString(),
      req,
      details: { title, slug },
    });

    return sendSuccess(res, 'Live blog created successfully', blog, 201);
  } catch (error) {
    next(error);
  }
};

export const updateLiveBlog = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id, title, description, featuredImage, category, tags, state, district, tehsil, status, seoTitle, seoDescription, seoKeywords } = getRequestParams(req);
    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid live blog ID format');

    const blog = await LiveBlog.findById(id);
    if (!blog) throw ApiError.notFound('Live blog not found');

    if (title && title !== blog.title) {
      blog.title = title;
      blog.slug = await generateUniqueSlug(LiveBlog, title, id);
    }

    if (description !== undefined) blog.description = description;
    if (featuredImage !== undefined) blog.featuredImage = featuredImage;
    if (category !== undefined) blog.category = category;
    if (tags !== undefined) blog.tags = tags;
    if (state !== undefined) blog.state = state;
    if (district !== undefined) blog.district = district;
    if (tehsil !== undefined) blog.tehsil = tehsil;
    if (status !== undefined) blog.status = status;
    if (seoTitle !== undefined) blog.seoTitle = seoTitle;
    if (seoDescription !== undefined) blog.seoDescription = seoDescription;
    if (seoKeywords !== undefined) blog.seoKeywords = seoKeywords;

    await blog.save();

    await logAudit({
      actorUserId: req.user?.id,
      action: 'LIVE_BLOG_UPDATE',
      resource: 'LiveBlog',
      resourceId: id,
      req,
    });

    return sendSuccess(res, 'Live blog updated successfully', blog);
  } catch (error) {
    next(error);
  }
};

export const deleteLiveBlog = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = getRequestParams(req);
    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid live blog ID format');

    await LiveBlogPost.deleteMany({ liveBlog: id });
    await LiveBlog.findByIdAndDelete(id);

    await logAudit({
      actorUserId: req.user?.id,
      action: 'LIVE_BLOG_DELETE',
      resource: 'LiveBlog',
      resourceId: id,
      req,
    });

    return sendSuccess(res, 'Live blog and posts deleted successfully', {});
  } catch (error) {
    next(error);
  }
};

export const startLiveBlog = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = getRequestParams(req);
    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid live blog ID format');

    const blog = await LiveBlog.findById(id);
    if (!blog) throw ApiError.notFound('Live blog not found');

    blog.status = LiveBlogStatus.LIVE;
    blog.isLive = true;
    blog.startedAt = new Date();
    await blog.save();

    await logAudit({
      actorUserId: req.user?.id,
      action: 'LIVE_BLOG_START',
      resource: 'LiveBlog',
      resourceId: id,
      req,
    });

    return sendSuccess(res, 'Live blog is now LIVE', blog);
  } catch (error) {
    next(error);
  }
};

export const endLiveBlog = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = getRequestParams(req);
    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid live blog ID format');

    const blog = await LiveBlog.findById(id);
    if (!blog) throw ApiError.notFound('Live blog not found');

    blog.status = LiveBlogStatus.ENDED;
    blog.isLive = false;
    blog.endedAt = new Date();
    await blog.save();

    await logAudit({
      actorUserId: req.user?.id,
      action: 'LIVE_BLOG_END',
      resource: 'LiveBlog',
      resourceId: id,
      req,
    });

    return sendSuccess(res, 'Live blog has ended', blog);
  } catch (error) {
    next(error);
  }
};

export const getLiveBlogPosts = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id, sort } = getRequestParams(req);

    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid live blog ID format');

    const blog = await LiveBlog.findById(id);
    if (!blog) throw ApiError.notFound('Live blog not found');

    if (!req.user && blog.status !== LiveBlogStatus.LIVE && blog.status !== LiveBlogStatus.ENDED) {
      throw ApiError.notFound('Live blog not found');
    }

    const { limit, skip, getMeta } = parsePagination(req);
    const sortOrder: Record<string, 1 | -1> = sort === 'oldest' ? { isPinned: -1, publishedAt: 1 } : { isPinned: -1, publishedAt: -1 };

    const [posts, total] = await Promise.all([
      LiveBlogPost.find({ liveBlog: id })
        .sort(sortOrder)
        .skip(skip)
        .limit(limit)
        .populate('media')
        .populate('video')
        .populate('author', 'firstName lastName displayName avatar'),
      LiveBlogPost.countDocuments({ liveBlog: id }),
    ]);

    return sendPaginated(res, 'Live blog updates retrieved', posts, getMeta(total));
  } catch (error) {
    next(error);
  }
};

export const createLiveBlogPost = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id, title, content, media, video, isPinned } = getRequestParams(req);
    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid live blog ID format');

    const blog = await LiveBlog.findById(id);
    if (!blog) throw ApiError.notFound('Live blog not found');

    const authorId = req.user?.id;

    const post = await LiveBlogPost.create({
      liveBlog: id,
      title,
      content,
      media: media || [],
      video: video && isValidObjectId(video) ? video : undefined,
      author: authorId,
      isPinned: !!isPinned,
      publishedAt: new Date(),
    });

    await logAudit({
      actorUserId: authorId,
      action: 'LIVE_BLOG_POST_CREATE',
      resource: 'LiveBlogPost',
      resourceId: post._id.toString(),
      req,
      details: { liveBlogId: id },
    });

    const populated = await LiveBlogPost.findById(post._id)
      .populate('media')
      .populate('video')
      .populate('author', 'firstName lastName displayName avatar');

    return sendSuccess(res, 'Live blog post created', populated, 201);
  } catch (error) {
    next(error);
  }
};

export const updateLiveBlogPost = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id, postId, title, content, media, video, isPinned } = getRequestParams(req);
    if (!isValidObjectId(id) || !isValidObjectId(postId)) throw ApiError.badRequest('Invalid ID format');

    const post = await LiveBlogPost.findOne({ _id: postId, liveBlog: id });
    if (!post) throw ApiError.notFound('Live blog post not found');

    if (title !== undefined) post.title = title;
    if (content !== undefined) post.content = content;
    if (media !== undefined) post.media = media;
    if (video !== undefined) post.video = video;
    if (isPinned !== undefined) post.isPinned = isPinned;

    await post.save();

    await logAudit({
      actorUserId: req.user?.id,
      action: 'LIVE_BLOG_POST_UPDATE',
      resource: 'LiveBlogPost',
      resourceId: postId,
      req,
    });

    return sendSuccess(res, 'Live blog post updated', post);
  } catch (error) {
    next(error);
  }
};

export const deleteLiveBlogPost = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id, postId } = getRequestParams(req);
    if (!isValidObjectId(id) || !isValidObjectId(postId)) throw ApiError.badRequest('Invalid ID format');

    await LiveBlogPost.findOneAndDelete({ _id: postId, liveBlog: id });

    await logAudit({
      actorUserId: req.user?.id,
      action: 'LIVE_BLOG_POST_DELETE',
      resource: 'LiveBlogPost',
      resourceId: postId,
      req,
    });

    return sendSuccess(res, 'Live blog post deleted', {});
  } catch (error) {
    next(error);
  }
};

export const pinLiveBlogPost = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id, postId } = getRequestParams(req);
    if (!isValidObjectId(id) || !isValidObjectId(postId)) throw ApiError.badRequest('Invalid ID format');

    const post = await LiveBlogPost.findOneAndUpdate(
      { _id: postId, liveBlog: id },
      { isPinned: true },
      { new: true },
    );

    if (!post) throw ApiError.notFound('Live blog post not found');

    return sendSuccess(res, 'Live blog post pinned', post);
  } catch (error) {
    next(error);
  }
};

export const unpinLiveBlogPost = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id, postId } = getRequestParams(req);
    if (!isValidObjectId(id) || !isValidObjectId(postId)) throw ApiError.badRequest('Invalid ID format');

    const post = await LiveBlogPost.findOneAndUpdate(
      { _id: postId, liveBlog: id },
      { isPinned: false },
      { new: true },
    );

    if (!post) throw ApiError.notFound('Live blog post not found');

    return sendSuccess(res, 'Live blog post unpinned', post);
  } catch (error) {
    next(error);
  }
};
