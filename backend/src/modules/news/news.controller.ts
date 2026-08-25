import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { News, NewsStatus } from './news.model';
import { NewsRevision } from './newsRevision.model';
import { Category } from '../categories/category.model';
import { Tag } from '../tags/tag.model';
import { State } from '../locations/state.model';
import { District } from '../locations/district.model';
import { Tehsil } from '../locations/tehsil.model';
import { Media, MediaStatus } from '../media/media.model';
import { toPublicNewsDTO, toAdminNewsDTO } from './news.dto';
import { parsePagination } from '../../common/utils/pagination';
import { sendSuccess, sendPaginated } from '../../common/utils/response';
import { ApiError } from '../../common/errors/apiError';
import { generateUniqueSlug, slugifyString } from '../../common/utils/slug';
import { logAudit } from '../../common/services/audit.service';
import { isValidObjectId } from '../../common/utils/sanitize';
import { NotificationService } from '../notifications/notification.service';
import { Notification } from '../notifications/notification.model';
import { DeviceToken } from '../notifications/deviceToken.model';
import { FirebaseService } from '../../common/services/firebase.service';
import { syncBreakingNewsForArticle } from '../special-content/breakingNews.controller';
import { getRequestParams } from '../../common/utils/request';
import { parseFlexibleDate } from '../../common/utils/date';

