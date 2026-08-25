import { Request, Response, NextFunction } from 'express';
import { State } from './state.model';
import { District } from './district.model';
import { Tehsil } from './tehsil.model';
import { ApiError } from '../../common/errors/apiError';
import { sendSuccess } from '../../common/utils/response';
import { slugifyString, generateUniqueSlug } from '../../common/utils/slug';
import { logAudit } from '../../common/services/audit.service';
import { isValidObjectId } from '../../common/utils/sanitize';
import { getRequestParams } from '../../common/utils/request';

// ==========================================
// STATES API HANDLERS
// ==========================================

export const getStates = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { activeOnly, isActive, search, searchKeyword } = getRequestParams(req);
    const filter: Record<string, unknown> = {};

    if (activeOnly !== 'false' && activeOnly !== false && !req.user) {
      filter.isActive = true;
    } else if (isActive !== undefined) {
      filter.isActive = isActive === 'true' || isActive === true;
    }

    const searchStr = search || searchKeyword;
    if (searchStr) {
      const searchRegex = new RegExp(String(searchStr), 'i');
      filter.$or = [{ name: searchRegex }, { nameHindi: searchRegex }, { code: searchRegex }, { slug: searchRegex }];
    }

    const states = await State.find(filter).sort({ name: 1 });
    return sendSuccess(res, 'States retrieved successfully', states);
  } catch (error) {
    next(error);
  }
};

export const getStateById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = getRequestParams(req);

    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid state ID format');

    const state = await State.findById(id);
    if (!state) throw ApiError.notFound('State not found');

    return sendSuccess(res, 'State retrieved successfully', state);
  } catch (error) {
    next(error);
  }
};

export const getStateBySlug = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { slug } = getRequestParams(req);

    if (!slug) throw ApiError.badRequest('State slug is required');
    const state = await State.findOne({ slug: slugifyString(String(slug)) });
    if (!state) throw ApiError.notFound('State not found');

    return sendSuccess(res, 'State retrieved successfully', state);
  } catch (error) {
    next(error);
  }
};

export const createState = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, nameHindi, code } = req.body;
    const upperCode = code.toUpperCase().trim();

    const existingCode = await State.findOne({ code: upperCode });
    if (existingCode) throw ApiError.badRequest(`State with code '${upperCode}' already exists`);

    const slug = await generateUniqueSlug(State, name);

    const state = await State.create({
      name,
      nameHindi,
      code: upperCode,
      slug,
      isActive: true,
    });

    await logAudit({
      actorUserId: req.user?.id,
      action: 'STATE_CREATE',
      resource: 'State',
      resourceId: state._id.toString(),
      req,
      details: { name, code: upperCode, slug },
    });

    return sendSuccess(res, 'State created successfully', state, 201);
  } catch (error) {
    next(error);
  }
};

export const updateState = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id, name, nameHindi, code, isActive } = getRequestParams(req);
    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid state ID format');

    const state = await State.findById(id);
    if (!state) throw ApiError.notFound('State not found');

    if (code && code.toUpperCase() !== state.code) {
      const upperCode = code.toUpperCase().trim();
      const existingCode = await State.findOne({ code: upperCode, _id: { $ne: id } });
      if (existingCode) throw ApiError.badRequest(`State with code '${upperCode}' already exists`);
      state.code = upperCode;
    }

    if (name && name !== state.name) {
      state.name = name;
      state.slug = await generateUniqueSlug(State, name, id);
    }

    if (nameHindi !== undefined) state.nameHindi = nameHindi;
    if (isActive !== undefined) state.isActive = isActive;

    await state.save();

    await logAudit({
      actorUserId: req.user?.id,
      action: 'STATE_UPDATE',
      resource: 'State',
      resourceId: id,
      req,
    });

    return sendSuccess(res, 'State updated successfully', state);
  } catch (error) {
    next(error);
  }
};

