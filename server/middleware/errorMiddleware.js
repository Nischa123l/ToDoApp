function notFound(req, res, next) {
  res.status(404).json({ success: false, error: `Endpoint ${req.method} ${req.originalUrl} was not found` });
}

function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  if (err.type === 'entity.parse.failed') return res.status(400).json({ success: false, error: 'Request body contains invalid JSON' });
  if (err.name === 'ValidationError') {
    const details = Object.values(err.errors).map((item) => ({ field: item.path, message: item.message }));
    return res.status(400).json({ success: false, error: 'Task validation failed', details });
  }
  if (err.name === 'CastError') return res.status(400).json({ success: false, error: 'Invalid value supplied for a task field' });
  console.error(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`, err);
  return res.status(500).json({ success: false, error: 'Internal Server Error' });
}
module.exports = { notFound, errorHandler };