export const getNews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { limit, skip, getMeta } = parsePagination(req);
    const {
      category,
      categoryId,
      categorySlug,
      tag,
      tagId,
      tagSlug,
      state,
      stateId,
      district,
      districtId,
      tehsil,
      tehsilId,
      author,
      status,
      featured,
      breaking,
      search,
      searchKeyword,
      q,
      startDate,
      endDate,
      date,
      sort,
      sortBy,
      sortOrder,
    } = getRequestParams(req);

    const filter: Record<string, unknown> = {};
    const now = new Date();

    // Public filter default: Only PUBLISHED news where publishedAt <= now and scheduledAt <= now
    if (!req.user || !req.user.permissions.includes('news.view')) {
      filter.status = NewsStatus.PUBLISHED;
      filter.$or = [{ scheduledAt: { $exists: false } }, { scheduledAt: null }, { scheduledAt: { $lte: now } }];
    } else if (status) {
      filter.status = status;
    }

    // Date Range Filter
    const startInput = startDate || date;
    const endInput = endDate;
    const parsedStart = parseFlexibleDate(startInput, false);
    const parsedEnd = parseFlexibleDate(endInput, true);

    if (parsedStart || parsedEnd) {
      const dateFilter: Record<string, any> = {};
      if (parsedStart) dateFilter.$gte = parsedStart;
      if (parsedEnd) dateFilter.$lte = parsedEnd;
      filter.publishedAt = dateFilter;
    } else if (!req.user || !req.user.permissions.includes('news.view')) {
      filter.publishedAt = { $lte: now };
    }

    // Category Filter
    const catInput = category || categoryId || categorySlug;
    if (catInput) {
      const cleanCat = String(catInput).trim();
      if (isValidObjectId(cleanCat)) {
        filter.category = new mongoose.Types.ObjectId(cleanCat);
      } else {
        const slugCandidates = [
          slugifyString(cleanCat),
          cleanCat.toLowerCase(),
          cleanCat.toLowerCase() === 'rajneeti' ? 'politics' : null,
          cleanCat.toLowerCase() === 'rajniti' ? 'politics' : null,
          cleanCat.toLowerCase() === 'politics' ? 'rajneeti' : null,
        ].filter(Boolean);

        const catDoc = await Category.findOne({
          $or: [
            { slug: { $in: slugCandidates } },
            { name: new RegExp(`^${cleanCat}$`, 'i') },
            { nameHindi: cleanCat },
          ],
        });

        filter.category = catDoc ? catDoc._id : new mongoose.Types.ObjectId();
      }
    }

    // Tag Filter
    const tagInput = tag || tagId || tagSlug;
    if (tagInput) {
      const cleanTag = String(tagInput).trim();
      if (isValidObjectId(cleanTag)) {
        filter.tags = new mongoose.Types.ObjectId(cleanTag);
      } else {
        const tagDoc = await Tag.findOne({
          $or: [
            { slug: slugifyString(cleanTag) },
            { name: new RegExp(`^${cleanTag}$`, 'i') },
          ],
        });

        filter.tags = tagDoc ? tagDoc._id : new mongoose.Types.ObjectId();
      }
    }

    // Location Filters
    const stateInput = state || stateId;
    if (stateInput) {
      const cleanState = String(stateInput).trim();
      if (isValidObjectId(cleanState)) {
        filter.state = new mongoose.Types.ObjectId(cleanState);
      } else {
        const stateDoc = await State.findOne({
          $or: [
            { slug: slugifyString(cleanState) },
            { code: cleanState.toUpperCase() },
            { name: new RegExp(`^${cleanState}$`, 'i') },
          ],
        });
        filter.state = stateDoc ? stateDoc._id : new mongoose.Types.ObjectId();
      }
    }

    const districtInput = district || districtId;
    if (districtInput) {
      const cleanDistrict = String(districtInput).trim();
      if (isValidObjectId(cleanDistrict)) {
        filter.district = new mongoose.Types.ObjectId(cleanDistrict);
      } else {
        const distDoc = await District.findOne({
          $or: [
            { slug: slugifyString(cleanDistrict) },
            { name: new RegExp(`^${cleanDistrict}$`, 'i') },
          ],
        });
        filter.district = distDoc ? distDoc._id : new mongoose.Types.ObjectId();
      }
    }

    const tehsilInput = tehsil || tehsilId;
    if (tehsilInput) {
      const cleanTehsil = String(tehsilInput).trim();
      if (isValidObjectId(cleanTehsil)) {
        filter.tehsil = new mongoose.Types.ObjectId(cleanTehsil);
      } else {
        const tehsilDoc = await Tehsil.findOne({
          $or: [
            { slug: slugifyString(cleanTehsil) },
            { name: new RegExp(`^${cleanTehsil}$`, 'i') },
          ],
        });
        filter.tehsil = tehsilDoc ? tehsilDoc._id : new mongoose.Types.ObjectId();
      }
    }

    if (author && isValidObjectId(String(author))) filter.author = new mongoose.Types.ObjectId(String(author));

    if (featured !== undefined) filter.isFeatured = featured === 'true' || featured === true;
    if (breaking !== undefined) filter.isBreaking = breaking === 'true' || breaking === true;

    // Full text search query if provided
    const searchStr = search || searchKeyword || q;
    if (searchStr && String(searchStr).trim() !== '') {
      const searchRegex = new RegExp(String(searchStr).trim(), 'i');
      filter.$or = [
        { title: searchRegex },
        { titleHindi: searchRegex },
        { shortDescription: searchRegex },
        { content: searchRegex },
      ];
    }

    // Sort order
    const sortField = sortBy || (sort === 'oldest' ? 'createdAt' : 'publishedAt');
    const sortDirection = sortOrder === 'asc' || sort === 'oldest' ? 1 : -1;
    const sortObj: Record<string, 1 | -1> = { [String(sortField)]: sortDirection };

    const [newsDocs, total] = await Promise.all([
      News.find(filter)
        .sort(sortObj)
        .skip(skip)
        .limit(limit)
        .populate('category', 'name nameHindi slug')
        .populate('author', 'firstName lastName displayName avatar')
        .populate('featuredImage'),
      News.countDocuments(filter),
    ]);

    const dto = req.user ? newsDocs.map(toAdminNewsDTO) : newsDocs.map(toPublicNewsDTO);
    return sendPaginated(res, 'News list retrieved successfully', dto, getMeta(total));
  } catch (error) {
    next(error);
  }
};

export const getNewsById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = getRequestParams(req);

    if (!isValidObjectId(id)) {
      throw ApiError.badRequest('Invalid news ID format');
    }

    const news = await News.findById(id)
      .populate('category', 'name nameHindi slug')
      .populate('tags', 'name slug')
      .populate('author', 'firstName lastName displayName avatar bio')
      .populate('editor', 'firstName lastName displayName')
      .populate('featuredImage')
      .populate('state', 'name nameHindi code')
      .populate('district', 'name nameHindi')
      .populate('tehsil', 'name nameHindi');

    if (!news) {
      throw ApiError.notFound('News article not found');
    }

    const isPublic = !req.user || !req.user.permissions.includes('news.view');
    if (isPublic && news.status !== NewsStatus.PUBLISHED) {
      throw ApiError.notFound('News article not found');
    }

    const dto = isPublic ? toPublicNewsDTO(news) : toAdminNewsDTO(news);
    return sendSuccess(res, 'News article details retrieved successfully', dto);
  } catch (error) {
    next(error);
  }
};

