const ApiError = require('../utils/ApiError');

// validate({ body: zodSchema, params: zodSchema, query: zodSchema })
module.exports = (schemas) => (req, _res, next) => {
  try {
    for (const part of ['body', 'params', 'query']) {
      if (!schemas[part]) continue;
      const result = schemas[part].safeParse(req[part]);
      if (!result.success) {
        const issues = result.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }));
        throw ApiError.badRequest(issues[0]?.message || 'Invalid input', issues);
      }
      req[part] = result.data;
    }
    next();
  } catch (err) {
    next(err);
  }
};
