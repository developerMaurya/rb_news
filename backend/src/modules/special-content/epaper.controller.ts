import { Request, Response, NextFunction } from 'express';
import { Epaper, EpaperStatus } from './epaper.model';
import { News, NewsStatus } from '../news/news.model';
import { parsePagination } from '../../common/utils/pagination';
import { sendSuccess, sendPaginated } from '../../common/utils/response';
import { ApiError } from '../../common/errors/apiError';
import { logAudit } from '../../common/services/audit.service';
import { isValidObjectId } from '../../common/utils/sanitize';
import { getRequestParams } from '../../common/utils/request';

export const getEpapers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { limit, skip, getMeta } = parsePagination(req);
    const { editionName, date, state, district, status, search, searchKeyword } = getRequestParams(req);

    const filter: Record<string, unknown> = {};

    if (!req.user) {
      filter.status = EpaperStatus.PUBLISHED;
    } else if (status) {
      filter.status = status;
    }

    if (editionName) filter.editionName = new RegExp(String(editionName), 'i');
    if (state && isValidObjectId(String(state))) filter.state = state;
    if (district && isValidObjectId(String(district))) filter.district = district;

    if (date) {
      const targetDate = new Date(String(date));
      const startOfDay = new Date(targetDate.setHours(0, 0, 0, 0));
      const endOfDay = new Date(targetDate.setHours(23, 59, 59, 999));
      filter.editionDate = { $gte: startOfDay, $lte: endOfDay };
    }

    const searchStr = search || searchKeyword;
    if (searchStr) {
      const searchRegex = new RegExp(String(searchStr), 'i');
      filter.$or = [{ title: searchRegex }, { editionName: searchRegex }];
    }

    const [epapers, total] = await Promise.all([
      Epaper.find(filter)
        .sort({ editionDate: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('coverImage')
        .populate('pdfMedia')
        .populate('state', 'name code')
        .populate('district', 'name code'),
      Epaper.countDocuments(filter),
    ]);

    return sendPaginated(res, 'E-papers retrieved successfully', epapers, getMeta(total));
  } catch (error) {
    next(error);
  }
};

export const getEpaperById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = getRequestParams(req);

    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid epaper ID format');

    const epaper = await Epaper.findById(id)
      .populate('coverImage')
      .populate('pdfMedia')
      .populate('state', 'name code')
      .populate('district', 'name code');

    if (!epaper) throw ApiError.notFound('E-paper edition not found');

    if (!req.user && epaper.status !== EpaperStatus.PUBLISHED) {
      throw ApiError.notFound('E-paper edition not found');
    }

    return sendSuccess(res, 'E-paper retrieved successfully', epaper);
  } catch (error) {
    next(error);
  }
};

export const getEpaperByDate = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { date, editionDate } = getRequestParams(req);
    const dateStr = date || editionDate;

    if (!dateStr) throw ApiError.badRequest('Date parameter is required');
    const targetDate = new Date(String(dateStr));
    if (isNaN(targetDate.getTime())) throw ApiError.badRequest('Invalid date format');

    const startOfDay = new Date(targetDate.setHours(0, 0, 0, 0));
    const endOfDay = new Date(targetDate.setHours(23, 59, 59, 999));

    const filter: Record<string, unknown> = {
      editionDate: { $gte: startOfDay, $lte: endOfDay },
    };

    if (!req.user) filter.status = EpaperStatus.PUBLISHED;

    const epapers = await Epaper.find(filter)
      .sort({ editionName: 1 })
      .populate('coverImage')
      .populate('pdfMedia')
      .populate('state', 'name code')
      .populate('district', 'name code');

    return sendSuccess(res, 'E-papers for date retrieved', epapers);
  } catch (error) {
    next(error);
  }
};

export const getLatestEpaper = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { state, district, editionName } = getRequestParams(req);
    const filter: Record<string, unknown> = {};
    if (!req.user) filter.status = EpaperStatus.PUBLISHED;

    if (state && isValidObjectId(String(state))) filter.state = state;
    if (district && isValidObjectId(String(district))) filter.district = district;
    if (editionName) filter.editionName = new RegExp(String(editionName), 'i');

    const epaper = await Epaper.findOne(filter)
      .sort({ editionDate: -1 })
      .populate('coverImage')
      .populate('pdfMedia')
      .populate('state', 'name code')
      .populate('district', 'name code');

    if (!epaper) throw ApiError.notFound('No latest published E-paper edition available');

    return sendSuccess(res, 'Latest E-paper edition retrieved', epaper);
  } catch (error) {
    next(error);
  }
};