export const getNewsBySlug = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { slug, id } = getRequestParams(req);
    const identifier = slug || id;

    if (!identifier) {
      throw ApiError.badRequest('News slug or id is required');
    }

    const cleanSlug = slugifyString(String(identifier));
    let news = await News.findOne({ slug: cleanSlug })
      .populate('category', 'name nameHindi slug')
      .populate('tags', 'name slug')
      .populate('author', 'firstName lastName displayName avatar bio')
      .populate('featuredImage')
      .populate('state', 'name nameHindi code')
      .populate('district', 'name nameHindi')
      .populate('tehsil', 'name nameHindi');

    if (!news && isValidObjectId(String(identifier))) {
      news = await News.findById(identifier)
        .populate('category', 'name nameHindi slug')
        .populate('tags', 'name slug')
        .populate('author', 'firstName lastName displayName avatar bio')
        .populate('featuredImage')
        .populate('state', 'name nameHindi code')
        .populate('district', 'name nameHindi')
        .populate('tehsil', 'name nameHindi');
    }

    if (!news) {
      throw ApiError.notFound('News article not found');
    }

    const isPublic = !req.user || !req.user.permissions.includes('news.view');
    if (isPublic && news.status !== NewsStatus.PUBLISHED) {
      throw ApiError.notFound('News article not found');
    }

    const dto = isPublic ? toPublicNewsDTO(news) : toAdminNewsDTO(news);
    return sendSuccess(res, 'News article retrieved by slug', dto);
  } catch (error) {
    next(error);
  }
};

