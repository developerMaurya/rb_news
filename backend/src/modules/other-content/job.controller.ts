import { Request, Response, NextFunction } from 'express';
import { Job, JobStatus } from './job.model';
import { parsePagination } from '../../common/utils/pagination';
import { sendSuccess, sendPaginated } from '../../common/utils/response';
import { ApiError } from '../../common/errors/apiError';
import { generateUniqueSlug, slugifyString } from '../../common/utils/slug';
import { logAudit } from '../../common/services/audit.service';
import { isValidObjectId } from '../../common/utils/sanitize';
import { getRequestParams } from '../../common/utils/request';

export const getJobs = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { limit, skip, getMeta } = parsePagination(req);
    const { state, district, category, organization, mode, active, featured, status, search, searchKeyword } = getRequestParams(req);

    const filter: Record<string, unknown> = {};
    const now = new Date();

    if (!req.user) {
      filter.status = JobStatus.PUBLISHED;
      filter.$or = [{ expiresAt: { $exists: false } }, { expiresAt: null }, { expiresAt: { $gte: now } }];
    } else {
      if (status) filter.status = status;
      if (active === 'true' || active === true) {
        filter.status = JobStatus.PUBLISHED;
        filter.$or = [{ expiresAt: { $exists: false } }, { expiresAt: null }, { expiresAt: { $gte: now } }];
      } else if (active === 'false' || active === false) {
        filter.$or = [{ status: JobStatus.EXPIRED }, { expiresAt: { $lt: now } }];
      }
    }

    if (organization) filter.organization = new RegExp(String(organization), 'i');
    if (mode) filter.applicationMode = String(mode).toUpperCase();
    if (featured !== undefined) filter.isFeatured = featured === 'true' || featured === true;

    if (category && isValidObjectId(String(category))) filter.category = category;
    if (state && isValidObjectId(String(state))) filter.state = state;
    if (district && isValidObjectId(String(district))) filter.district = district;

    const searchStr = search || searchKeyword;
    if (searchStr) {
      const searchRegex = new RegExp(String(searchStr), 'i');
      filter.$or = [
        { title: searchRegex },
        { organization: searchRegex },
        { postName: searchRegex },
        { shortDescription: searchRegex },
      ];
    }

    const [jobs, total] = await Promise.all([
      Job.find(filter)
        .sort({ isFeatured: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('officialNotificationMedia')
        .populate('category', 'name nameHindi slug')
        .populate('state', 'name code')
        .populate('district', 'name code'),
      Job.countDocuments(filter),
    ]);

    return sendPaginated(res, 'Government jobs retrieved successfully', jobs, getMeta(total));
  } catch (error) {
    next(error);
  }
};

export const getJobById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = getRequestParams(req);

    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid job ID format');

    const job = await Job.findById(id)
      .populate('officialNotificationMedia')
      .populate('category', 'name nameHindi slug')
      .populate('state', 'name code')
      .populate('district', 'name code');

    if (!job) throw ApiError.notFound('Job posting not found');

    const now = new Date();
    if (!req.user && (job.status !== JobStatus.PUBLISHED || (job.expiresAt && job.expiresAt < now))) {
      throw ApiError.notFound('Job posting not found or expired');
    }

    return sendSuccess(res, 'Job posting retrieved successfully', job);
  } catch (error) {
    next(error);
  }
};

export const getJobBySlug = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { slug } = getRequestParams(req);

    if (!slug) throw ApiError.badRequest('Job slug is required');
    const cleanSlug = slugifyString(String(slug));

    const job = await Job.findOne({ slug: cleanSlug })
      .populate('officialNotificationMedia')
      .populate('category', 'name nameHindi slug')
      .populate('state', 'name code')
      .populate('district', 'name code');

    if (!job) throw ApiError.notFound('Job posting not found');

    const now = new Date();
    if (!req.user && (job.status !== JobStatus.PUBLISHED || (job.expiresAt && job.expiresAt < now))) {
      throw ApiError.notFound('Job posting not found or expired');
    }

    return sendSuccess(res, 'Job posting retrieved successfully', job);
  } catch (error) {
    next(error);
  }
};

export const createJob = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      title,
      organization,
      shortDescription,
      description,
      notificationNumber,
      postName,
      numberOfVacancies,
      eligibility,
      ageLimit,
      applicationFee,
      importantDates,
      salary,
      selectionProcess,
      educationalQualification,
      experience,
      applicationMode,
      officialWebsite,
      officialNotificationMedia,
      applicationUrl,
      category,
      state,
      district,
      status,
      expiresAt,
      isFeatured,
      seoTitle,
      seoDescription,
      seoKeywords,
    } = req.body;

    const userId = req.user?.id;
    const slug = await generateUniqueSlug(Job, title);

    const parsedDates: any = {};
    if (importantDates) {
      if (importantDates.startDate) parsedDates.startDate = new Date(importantDates.startDate);
      if (importantDates.lastDate) parsedDates.lastDate = new Date(importantDates.lastDate);
      if (importantDates.examDate) parsedDates.examDate = new Date(importantDates.examDate);
    }

    const jobStatus = status || JobStatus.DRAFT;

    const job = await Job.create({
      title,
      organization,
      slug,
      shortDescription,
      description,
      notificationNumber,
      postName,
      numberOfVacancies: numberOfVacancies || 0,
      eligibility,
      ageLimit,
      applicationFee,
      importantDates: parsedDates,
      salary,
      selectionProcess,
      educationalQualification,
      experience,
      applicationMode: applicationMode || 'ONLINE',
      officialWebsite: officialWebsite || undefined,
      officialNotificationMedia: officialNotificationMedia && isValidObjectId(officialNotificationMedia) ? officialNotificationMedia : undefined,
      applicationUrl: applicationUrl || undefined,
      category: category && isValidObjectId(category) ? category : undefined,
      state: state && isValidObjectId(state) ? state : undefined,
      district: district && isValidObjectId(district) ? district : undefined,
      status: jobStatus,
      publishedAt: jobStatus === JobStatus.PUBLISHED ? new Date() : undefined,
      expiresAt: expiresAt ? new Date(expiresAt) : parsedDates.lastDate || undefined,
      isFeatured: !!isFeatured,
      createdBy: userId,
      seoTitle,
      seoDescription,
      seoKeywords,
    });

    await logAudit({
      actorUserId: userId,
      action: 'JOB_CREATE',
      resource: 'Job',
      resourceId: job._id.toString(),
      req,
      details: { title, organization, status: job.status },
    });

    return sendSuccess(res, 'Government job posting created successfully', job, 201);
  } catch (error) {
    next(error);
  }
};