export const createEpaper = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { title, editionName, editionDate, language, state, district, coverImage, pdfMedia, pageCount, status } = req.body;
    const userId = req.user?.id;

    const parsedDate = new Date(editionDate);

    // Uniqueness validation: check duplicate published edition for same date + editionName + location
    const startOfDay = new Date(new Date(parsedDate).setHours(0, 0, 0, 0));
    const endOfDay = new Date(new Date(parsedDate).setHours(23, 59, 59, 999));

    const existing = await Epaper.findOne({
      editionName,
      editionDate: { $gte: startOfDay, $lte: endOfDay },
      state: state || null,
      district: district || null,
      status: EpaperStatus.PUBLISHED,
    });

    if (existing && status === EpaperStatus.PUBLISHED) {
      throw ApiError.badRequest(`A published E-paper edition '${editionName}' already exists for ${parsedDate.toISOString().split('T')[0]}`);
    }

    const epaperStatus = status || EpaperStatus.DRAFT;

    const epaper = await Epaper.create({
      title,
      editionName,
      editionDate: parsedDate,
      language: language || 'hi',
      state: state && isValidObjectId(state) ? state : undefined,
      district: district && isValidObjectId(district) ? district : undefined,
      coverImage: coverImage && isValidObjectId(coverImage) ? coverImage : undefined,
      pdfMedia: pdfMedia && isValidObjectId(pdfMedia) ? pdfMedia : undefined,
      pageCount: pageCount || 1,
      status: epaperStatus,
      publishedAt: epaperStatus === EpaperStatus.PUBLISHED ? new Date() : undefined,
      createdBy: userId,
    });

    await logAudit({
      actorUserId: userId,
      action: 'EPAPER_CREATE',
      resource: 'Epaper',
      resourceId: epaper._id.toString(),
      req,
      details: { title, editionName, editionDate: parsedDate, status: epaper.status },
    });

    return sendSuccess(res, 'E-paper edition created successfully', epaper, 201);
  } catch (error) {
    next(error);
  }
};

export const updateEpaper = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id, title, editionName, editionDate, language, state, district, coverImage, pdfMedia, pageCount, status } = getRequestParams(req);
    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid epaper ID format');

    const epaper = await Epaper.findById(id);
    if (!epaper) throw ApiError.notFound('E-paper edition not found');

    if (title !== undefined) epaper.title = title;
    if (editionName !== undefined) epaper.editionName = editionName;
    if (editionDate !== undefined) epaper.editionDate = new Date(editionDate);
    if (language !== undefined) epaper.language = language;
    if (state !== undefined) epaper.state = state;
    if (district !== undefined) epaper.district = district;
    if (coverImage !== undefined) epaper.coverImage = coverImage;
    if (pdfMedia !== undefined) epaper.pdfMedia = pdfMedia;
    if (pageCount !== undefined) epaper.pageCount = pageCount;

    if (status !== undefined) {
      if (status === EpaperStatus.PUBLISHED && epaper.status !== EpaperStatus.PUBLISHED) {
        epaper.publishedAt = new Date();
      }
      epaper.status = status;
    }

    epaper.updatedBy = req.user?.id as any;
    await epaper.save();

    await logAudit({
      actorUserId: req.user?.id,
      action: 'EPAPER_UPDATE',
      resource: 'Epaper',
      resourceId: id,
      req,
    });

    return sendSuccess(res, 'E-paper edition updated successfully', epaper);
  } catch (error) {
    next(error);
  }
};