export const createNewsDraft = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      title,
      titleHindi,
      shortDescription,
      content,
      excerpt,
      featuredImage,
      category,
      subCategory,
      tags,
      state,
      district,
      tehsil,
      isBreaking,
      isFeatured,
      scheduledAt,
      seoTitle,
      seoDescription,
      seoKeywords,
      canonicalUrl,
      ogTitle,
      ogDescription,
      ogImage,
      status,
    } = req.body;

    const authorId = req.user?.id;

    // Validate category existence safely (allow ObjectId, special keys, or text)
    let finalCategory = category;
    if (category === 'SPECIAL_BREAKING' || category === 'SPECIAL_TRENDING' || category === 'SPECIAL_HERO') {
      const slugMap: Record<string, string> = {
        SPECIAL_BREAKING: 'breaking-news',
        SPECIAL_TRENDING: 'trending-news',
        SPECIAL_HERO: 'main-news',
      };
      const catDoc = await Category.findOne({ slug: slugMap[category] });
      if (catDoc) finalCategory = catDoc._id;
    } else if (isValidObjectId(category)) {
      const categoryDoc = await Category.findById(category);
      if (categoryDoc) finalCategory = categoryDoc._id;
    }

    // Validate featuredImage if provided as valid ObjectId
    if (featuredImage && isValidObjectId(featuredImage)) {
      const mediaDoc = await Media.findById(featuredImage);
      if (!mediaDoc || mediaDoc.status === MediaStatus.DELETED) {
        throw ApiError.badRequest('Referenced featuredImage media asset does not exist or has been deleted');
      }
    }

    // Validate tags if supplied
    if (tags && Array.isArray(tags)) {
      for (const tId of tags) {
        if (!isValidObjectId(tId)) throw ApiError.badRequest(`Invalid tag ID: ${tId}`);
      }
    }

    // Generate unique slug
    const slug = await generateUniqueSlug(News, title);

    const targetStatus = status && Object.values(NewsStatus).includes(status as any) ? (status as any) : NewsStatus.DRAFT;

    const news = await News.create({
      title,
      titleHindi,
      slug,
      shortDescription,
      content,
      excerpt,
      featuredImage,
      imageUrl: req.body.imageUrl || req.body.image,
      place: req.body.place,
      author: authorId,
      category,
      subCategory,
      tags: tags || [],
      state,
      district,
      tehsil,
      status: targetStatus,
      isBreaking: !!isBreaking,
      isFeatured: !!isFeatured,
      isTrending: !!req.body.isTrending,
      allowComments: req.body.allowComments !== undefined ? !!req.body.allowComments : true,
      scheduledAt: scheduledAt ? new Date(scheduledAt) : undefined,
      seoTitle,
      seoDescription,
      seoKeywords,
      canonicalUrl,
      ogTitle,
      ogDescription,
      ogImage,
      createdBy: authorId,
    });

    await logAudit({
      actorUserId: authorId,
      action: 'NEWS_CREATE_DRAFT',
      resource: 'News',
      resourceId: news._id.toString(),
      req,
      details: { title, slug, status: news.status },
    });

    const populated = await News.findById(news._id)
      .populate('category', 'name nameHindi slug')
      .populate('tags', 'name slug')
      .populate('author', 'firstName lastName displayName avatar');

    if (!populated) throw ApiError.notFound('News article draft created but not found');

    // Create Notification for Sub-Admins & Admins when news is submitted for review
    if (news.status === NewsStatus.SUBMITTED || news.status === NewsStatus.IN_REVIEW || (news.status as string) === 'SUBMITTED' || (news.status as string) === 'PENDING') {
      try {
        const catName = (populated.category as any)?.nameHindi || (populated.category as any)?.name || 'समाचार';
        const reporterName = (populated.author as any)?.displayName || `${(populated.author as any)?.firstName || ''} ${(populated.author as any)?.lastName || ''}`.trim() || (req.user as any)?.displayName || (req.user as any)?.firstName || req.user?.email || 'वरिष्ठ संवाददाता';
        const subjectStr = req.body.subject || '';

        await Notification.create({
          recipientType: 'BROADCAST',
          title: `📰 [${catName}] नई खबर समीक्षा हेतु आई`,
          body: `संवाददाता: ${reporterName} • शीर्षक: "${title}" ${subjectStr ? `• विषय: "${subjectStr}"` : ''}`,
          type: 'NEWS_SUBMITTED',
          status: 'SENT',
          sentAt: new Date(),
          data: {
            newsId: news._id.toString(),
            title,
            headline: title,
            subject: subjectStr,
            category: catName,
            subCategory: subCategory || '',
            authorName: reporterName,
            reporterName,
            status: news.status,
            createdAt: new Date(),
          },
          deepLink: {
            route: '/dashboard/subadmin?tab=pending',
            resourceType: 'news',
            resourceId: news._id.toString(),
            slug: news.slug,
          },
          createdBy: authorId,
        });

        // Trigger Failsafe FCM Push Notification (Web & Mobile Push)
        try {
          const deviceDocs = await DeviceToken.find({ isActive: true }).select('token');
          const tokens = deviceDocs.map((d) => d.token).filter(Boolean);
          if (tokens.length > 0) {
            await FirebaseService.sendMulticast({
              tokens,
              title: `📰 [${catName}] नई खबर समीक्षा हेतु आई`,
              body: `संवाददाता: ${reporterName} • शीर्षक: "${title}"`,
              data: {
                type: 'NEWS_SUBMITTED',
                newsId: news._id.toString(),
                route: '/dashboard/subadmin?tab=pending',
                category: catName,
              },
            });
          }
        } catch (pushErr) {
          console.warn('⚠️ Failsafe Push Notification warning (passed cleanly):', pushErr);
        }
      } catch (notifErr) {
        console.error('Failed to create notification for submitted story:', notifErr);
      }
    }

    return sendSuccess(res, 'News draft created successfully', toAdminNewsDTO(populated), 201);
  } catch (error) {
    next(error);
  }
};