export const updateStateStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id, isActive } = getRequestParams(req);
    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid state ID format');

    const state = await State.findById(id);
    if (!state) throw ApiError.notFound('State not found');

    state.isActive = isActive;
    await state.save();

    await logAudit({
      actorUserId: req.user?.id,
      action: 'STATE_STATUS_TOGGLE',
      resource: 'State',
      resourceId: id,
      req,
      details: { isActive },
    });

    return sendSuccess(res, `State status set to ${isActive ? 'active' : 'inactive'}`, state);
  } catch (error) {
    next(error);
  }
};

export const deleteState = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = getRequestParams(req);
    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid state ID format');

    const districtCount = await District.countDocuments({ state: id });
    if (districtCount > 0) {
      throw ApiError.badRequest(`Cannot delete state because it has ${districtCount} associated districts.`);
    }

    await State.findByIdAndDelete(id);

    await logAudit({
      actorUserId: req.user?.id,
      action: 'STATE_DELETE',
      resource: 'State',
      resourceId: id,
      req,
    });

    return sendSuccess(res, 'State deleted successfully', {});
  } catch (error) {
    next(error);
  }
};

// ==========================================
// DISTRICTS API HANDLERS
// ==========================================

export const getDistricts = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { stateId, state, activeOnly, isActive, search, searchKeyword } = getRequestParams(req);
    const filter: Record<string, unknown> = {};

    const targetState = stateId || state;
    if (targetState) {
      if (!isValidObjectId(String(targetState))) throw ApiError.badRequest('Invalid stateId format');
      filter.state = targetState;
    }

    if (activeOnly !== 'false' && activeOnly !== false && !req.user) {
      filter.isActive = true;
    } else if (isActive !== undefined) {
      filter.isActive = isActive === 'true' || isActive === true;
    }

    const searchStr = search || searchKeyword;
    if (searchStr) {
      const searchRegex = new RegExp(String(searchStr), 'i');
      filter.$or = [{ name: searchRegex }, { nameHindi: searchRegex }, { code: searchRegex }, { slug: searchRegex }];
    }

    const districts = await District.find(filter).sort({ name: 1 }).populate('state', 'name code slug');
    return sendSuccess(res, 'Districts retrieved successfully', districts);
  } catch (error) {
    next(error);
  }
};

export const getDistrictById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = getRequestParams(req);

    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid district ID format');

    const district = await District.findById(id).populate('state', 'name code slug');
    if (!district) throw ApiError.notFound('District not found');

    return sendSuccess(res, 'District retrieved successfully', district);
  } catch (error) {
    next(error);
  }
};

export const getDistrictBySlug = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { slug } = getRequestParams(req);

    if (!slug) throw ApiError.badRequest('District slug is required');
    const district = await District.findOne({ slug: slugifyString(String(slug)) }).populate('state', 'name code slug');
    if (!district) throw ApiError.notFound('District not found');

    return sendSuccess(res, 'District retrieved successfully', district);
  } catch (error) {
    next(error);
  }
};

export const createDistrict = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { state, name, nameHindi, code } = req.body;
    if (!isValidObjectId(state)) throw ApiError.badRequest('Invalid parent state ID format');

    const parentState = await State.findById(state);
    if (!parentState) throw ApiError.badRequest('Parent state does not exist');

    const duplicate = await District.findOne({ state, name: new RegExp(`^${name}$`, 'i') });
    if (duplicate) throw ApiError.badRequest(`District '${name}' already exists in state '${parentState.name}'`);

    const slug = await generateUniqueSlug(District, name);

    const district = await District.create({
      state,
      name,
      nameHindi,
      code: code ? code.toUpperCase().trim() : undefined,
      slug,
      isActive: true,
    });

    await logAudit({
      actorUserId: req.user?.id,
      action: 'DISTRICT_CREATE',
      resource: 'District',
      resourceId: district._id.toString(),
      req,
      details: { name, state },
    });

    return sendSuccess(res, 'District created successfully', district, 201);
  } catch (error) {
    next(error);
  }
};

