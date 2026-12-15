// Converts rejected async controller promises into Express error flow.
module.exports = (controller) => (req, res, next) => Promise.resolve(controller(req, res, next)).catch(next);