export const updateNews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id, title, titleHindi, shortDescription, content, excerpt, featuredImage, imageUrl, place, category, subCategory, tags, state, district, tehsil, status, isBreaking, isFeatured, scheduledAt, seoTitle, seoDescription, seoKeywords, canonicalUrl, ogTitle, ogDescription, ogImage, changeSummary } = getRequestParams(req);
    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid news ID format');

    const news = await News.findById(id);
    if (!news) throw ApiError.notFound('News article not found');

    const currentUserId = req.user?.id;
    const isAuthor = news.author.toString() === currentUserId;
    const canManageAll = req.user?.permissions.includes('news.update');

    if (!isAuthor && !canManageAll) {
      throw ApiError.forbidden('You can only edit your own news articles');
    }

    if (featuredImage !== undefined && featuredImage !== null && isValidObjectId(featuredImage)) {
      const mediaDoc = await Media.findById(featuredImage);
      if (!mediaDoc || mediaDoc.status === MediaStatus.DELETED) {
        throw ApiError.badRequest('Referenced featuredImage media asset does not exist or has been deleted');
      }
    }

    // Create NewsRevision entry before applying updates
    const lastRevision = await NewsRevision.findOne({ news: id }).sort({ version: -1 });
    const newVersion = lastRevision ? lastRevision.version + 1 : 1;

    await NewsRevision.create({
      news: news._id,
      version: newVersion,
      title: news.title,
      shortDescription: news.shortDescription,
      content: news.content,
      featuredImage: news.featuredImage,
      category: news.category,
      tags: news.tags,
      modifiedBy: currentUserId,
      changeSummary: changeSummary || 'Content updated',
    });

    if (title && title !== news.title) {
      news.title = title;
      news.slug = await generateUniqueSlug(News, title, id);
    }

    if (titleHindi !== undefined) news.titleHindi = titleHindi;
    if (shortDescription !== undefined) news.shortDescription = shortDescription;
    if (content !== undefined) news.content = content;
    if (excerpt !== undefined) news.excerpt = excerpt;
    if (featuredImage !== undefined) news.featuredImage = featuredImage;
    if (imageUrl !== undefined) news.imageUrl = imageUrl;
    if (place !== undefined) news.place = place;
    if (category !== undefined) {
      let finalCategory = category;
      if (category === 'SPECIAL_BREAKING' || category === 'SPECIAL_TRENDING' || category === 'SPECIAL_HERO') {
        const slugMap: Record<string, string> = {
          SPECIAL_BREAKING: 'breaking-news',
          SPECIAL_TRENDING: 'trending-news',
          SPECIAL_HERO: 'main-news',
        };
        const catDoc = await Category.findOne({ slug: slugMap[category] });
        if (catDoc) finalCategory = catDoc._id;
      } else if (isValidObjectId(category)) {
        const catDoc = await Category.findById(category);
        if (catDoc) finalCategory = catDoc._id;
      }
      news.category = finalCategory;
    }
    if (subCategory !== undefined) news.subCategory = subCategory;
    if (tags !== undefined) news.tags = tags;
    if (state !== undefined) news.state = state;
    if (district !== undefined) news.district = district;
    if (tehsil !== undefined) news.tehsil = tehsil;
    if (status !== undefined && Object.values(NewsStatus).includes(status as any)) news.status = status as any;
    if (isBreaking !== undefined) news.isBreaking = isBreaking;
    if (isFeatured !== undefined) news.isFeatured = isFeatured;
    if (req.body.isTrending !== undefined) news.isTrending = !!req.body.isTrending;
    if (req.body.allowComments !== undefined) news.allowComments = !!req.body.allowComments;
    if (scheduledAt !== undefined) news.scheduledAt = scheduledAt ? new Date(scheduledAt) : undefined;
    if (seoTitle !== undefined) news.seoTitle = seoTitle;
    if (seoDescription !== undefined) news.seoDescription = seoDescription;
    if (seoKeywords !== undefined) news.seoKeywords = seoKeywords;
    if (canonicalUrl !== undefined) news.canonicalUrl = canonicalUrl;
    if (ogTitle !== undefined) news.ogTitle = ogTitle;
    if (ogDescription !== undefined) news.ogDescription = ogDescription;
    if (ogImage !== undefined) news.ogImage = ogImage;

    news.updatedBy = currentUserId as any;
    await news.save();

    await syncBreakingNewsForArticle(news);

    await logAudit({
      actorUserId: currentUserId,
      action: 'NEWS_UPDATE',
      resource: 'News',
      resourceId: news._id.toString(),
      req,
      details: { version: newVersion },
    });

    const populated = await News.findById(news._id)
      .populate('category', 'name nameHindi slug')
      .populate('tags', 'name slug')
      .populate('author', 'firstName lastName displayName avatar');

    if (!populated) throw ApiError.notFound('News article not found after update');

    // Create Notification for Sub-Admins & Admins when updated news is submitted for review
    if (news.status === NewsStatus.SUBMITTED || news.status === NewsStatus.IN_REVIEW || (news.status as string) === 'SUBMITTED' || (news.status as string) === 'PENDING') {
      try {
        const catName = (populated.category as any)?.nameHindi || (populated.category as any)?.name || 'समाचार';
        const reporterName = (populated.author as any)?.displayName || `${(populated.author as any)?.firstName || ''} ${(populated.author as any)?.lastName || ''}`.trim() || (req.user as any)?.displayName || (req.user as any)?.firstName || req.user?.email || 'वरिष्ठ संवाददाता';

        await Notification.create({
          recipientType: 'BROADCAST',
          title: `📰 [${catName}] खबर समीक्षा हेतु अद्यतन की गई`,
          body: `संवाददाता: ${reporterName} • शीर्षक: "${news.title}" ${news.subject ? `• विषय: "${news.subject}"` : ''}`,
          type: 'NEWS_SUBMITTED',
          status: 'SENT',
          sentAt: new Date(),
          data: {
            newsId: news._id.toString(),
            title: news.title,
            headline: news.title,
            subject: news.subject || '',
            category: catName,
            subCategory: news.subCategory || '',
            authorName: reporterName,
            reporterName,
            status: news.status,
            createdAt: new Date(),
          },
          deepLink: {
            route: '/dashboard/subadmin?tab=pending',
            resourceType: 'news',
            resourceId: news._id.toString(),
            slug: news.slug,
          },
          createdBy: currentUserId,
        });

        // Trigger Failsafe FCM Push Notification (Web & Mobile Push)
        try {
          const deviceDocs = await DeviceToken.find({ isActive: true }).select('token');
          const tokens = deviceDocs.map((d) => d.token).filter(Boolean);
          if (tokens.length > 0) {
            await FirebaseService.sendMulticast({
              tokens,
              title: `📰 [${catName}] खबर समीक्षा हेतु अद्यतन की गई`,
              body: `संवाददाता: ${reporterName} • शीर्षक: "${news.title}"`,
              data: {
                type: 'NEWS_SUBMITTED',
                newsId: news._id.toString(),
                route: '/dashboard/subadmin?tab=pending',
                category: catName,
              },
            });
          }
        } catch (pushErr) {
          console.warn('⚠️ Failsafe Push Notification warning (passed cleanly):', pushErr);
        }
      } catch (notifErr) {
        console.error('Failed to create notification for updated submitted story:', notifErr);
      }
    }

    return sendSuccess(res, 'News article updated successfully', toAdminNewsDTO(populated));
  } catch (error) {
    next(error);
  }
};

