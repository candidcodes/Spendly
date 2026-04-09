const { registerValidator, loginValidator } = require('./auth.validator');
const { createCategoryValidator, updateCategoryValidator } = require('./category.validator');
const { createTransactionValidator, updateTransactionValidator } = require('./transaction.validator');

module.exports = {
    registerValidator,
    loginValidator,
    createCategoryValidator,
    updateCategoryValidator,
    createTransactionValidator,
    updateTransactionValidator,
};