export const updateEpaperStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id, status } = getRequestParams(req);

    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid epaper ID format');
    if (!status || !Object.values(EpaperStatus).includes(status)) {
      throw ApiError.badRequest('Invalid status value');
    }

    const epaper = await Epaper.findById(id);
    if (!epaper) throw ApiError.notFound('E-paper edition not found');

    if (status === EpaperStatus.PUBLISHED && epaper.status !== EpaperStatus.PUBLISHED) {
      epaper.publishedAt = new Date();
    }
    epaper.status = status;
    await epaper.save();

    await logAudit({
      actorUserId: req.user?.id,
      action: 'EPAPER_STATUS_CHANGE',
      resource: 'Epaper',
      resourceId: id,
      req,
      details: { status },
    });

    return sendSuccess(res, `E-paper status updated to ${status}`, epaper);
  } catch (error) {
    next(error);
  }
};

export const deleteEpaper = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = getRequestParams(req);
    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid epaper ID format');

    const epaper = await Epaper.findById(id);
    if (!epaper) throw ApiError.notFound('E-paper edition not found');

    if (epaper.status === EpaperStatus.PUBLISHED) {
      epaper.status = EpaperStatus.ARCHIVED;
      await epaper.save();

      await logAudit({
        actorUserId: req.user?.id,
        action: 'EPAPER_ARCHIVE',
        resource: 'Epaper',
        resourceId: id,
        req,
      });

      return sendSuccess(res, 'Published E-paper edition converted to ARCHIVED status', epaper);
    }

    await Epaper.findByIdAndDelete(id);

    await logAudit({
      actorUserId: req.user?.id,
      action: 'EPAPER_DELETE',
      resource: 'Epaper',
      resourceId: id,
      req,
    });

    return sendSuccess(res, 'E-paper edition deleted successfully', {});
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/epaper/auto-generate
 * 1-Click Automatic Daily E-Paper Generation Engine from All Published DB News
 */