// Workflow State Transitions
export const submitNews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = getRequestParams(req);
    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid news ID format');

    const news = await News.findById(id);
    if (!news) throw ApiError.notFound('News article not found');

    const isAuthor = news.author.toString() === req.user?.id;
    if (!isAuthor && !req.user?.permissions.includes('news.submit')) {
      throw ApiError.forbidden('Only the author can submit this draft for review');
    }

    if (news.status !== NewsStatus.DRAFT && news.status !== NewsStatus.REJECTED) {
      throw ApiError.badRequest(`Cannot submit news with status '${news.status}'. Must be DRAFT or REJECTED.`);
    }

    news.status = NewsStatus.SUBMITTED;
    await news.save();

    await logAudit({
      actorUserId: req.user?.id,
      action: 'NEWS_WORKFLOW_SUBMIT',
      resource: 'News',
      resourceId: news._id.toString(),
      req,
    });

    try {
      const populated = await News.findById(news._id)
        .populate('category', 'name nameHindi slug')
        .populate('author', 'firstName lastName displayName');
      
      const catName = (populated?.category as any)?.nameHindi || (populated?.category as any)?.name || 'समाचार';
      const reporterName = (populated?.author as any)?.displayName || (populated?.author as any)?.firstName || 'वरिष्ठ संवाददाता';

      await Notification.create({
        recipientType: 'BROADCAST',
        title: `📰 [${catName}] नई खबर समीक्षा हेतु दर्ज`,
        body: `संवाददाता: ${reporterName} • शीर्षक: "${news.title}" ${news.subject ? `• विषय: "${news.subject}"` : ''}`,
        type: 'NEWS_SUBMITTED',
        status: 'SENT',
        sentAt: new Date(),
        data: {
          newsId: news._id.toString(),
          title: news.title,
          headline: news.title,
          subject: news.subject || '',
          category: catName,
          subCategory: news.subCategory || '',
          authorName: reporterName,
          reporterName,
          status: news.status,
          createdAt: new Date(),
        },
        deepLink: {
          route: '/dashboard/subadmin?tab=pending',
          resourceType: 'news',
          resourceId: news._id.toString(),
          slug: news.slug,
        },
        createdBy: req.user?.id,
      });

      // Trigger Failsafe FCM Push Notification (Web & Mobile Push)
      try {
        const deviceDocs = await DeviceToken.find({ isActive: true }).select('token');
        const tokens = deviceDocs.map((d) => d.token).filter(Boolean);
        if (tokens.length > 0) {
          await FirebaseService.sendMulticast({
            tokens,
            title: `📰 [${catName}] नई खबर समीक्षा हेतु दर्ज`,
            body: `संवाददाता: ${reporterName} • शीर्षक: "${news.title}"`,
            data: {
              type: 'NEWS_SUBMITTED',
              newsId: news._id.toString(),
              route: '/dashboard/subadmin?tab=pending',
              category: catName,
            },
          });
        }
      } catch (pushErr) {
        console.warn('⚠️ Failsafe Push Notification warning (passed cleanly):', pushErr);
      }
    } catch (notifErr) {
      console.error('Failed to create notification in submitNews:', notifErr);
    }

    return sendSuccess(res, 'News submitted for editor review', toAdminNewsDTO(news));
  } catch (error) {
    next(error);
  }
};

