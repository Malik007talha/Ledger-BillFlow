import { ApiError } from '../utils/apiResponse.js';

export const validate = (schema) => (req, res, next) => {
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return next(new ApiError(422, 'Please check the highlighted fields',
      parsed.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }))));
  }
  req.body = parsed.data;
  return next();
};
