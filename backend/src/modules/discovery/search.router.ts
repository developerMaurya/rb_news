import { Router } from 'express';
import { performSearch, getSearchSuggestions } from './search.controller';
import { optionalAuthenticate } from '../../middleware/auth.middleware';

export const searchRouter = Router();

searchRouter.post('/', optionalAuthenticate, performSearch);
searchRouter.post('/query', optionalAuthenticate, performSearch);
searchRouter.post('/suggestions', optionalAuthenticate, getSearchSuggestions);