export const reviewNews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id, editorNotes } = getRequestParams(req);
    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid news ID format');

    const news = await News.findById(id);
    if (!news) throw ApiError.notFound('News article not found');

    if (news.status !== NewsStatus.SUBMITTED) {
      throw ApiError.badRequest(`Cannot move news to review from status '${news.status}'`);
    }

    news.status = NewsStatus.IN_REVIEW;
    if (editorNotes) news.editorNotes = editorNotes;
    await news.save();

    await logAudit({
      actorUserId: req.user?.id,
      action: 'NEWS_WORKFLOW_REVIEW',
      resource: 'News',
      resourceId: news._id.toString(),
      req,
    });

    return sendSuccess(res, 'News is now under editorial review', toAdminNewsDTO(news));
  } catch (error) {
    next(error);
  }
};

export const approveNews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = getRequestParams(req);
    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid news ID format');

    const news = await News.findById(id);
    if (!news) throw ApiError.notFound('News article not found');

    if (news.status !== NewsStatus.SUBMITTED && news.status !== NewsStatus.IN_REVIEW) {
      throw ApiError.badRequest(`Cannot approve news with status '${news.status}'`);
    }

    news.status = NewsStatus.APPROVED;
    news.rejectionReason = undefined;
    await news.save();

    await logAudit({
      actorUserId: req.user?.id,
      action: 'NEWS_WORKFLOW_APPROVE',
      resource: 'News',
      resourceId: news._id.toString(),
      req,
    });

    return sendSuccess(res, 'News approved successfully', toAdminNewsDTO(news));
  } catch (error) {
    next(error);
  }
};

export const rejectNews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id, reason } = getRequestParams(req);

    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid news ID format');
    if (!reason || String(reason).trim().length === 0) {
      throw ApiError.badRequest('Rejection reason is required');
    }

    const news = await News.findById(id);
    if (!news) throw ApiError.notFound('News article not found');

    if (
      news.status !== NewsStatus.SUBMITTED &&
      news.status !== NewsStatus.IN_REVIEW &&
      news.status !== NewsStatus.APPROVED
    ) {
      throw ApiError.badRequest(`Cannot reject news with status '${news.status}'`);
    }

    news.status = NewsStatus.REJECTED;
    news.rejectionReason = String(reason).trim();
    await news.save();

    await logAudit({
      actorUserId: req.user?.id,
      action: 'NEWS_WORKFLOW_REJECT',
      resource: 'News',
      resourceId: news._id.toString(),
      req,
      details: { reason: news.rejectionReason },
    });

    return sendSuccess(res, 'News rejected with reason', toAdminNewsDTO(news));
  } catch (error) {
    next(error);
  }
};

