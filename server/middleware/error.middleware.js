export function errorHandler(err, req, res, _next) {
  let status = err.status || 500;
  let { message } = err;
  if (err.name === 'CastError') { status = 400; message = 'Invalid identifier'; }
  if (err.name === 'ValidationError') status = 422;
  if (err.code === 11000) { status = 409; message = 'A record with these details already exists'; }
  if (status >= 500 && status !== 501 && status !== 503) {
    console.error(err);
    message = 'Something went wrong';
  }
  res.status(status).json({ success: false, message, ...(err.errors && status === 422 && { errors: err.errors }) });
}