export const updateDistrict = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id, state, name, nameHindi, code, isActive } = getRequestParams(req);
    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid district ID format');

    const district = await District.findById(id);
    if (!district) throw ApiError.notFound('District not found');

    if (state !== undefined) {
      if (!isValidObjectId(state)) throw ApiError.badRequest('Invalid parent state ID format');
      const parentState = await State.findById(state);
      if (!parentState) throw ApiError.badRequest('Parent state does not exist');
      district.state = state as any;
    }

    if (name && name !== district.name) {
      const duplicate = await District.findOne({
        state: district.state,
        name: new RegExp(`^${name}$`, 'i'),
        _id: { $ne: id },
      });
      if (duplicate) throw ApiError.badRequest(`District '${name}' already exists in state`);
      district.name = name;
      district.slug = await generateUniqueSlug(District, name, id);
    }

    if (nameHindi !== undefined) district.nameHindi = nameHindi;
    if (code !== undefined) district.code = code ? code.toUpperCase().trim() : undefined;
    if (isActive !== undefined) district.isActive = isActive;

    await district.save();

    await logAudit({
      actorUserId: req.user?.id,
      action: 'DISTRICT_UPDATE',
      resource: 'District',
      resourceId: id,
      req,
    });

    return sendSuccess(res, 'District updated successfully', district);
  } catch (error) {
    next(error);
  }
};

export const updateDistrictStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id, isActive } = getRequestParams(req);
    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid district ID format');

    const district = await District.findById(id);
    if (!district) throw ApiError.notFound('District not found');

    district.isActive = isActive;
    await district.save();

    await logAudit({
      actorUserId: req.user?.id,
      action: 'DISTRICT_STATUS_TOGGLE',
      resource: 'District',
      resourceId: id,
      req,
      details: { isActive },
    });

    return sendSuccess(res, `District status set to ${isActive ? 'active' : 'inactive'}`, district);
  } catch (error) {
    next(error);
  }
};

export const deleteDistrict = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = getRequestParams(req);
    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid district ID format');

    const tehsilCount = await Tehsil.countDocuments({ district: id });
    if (tehsilCount > 0) {
      throw ApiError.badRequest(`Cannot delete district because it has ${tehsilCount} associated tehsils.`);
    }

    await District.findByIdAndDelete(id);

    await logAudit({
      actorUserId: req.user?.id,
      action: 'DISTRICT_DELETE',
      resource: 'District',
      resourceId: id,
      req,
    });

    return sendSuccess(res, 'District deleted successfully', {});
  } catch (error) {
    next(error);
  }
};

// ==========================================
// TEHSILS API HANDLERS
// ==========================================

export const getTehsils = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { districtId, district, activeOnly, isActive, search, searchKeyword } = getRequestParams(req);
    const filter: Record<string, unknown> = {};

    const targetDistrict = districtId || district;
    if (targetDistrict) {
      if (!isValidObjectId(String(targetDistrict))) throw ApiError.badRequest('Invalid districtId format');
      filter.district = targetDistrict;
    }

    if (activeOnly !== 'false' && activeOnly !== false && !req.user) {
      filter.isActive = true;
    } else if (isActive !== undefined) {
      filter.isActive = isActive === 'true' || isActive === true;
    }

    const searchStr = search || searchKeyword;
    if (searchStr) {
      const searchRegex = new RegExp(String(searchStr), 'i');
      filter.$or = [{ name: searchRegex }, { nameHindi: searchRegex }, { code: searchRegex }, { slug: searchRegex }];
    }

    const tehsils = await Tehsil.find(filter).sort({ name: 1 }).populate('district', 'name code slug');
    return sendSuccess(res, 'Tehsils retrieved successfully', tehsils);
  } catch (error) {
    next(error);
  }
};

export const getTehsilById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = getRequestParams(req);

    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid tehsil ID format');

    const tehsil = await Tehsil.findById(id).populate('district', 'name code slug');
    if (!tehsil) throw ApiError.notFound('Tehsil not found');

    return sendSuccess(res, 'Tehsil retrieved successfully', tehsil);
  } catch (error) {
    next(error);
  }
};

export const getTehsilBySlug = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { slug } = getRequestParams(req);

    if (!slug) throw ApiError.badRequest('Tehsil slug is required');
    const tehsil = await Tehsil.findOne({ slug: slugifyString(String(slug)) }).populate('district', 'name code slug');
    if (!tehsil) throw ApiError.notFound('Tehsil not found');

    return sendSuccess(res, 'Tehsil retrieved successfully', tehsil);
  } catch (error) {
    next(error);
  }
};