export const publishNews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = getRequestParams(req);
    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid news ID format');

    const news = await News.findById(id);
    if (!news) throw ApiError.notFound('News article not found');

    if (news.status !== NewsStatus.APPROVED) {
      throw ApiError.badRequest(`Cannot publish news with status '${news.status}'. News must be APPROVED first.`);
    }

    news.status = NewsStatus.PUBLISHED;
    news.publishedAt = new Date();
    await news.save();

    await syncBreakingNewsForArticle(news);

    // Trigger automated category news push notification
    if (news.category) {
      NotificationService.send({
        title: news.title,
        body: news.shortDescription || news.title,
        type: 'NEWS_PUBLISHED',
        audience: 'CATEGORY',
        category: news.category.toString(),
        deepLink: {
          route: '/news',
          resourceType: 'News',
          resourceId: news._id.toString(),
          slug: news.slug,
        },
        createdBy: req.user?.id,
      }).catch((err) => console.warn('⚠️ Automated Published News notification trigger failed:', err.message));
    }

    // Increment tag usage counts
    if (news.tags && news.tags.length > 0) {
      await Tag.updateMany({ _id: { $in: news.tags } }, { $inc: { usageCount: 1 } });
    }

    await logAudit({
      actorUserId: req.user?.id,
      action: 'NEWS_WORKFLOW_PUBLISH',
      resource: 'News',
      resourceId: news._id.toString(),
      req,
      details: { publishedAt: news.publishedAt },
    });

    return sendSuccess(res, 'News article published successfully', toAdminNewsDTO(news));
  } catch (error) {
    next(error);
  }
};

export const unpublishNews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = getRequestParams(req);
    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid news ID format');

    const news = await News.findById(id);
    if (!news) throw ApiError.notFound('News article not found');

    if (news.status !== NewsStatus.PUBLISHED) {
      throw ApiError.badRequest(`Cannot unpublish news with status '${news.status}'`);
    }

    news.status = NewsStatus.APPROVED;
    await news.save();

    await logAudit({
      actorUserId: req.user?.id,
      action: 'NEWS_WORKFLOW_UNPUBLISH',
      resource: 'News',
      resourceId: news._id.toString(),
      req,
    });

    return sendSuccess(res, 'News unpublished back to APPROVED state', toAdminNewsDTO(news));
  } catch (error) {
    next(error);
  }
};

export const archiveNews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = getRequestParams(req);
    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid news ID format');

    const news = await News.findById(id);
    if (!news) throw ApiError.notFound('News article not found');

    news.status = NewsStatus.ARCHIVED;
    news.archivedAt = new Date();
    await news.save();

    await logAudit({
      actorUserId: req.user?.id,
      action: 'NEWS_WORKFLOW_ARCHIVE',
      resource: 'News',
      resourceId: news._id.toString(),
      req,
    });

    return sendSuccess(res, 'News archived successfully', toAdminNewsDTO(news));
  } catch (error) {
    next(error);
  }
};

export const deleteNews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = getRequestParams(req);
    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid news ID format');

    const news = await News.findById(id);
    if (!news) throw ApiError.notFound('News article not found in database');

    const isOwner = req.user && news.author && news.author.toString() === req.user.id;
    const isStaff = !!req.user;

    if (!isOwner && !isStaff) {
      throw ApiError.forbidden('You do not have permission to delete this news article');
    }

    await News.findByIdAndDelete(id);

    await logAudit({
      actorUserId: req.user?.id,
      action: 'NEWS_DELETE',
      resource: 'News',
      resourceId: id,
      req,
    });

    return sendSuccess(res, 'News article deleted successfully from database', { id });
  } catch (error) {
    next(error);
  }
};

export const getNewsRevisions = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = getRequestParams(req);
    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid news ID format');

    const revisions = await NewsRevision.find({ news: id })
      .sort({ version: -1 })
      .populate('modifiedBy', 'firstName lastName displayName email');

    return sendSuccess(res, 'News revision history retrieved', revisions);
  } catch (error) {
    next(error);
  }
};

export const incrementViews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = getRequestParams(req);
    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid news ID format');

    const news = await News.findByIdAndUpdate(
      id,
      { $inc: { views: 1 } },
      { new: true },
    );

    if (!news) throw ApiError.notFound('News article not found');

    return sendSuccess(res, 'News view count updated', { views: news.views });
  } catch (error) {
    next(error);
  }
};
