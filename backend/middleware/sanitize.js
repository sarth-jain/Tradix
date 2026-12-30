/**
 * Recursively strips MongoDB operator keys starting with '$' or containing '.'
 * from request payloads and query objects to prevent NoSQL injection.
 */
function sanitizeObject(value) {
  if (Array.isArray(value)) {
    return value.map(sanitizeObject);
  }
  if (value && typeof value === "object" && value.constructor === Object) {
    const clean = {};
    for (const [key, val] of Object.entries(value)) {
      if (key.startsWith("$") || key.includes(".")) {
        continue;
      }
      clean[key] = sanitizeObject(val);
    }
    return clean;
  }
  return value;
}

function sanitizeInput(req, res, next) {
  if (req.body && typeof req.body === "object") {
    req.body = sanitizeObject(req.body);
  }
  if (req.query && typeof req.query === "object") {
    const sanitizedQuery = sanitizeObject(req.query);
    for (const key of Object.keys(req.query)) {
      if (!(key in sanitizedQuery)) {
        delete req.query[key];
      } else {
        req.query[key] = sanitizedQuery[key];
      }
    }
  }
  return next();
}

module.exports = {
  sanitizeObject,
  sanitizeInput,
};