export const createTehsil = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { district, name, nameHindi, code } = req.body;
    if (!isValidObjectId(district)) throw ApiError.badRequest('Invalid parent district ID format');

    const parentDistrict = await District.findById(district);
    if (!parentDistrict) throw ApiError.badRequest('Parent district does not exist');

    const duplicate = await Tehsil.findOne({ district, name: new RegExp(`^${name}$`, 'i') });
    if (duplicate) throw ApiError.badRequest(`Tehsil '${name}' already exists in district '${parentDistrict.name}'`);

    const slug = await generateUniqueSlug(Tehsil, name);

    const tehsil = await Tehsil.create({
      district,
      name,
      nameHindi,
      code: code ? code.toUpperCase().trim() : undefined,
      slug,
      isActive: true,
    });

    await logAudit({
      actorUserId: req.user?.id,
      action: 'TEHSIL_CREATE',
      resource: 'Tehsil',
      resourceId: tehsil._id.toString(),
      req,
      details: { name, district },
    });

    return sendSuccess(res, 'Tehsil created successfully', tehsil, 201);
  } catch (error) {
    next(error);
  }
};

export const updateTehsil = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id, district, name, nameHindi, code, isActive } = getRequestParams(req);
    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid tehsil ID format');

    const tehsil = await Tehsil.findById(id);
    if (!tehsil) throw ApiError.notFound('Tehsil not found');

    if (district !== undefined) {
      if (!isValidObjectId(district)) throw ApiError.badRequest('Invalid parent district ID format');
      const parentDistrict = await District.findById(district);
      if (!parentDistrict) throw ApiError.badRequest('Parent district does not exist');
      tehsil.district = district as any;
    }

    if (name && name !== tehsil.name) {
      const duplicate = await Tehsil.findOne({
        district: tehsil.district,
        name: new RegExp(`^${name}$`, 'i'),
        _id: { $ne: id },
      });
      if (duplicate) throw ApiError.badRequest(`Tehsil '${name}' already exists in district`);
      tehsil.name = name;
      tehsil.slug = await generateUniqueSlug(Tehsil, name, id);
    }

    if (nameHindi !== undefined) tehsil.nameHindi = nameHindi;
    if (code !== undefined) tehsil.code = code ? code.toUpperCase().trim() : undefined;
    if (isActive !== undefined) tehsil.isActive = isActive;

    await tehsil.save();

    await logAudit({
      actorUserId: req.user?.id,
      action: 'TEHSIL_UPDATE',
      resource: 'Tehsil',
      resourceId: id,
      req,
    });

    return sendSuccess(res, 'Tehsil updated successfully', tehsil);
  } catch (error) {
    next(error);
  }
};

export const updateTehsilStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id, isActive } = getRequestParams(req);
    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid tehsil ID format');

    const tehsil = await Tehsil.findById(id);
    if (!tehsil) throw ApiError.notFound('Tehsil not found');

    tehsil.isActive = isActive;
    await tehsil.save();

    await logAudit({
      actorUserId: req.user?.id,
      action: 'TEHSIL_STATUS_TOGGLE',
      resource: 'Tehsil',
      resourceId: id,
      req,
      details: { isActive },
    });

    return sendSuccess(res, `Tehsil status set to ${isActive ? 'active' : 'inactive'}`, tehsil);
  } catch (error) {
    next(error);
  }
};

export const deleteTehsil = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = getRequestParams(req);
    if (!isValidObjectId(id)) throw ApiError.badRequest('Invalid tehsil ID format');

    await Tehsil.findByIdAndDelete(id);

    await logAudit({
      actorUserId: req.user?.id,
      action: 'TEHSIL_DELETE',
      resource: 'Tehsil',
      resourceId: id,
      req,
    });

    return sendSuccess(res, 'Tehsil deleted successfully', {});
  } catch (error) {
    next(error);
  }
};
