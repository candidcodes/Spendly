const { validationResult } = require("express-validator");
const { sendResponse }          = require("../utils");

const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map((err) => err.msg);
    return sendResponse(res, 400, errorMessages[0], {
      errors: errorMessages,
    });
  }

  next();
};

module.exports = validate;