export const updateJob = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      id,
      title,
      organization,
      shortDescription,
      description,
      notificationNumber,
      postName,
      numberOfVacancies,
      eligibility,
      ageLimit,
      applicationFee,
      importantDates,
      salary,
      selectionProcess,
      educationalQualification,
      experience,
      applicationMode,
      officialWebsite,
      officialNotificationMedia,
      applicationUrl,
      category,
      state,
      district,
      status,
      expiresAt,
      isFeatured,
    } = getRequestParams(req);

    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid job ID format');

    const job = await Job.findById(id);
    if (!job) throw ApiError.notFound('Job posting not found');

    if (title && title !== job.title) {
      job.title = title;
      job.slug = await generateUniqueSlug(Job, title, id);
    }

    if (organization !== undefined) job.organization = organization;
    if (shortDescription !== undefined) job.shortDescription = shortDescription;
    if (description !== undefined) job.description = description;
    if (notificationNumber !== undefined) job.notificationNumber = notificationNumber;
    if (postName !== undefined) job.postName = postName;
    if (numberOfVacancies !== undefined) job.numberOfVacancies = numberOfVacancies;
    if (eligibility !== undefined) job.eligibility = eligibility;
    if (ageLimit !== undefined) job.ageLimit = ageLimit;
    if (applicationFee !== undefined) job.applicationFee = applicationFee;
    if (salary !== undefined) job.salary = salary;
    if (selectionProcess !== undefined) job.selectionProcess = selectionProcess;
    if (educationalQualification !== undefined) job.educationalQualification = educationalQualification;
    if (experience !== undefined) job.experience = experience;
    if (applicationMode !== undefined) job.applicationMode = applicationMode;
    if (officialWebsite !== undefined) job.officialWebsite = officialWebsite;
    if (officialNotificationMedia !== undefined) job.officialNotificationMedia = officialNotificationMedia;
    if (applicationUrl !== undefined) job.applicationUrl = applicationUrl;
    if (category !== undefined) job.category = category;
    if (state !== undefined) job.state = state;
    if (district !== undefined) job.district = district;
    if (isFeatured !== undefined) job.isFeatured = isFeatured;

    if (importantDates) {
      job.importantDates = {
        startDate: importantDates.startDate ? new Date(importantDates.startDate) : job.importantDates?.startDate,
        lastDate: importantDates.lastDate ? new Date(importantDates.lastDate) : job.importantDates?.lastDate,
        examDate: importantDates.examDate ? new Date(importantDates.examDate) : job.importantDates?.examDate,
      };
    }

    if (expiresAt !== undefined) job.expiresAt = expiresAt ? new Date(expiresAt) : undefined;

    if (status !== undefined) {
      if (status === JobStatus.PUBLISHED && job.status !== JobStatus.PUBLISHED) {
        job.publishedAt = new Date();
      }
      job.status = status;
    }

    job.updatedBy = req.user?.id as any;
    await job.save();

    await logAudit({
      actorUserId: req.user?.id,
      action: 'JOB_UPDATE',
      resource: 'Job',
      resourceId: id,
      req,
    });

    return sendSuccess(res, 'Job posting updated successfully', job);
  } catch (error) {
    next(error);
  }
};

export const updateJobStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id, status } = getRequestParams(req);

    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid job ID format');
    if (!status || !Object.values(JobStatus).includes(status)) {
      throw ApiError.badRequest('Invalid job status value');
    }

    const job = await Job.findById(id);
    if (!job) throw ApiError.notFound('Job posting not found');

    if (status === JobStatus.PUBLISHED && job.status !== JobStatus.PUBLISHED) {
      job.publishedAt = new Date();
    }
    job.status = status;
    await job.save();

    await logAudit({
      actorUserId: req.user?.id,
      action: 'JOB_STATUS_CHANGE',
      resource: 'Job',
      resourceId: id,
      req,
      details: { status },
    });

    return sendSuccess(res, `Job status updated to ${status}`, job);
  } catch (error) {
    next(error);
  }
};

export const deleteJob = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = getRequestParams(req);
    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid job ID format');

    const job = await Job.findById(id);
    if (!job) throw ApiError.notFound('Job posting not found');

    if (job.status === JobStatus.PUBLISHED) {
      job.status = JobStatus.ARCHIVED;
      await job.save();

      await logAudit({
        actorUserId: req.user?.id,
        action: 'JOB_ARCHIVE',
        resource: 'Job',
        resourceId: id,
        req,
      });

      return sendSuccess(res, 'Published job converted to ARCHIVED status', job);
    }

    await Job.findByIdAndDelete(id);

    await logAudit({
      actorUserId: req.user?.id,
      action: 'JOB_DELETE',
      resource: 'Job',
      resourceId: id,
      req,
    });

    return sendSuccess(res, 'Job posting deleted successfully', {});
  } catch (error) {
    next(error);
  }
};