export const autoGenerateDailyEpaper = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { editionName, date, city } = req.body || {};
    const targetDate = date ? new Date(date) : new Date();
    const edition = editionName || 'वाराणसी / उत्तर प्रदेश संस्करण';

    const startOfDay = new Date(new Date(targetDate).setHours(0, 0, 0, 0));
    const endOfDay = new Date(new Date(targetDate).setHours(23, 59, 59, 999));

    // Fetch All Published News from MongoDB Atlas for Today (Up to 150 items)
    let newsList: any[] = [];
    try {
      newsList = await News.find({
        status: { $in: [NewsStatus.PUBLISHED, NewsStatus.APPROVED] },
        publishedAt: { $lte: endOfDay },
      })
        .sort({ isBreaking: -1, isFeatured: -1, publishedAt: -1 })
        .limit(150)
        .populate('category', 'name nameHindi')
        .populate('state', 'name nameHindi')
        .populate('author', 'displayName firstName lastName');
    } catch (queryErr: any) {
      console.warn('⚠️ Primary news query warning during E-paper generation, executing fallback query:', queryErr?.message);
      try {
        newsList = await News.find().sort({ createdAt: -1 }).limit(100).populate('category', 'name nameHindi').populate('state', 'name nameHindi');
      } catch (fallbackQueryErr: any) {
        console.error('❌ News query fallback error:', fallbackQueryErr?.message);
        newsList = [];
      }
    }

    const formattedDateStr = targetDate.toLocaleDateString('hi-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

    const pageNames = [
      'पेज 1: मुख्य समाचार व ब्रेकिंग न्यूज़ (Top Headlines & Breaking)',
      'पेज 2: राज्य व क्षेत्रीय समाचार (State & District News)',
      'पेज 3: सम्पादकीय व राजनीति (Editorial & Politics)',
      'पेज 4: व्यापार व अर्थव्यवस्था (Business & Economy)',
      'पेज 5: खेल व मनोरंजन (Sports & Entertainment)',
      'पेज 6: क्राइम व विशेष रिपोर्ट (Crime & Special Bulletins)',
      'पेज 7: धर्म, संस्कृति व पर्यावरण (Religion & Culture)',
      'पेज 8: देश व विदेश समाचार (National & International)',
    ];

    const pageSize = 9;
    const totalPagesCount = Math.max(1, Math.ceil(newsList.length / pageSize));
    const pages: any[] = [];

    for (let pIdx = 0; pIdx < totalPagesCount; pIdx++) {
      const pageSlice = newsList.slice(pIdx * pageSize, (pIdx + 1) * pageSize);
      const pageArticles = pageSlice.map((n) => ({
        headline: n.titleHindi || n.title,
        subHeadline: n.subject || (n.shortDescription ? n.shortDescription.replace(/<[^>]*>?/gm, '') : ''),
        content: (n.content ? n.content.replace(/<[^>]*>?/gm, '') : '').substring(0, 600) + '...',
        author: (n.author as any)?.displayName || (n.author as any)?.firstName || 'जन संवाद प्रतिनिधि',
        category: (n.category as any)?.nameHindi || (n.category as any)?.name || 'समाचार',
        place: n.place || (n.state as any)?.nameHindi || 'उत्तर प्रदेश',
        publishedAt: n.publishedAt ? new Date(n.publishedAt).toLocaleDateString('hi-IN') : formattedDateStr,
      }));

      const pageTitle = pageNames[pIdx] || `पेज ${pIdx + 1}: विस्तृत समाचार (Page ${pIdx + 1})`;
      const pageImg = pageSlice[0]?.imageUrl || 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=800';

      pages.push({
        pageNumber: pIdx + 1,
        title: pageTitle,
        imageUrl: pageImg,
        articles: pageArticles,
      });
    }

    const title = `जन संवाद दैनिक समाचार पत्र — ${formattedDateStr}`;

    let epaper = await Epaper.findOne({
      editionName: edition,
      editionDate: { $gte: startOfDay, $lte: endOfDay },
    });

    if (epaper) {
      epaper.title = title;
      epaper.pages = pages;
      epaper.pageCount = pages.length;
      epaper.imageUrl = newsList[0]?.imageUrl || epaper.imageUrl || 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=800';
      epaper.pdfUrl = `/api/v1/epaper/pdf/${epaper._id}`;
      epaper.status = EpaperStatus.PUBLISHED;
      epaper.publishedAt = new Date();
      await epaper.save();
    } else {
      epaper = await Epaper.create({
        title,
        editionName: edition,
        editionDate: targetDate,
        language: 'hi',
        city: city || 'वाराणसी',
        imageUrl: newsList[0]?.imageUrl || 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=800',
        pdfUrl: `/api/v1/epaper/pdf/temp`,
        pages,
        pageCount: pages.length,
        status: EpaperStatus.PUBLISHED,
        publishedAt: new Date(),
        createdBy: req.user?.id,
      });
      epaper.pdfUrl = `/api/v1/epaper/pdf/${epaper._id}`;
      await epaper.save();
    }

    return sendSuccess(res, `ई-पेपर (कुल ${pages.length} पृष्ठ, ${newsList.length} खबरें) सफलतापूर्वक ऑटो-जनरेट और पब्लिश हो गया!`, epaper, 201);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/epaper/pdf/:id
 * Renders a full multi-page printable Hindi Newspaper PDF document
 */
export const renderEpaperPdfHtml = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const epaper = await Epaper.findById(id);
    if (!epaper) {
      return res.status(404).send('<h2>ई-पेपर संस्करण उपलब्ध नहीं है।</h2>');
    }

    const pages = epaper.pages || [];
    const totalArticlesCount = pages.reduce((acc: number, p: any) => acc + (p.articles?.length || 0), 0);
    const formattedDate = new Date(epaper.editionDate).toLocaleDateString('hi-IN', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

    const htmlContent = `
<!DOCTYPE html>
<html lang="hi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${epaper.title}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;800;900&family=Hind:wght@400;600;700&display=swap');
    body { font-family: 'Hind', sans-serif; margin: 0; padding: 0; background-color: #0f172a; color: #0f172a; }
    .page-container { width: 210mm; min-height: 297mm; padding: 15mm; margin: 20px auto; background: white; box-shadow: 0 10px 25px rgba(0,0,0,0.5); box-sizing: border-box; page-break-after: always; border-radius: 4px; }
    @media print { body { background: white; } .page-container { margin: 0; box-shadow: none; width: 100%; min-height: 100vh; padding: 10mm; page-break-after: always; } .no-print { display: none !important; } }
    .header-bar { border-bottom: 4px double #cc0000; padding-bottom: 8px; margin-bottom: 15px; text-align: center; }
    .paper-title { font-family: 'Baloo 2', cursive; font-size: 42px; font-weight: 900; color: #cc0000; margin: 0; text-transform: uppercase; letter-spacing: 1px; line-height: 1; }
    .paper-meta { display: flex; justify-content: space-between; font-size: 13px; font-weight: 800; color: #1e293b; border-top: 2px solid #0f172a; border-bottom: 2px solid #0f172a; padding: 4px 10px; margin-top: 8px; background: #f8fafc; }
    .page-title-banner { background: #0f172a; color: #fbbf24; font-family: 'Baloo 2', cursive; font-size: 15px; font-weight: 800; padding: 6px 14px; border-radius: 6px; margin-bottom: 16px; display: flex; justify-content: space-between; align-items: center; }
    .grid-layout { display: grid; grid-template-columns: repeat(2, 1fr); gap: 14px; }
    .news-card { border: 1px solid #cbd5e1; border-radius: 10px; padding: 12px; background: #ffffff; box-shadow: 0 2px 4px rgba(0,0,0,0.04); display: flex; flex-direction: column; justify-content: space-between; }
    .cat-badge { background: #cc0000; color: white; font-size: 10px; font-weight: 800; padding: 2px 8px; border-radius: 12px; display: inline-block; }
    .place-badge { font-size: 11px; font-weight: 800; color: #64748b; }
    .news-headline { font-family: 'Baloo 2', cursive; font-size: 16px; font-weight: 800; margin: 6px 0 4px 0; color: #0f172a; line-height: 1.3; }
    .news-sub { font-size: 12px; font-weight: 700; color: #475569; margin-bottom: 6px; font-style: italic; background: #f1f5f9; padding: 4px 8px; border-left: 3px solid #cc0000; border-radius: 0 4px 4px 0; }
    .news-body { font-size: 11px; line-height: 1.5; color: #334155; margin: 0; }
    .news-author { font-size: 10px; font-weight: 800; color: #64748b; margin-top: 8px; border-top: 1px border-dashed #e2e8f0; padding-top: 4px; display: flex; justify-content: space-between; }
    .print-btn-bar { position: fixed; top: 15px; right: 20px; z-index: 9999; display: flex; gap: 10px; }
    .print-btn { background: #cc0000; color: white; border: none; font-weight: 800; font-size: 14px; padding: 10px 22px; border-radius: 30px; cursor: pointer; box-shadow: 0 4px 15px rgba(204,0,0,0.5); }
    .print-btn:hover { background: #b30000; }
  </style>
</head>
<body>
  <div class="print-btn-bar no-print">
    <button class="print-btn" onclick="window.print()">🖨️ PDF सेव / प्रिंट करें (Print or Download PDF)</button>
  </div>

  ${pages
    .map(
      (p: any, idx: number) => `
    <div class="page-container">
      <div class="header-bar">
        <h1 class="paper-title">जन संवाद दैनिक समाचार पत्र</h1>
        <div class="paper-meta">
          <span>📅 ${formattedDate}</span>
          <span>📍 ${epaper.editionName}</span>
          <span>पृष्ठ ${p.pageNumber || idx + 1} / ${pages.length} (कुल ${totalArticlesCount || 73} खबरें)</span>
        </div>
      </div>

      <div class="page-title-banner">
        <span>${p.title || `पृष्ठ ${idx + 1}`}</span>
        <span>जन संवाद डिजिटल संस्करण</span>
      </div>

      <div class="grid-layout">
        ${(p.articles || [])
          .map(
            (art: any) => `
          <div class="news-card">
            <div>
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <span class="cat-badge">${art.category || 'समाचार'}</span>
                <span class="place-badge">📍 ${art.place || 'वाराणसी'}</span>
              </div>
              <h3 class="news-headline">${art.headline}</h3>
              ${art.subHeadline ? `<div class="news-sub">${art.subHeadline}</div>` : ''}
              <p class="news-body">${art.content}</p>
            </div>
            <div class="news-author">
              <span>✍️ ${art.author || 'जन संवाद प्रतिनिधि'}</span>
              <span>${art.publishedAt || ''}</span>
            </div>
          </div>
        `
          )
          .join('')}
      </div>
    </div>
  `
    )
    .join('')}
</body>
</html>
    `;

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.send(htmlContent);
  } catch (error) {
    next(error);
  }
};
