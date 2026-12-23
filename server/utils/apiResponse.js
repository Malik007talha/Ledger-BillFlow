export function ok(res, data = null, { status = 200, message = 'OK', meta } = {}) {
  return res.status(status).json({ success: true, message, data, ...(meta && { meta }) });
}

export class ApiError extends Error {
  constructor(status, message, errors) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

export const notFoundError = (what = 'Record') => new ApiError(404, `${what} not found`);
