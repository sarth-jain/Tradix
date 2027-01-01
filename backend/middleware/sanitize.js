/**
 * Recursively strips MongoDB operator keys starting with '$' or containing '.'
 * from request payloads and query objects to prevent NoSQL injection.
 */
function sanitizeObject(value) {
  if (Array.isArray(value)) {
    return value.map(sanitizeObject);
  }
  if (value && typeof value === "object") {
    const clean = {};
    for (const [key, val] of Object.entries(value)) {
      if (["__proto__", "constructor", "prototype"].includes(key) || key.startsWith("$") || key.includes(".")) {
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
    Object.defineProperty(req, "query", { value: sanitizeObject(req.query), configurable: true });
  }
  return next();
}

module.exports = {
  sanitizeObject,
  sanitizeInput,
};
