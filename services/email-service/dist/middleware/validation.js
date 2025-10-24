"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateCustomEvent = exports.validateLinkTracking = exports.validateTracking = exports.validateCancelEmail = exports.validateRetryEmail = exports.validateScheduleEmail = exports.validateTemplateSyntax = exports.validateTemplateTest = exports.validateDateRange = exports.validateSearch = exports.validatePagination = exports.validateToken = exports.validateEmailParam = exports.validateName = exports.validateId = exports.validateProviderConfig = exports.validateProvider = exports.validateTemplateUpdate = exports.validateTemplate = exports.validateBulkEmail = exports.validateEmail = exports.handleValidationErrors = void 0;
const express_validator_1 = require("express-validator");
const handleValidationErrors = (req, res, next) => {
    const errors = (0, express_validator_1.validationResult)(req);
    if (!errors.isEmpty()) {
        res.status(400).json({
            success: false,
            error: 'Validation failed',
            details: errors.array()
        });
        return;
    }
    next();
};
exports.handleValidationErrors = handleValidationErrors;
exports.validateEmail = [
    (0, express_validator_1.body)('to')
        .isEmail()
        .withMessage('Valid email address is required'),
    (0, express_validator_1.body)('from')
        .optional()
        .isEmail()
        .withMessage('Valid from email address is required'),
    (0, express_validator_1.body)('subject')
        .isLength({ min: 1, max: 200 })
        .withMessage('Subject must be between 1 and 200 characters'),
    (0, express_validator_1.body)('htmlContent')
        .optional()
        .isLength({ min: 1 })
        .withMessage('HTML content cannot be empty'),
    (0, express_validator_1.body)('textContent')
        .optional()
        .isLength({ min: 1 })
        .withMessage('Text content cannot be empty'),
    (0, express_validator_1.body)('templateName')
        .optional()
        .isLength({ min: 1, max: 100 })
        .withMessage('Template name must be between 1 and 100 characters'),
    (0, express_validator_1.body)('priority')
        .optional()
        .isInt({ min: 1, max: 5 })
        .withMessage('Priority must be between 1 and 5'),
    (0, express_validator_1.body)('scheduledAt')
        .optional()
        .isISO8601()
        .withMessage('Scheduled date must be in ISO 8601 format'),
    exports.handleValidationErrors
];
exports.validateBulkEmail = [
    (0, express_validator_1.body)('emails')
        .isArray({ min: 1, max: 1000 })
        .withMessage('Emails must be an array with 1-1000 items'),
    (0, express_validator_1.body)('emails.*.to')
        .isEmail()
        .withMessage('Valid email address is required for each email'),
    (0, express_validator_1.body)('emails.*.subject')
        .isLength({ min: 1, max: 200 })
        .withMessage('Subject must be between 1 and 200 characters for each email'),
    (0, express_validator_1.body)('batchSize')
        .optional()
        .isInt({ min: 1, max: 100 })
        .withMessage('Batch size must be between 1 and 100'),
    (0, express_validator_1.body)('delayBetweenBatches')
        .optional()
        .isInt({ min: 0, max: 60000 })
        .withMessage('Delay between batches must be between 0 and 60000 milliseconds'),
    exports.handleValidationErrors
];
exports.validateTemplate = [
    (0, express_validator_1.body)('name')
        .isLength({ min: 1, max: 100 })
        .withMessage('Template name must be between 1 and 100 characters')
        .matches(/^[a-zA-Z0-9-_]+$/)
        .withMessage('Template name can only contain letters, numbers, hyphens, and underscores'),
    (0, express_validator_1.body)('subject')
        .isLength({ min: 1, max: 200 })
        .withMessage('Subject must be between 1 and 200 characters'),
    (0, express_validator_1.body)('htmlTemplate')
        .isLength({ min: 1 })
        .withMessage('HTML template is required'),
    (0, express_validator_1.body)('textTemplate')
        .optional()
        .isLength({ min: 1 })
        .withMessage('Text template cannot be empty if provided'),
    (0, express_validator_1.body)('category')
        .optional()
        .isIn(['transactional', 'marketing', 'notification'])
        .withMessage('Category must be one of: transactional, marketing, notification'),
    (0, express_validator_1.body)('variables')
        .optional()
        .isObject()
        .withMessage('Variables must be an object'),
    exports.handleValidationErrors
];
exports.validateTemplateUpdate = [
    (0, express_validator_1.param)('id')
        .isLength({ min: 1 })
        .withMessage('Template ID is required'),
    (0, express_validator_1.body)('name')
        .optional()
        .isLength({ min: 1, max: 100 })
        .withMessage('Template name must be between 1 and 100 characters')
        .matches(/^[a-zA-Z0-9-_]+$/)
        .withMessage('Template name can only contain letters, numbers, hyphens, and underscores'),
    (0, express_validator_1.body)('subject')
        .optional()
        .isLength({ min: 1, max: 200 })
        .withMessage('Subject must be between 1 and 200 characters'),
    (0, express_validator_1.body)('htmlTemplate')
        .optional()
        .isLength({ min: 1 })
        .withMessage('HTML template cannot be empty'),
    (0, express_validator_1.body)('textTemplate')
        .optional()
        .isLength({ min: 1 })
        .withMessage('Text template cannot be empty if provided'),
    (0, express_validator_1.body)('category')
        .optional()
        .isIn(['transactional', 'marketing', 'notification'])
        .withMessage('Category must be one of: transactional, marketing, notification'),
    (0, express_validator_1.body)('isActive')
        .optional()
        .isBoolean()
        .withMessage('isActive must be a boolean'),
    exports.handleValidationErrors
];
exports.validateProvider = [
    (0, express_validator_1.body)('name')
        .isLength({ min: 1, max: 50 })
        .withMessage('Provider name must be between 1 and 50 characters')
        .matches(/^[a-zA-Z0-9-_]+$/)
        .withMessage('Provider name can only contain letters, numbers, hyphens, and underscores'),
    (0, express_validator_1.body)('type')
        .isIn(['GMAIL', 'SENDGRID', 'AWS_SES', 'SMTP', 'MOCK'])
        .withMessage('Provider type must be one of: GMAIL, SENDGRID, AWS_SES, SMTP, MOCK'),
    (0, express_validator_1.body)('config')
        .isObject()
        .withMessage('Provider configuration must be an object'),
    (0, express_validator_1.body)('priority')
        .optional()
        .isInt({ min: 0, max: 100 })
        .withMessage('Priority must be between 0 and 100'),
    (0, express_validator_1.body)('maxEmailsPerHour')
        .optional()
        .isInt({ min: 1, max: 10000 })
        .withMessage('Max emails per hour must be between 1 and 10000'),
    (0, express_validator_1.body)('maxEmailsPerDay')
        .optional()
        .isInt({ min: 1, max: 100000 })
        .withMessage('Max emails per day must be between 1 and 100000'),
    exports.handleValidationErrors
];
exports.validateProviderConfig = [
    (0, express_validator_1.param)('name')
        .isLength({ min: 1 })
        .withMessage('Provider name is required'),
    (0, express_validator_1.body)('config')
        .isObject()
        .withMessage('Provider configuration must be an object'),
    exports.handleValidationErrors
];
exports.validateId = [
    (0, express_validator_1.param)('id')
        .isLength({ min: 1 })
        .withMessage('ID parameter is required'),
    exports.handleValidationErrors
];
exports.validateName = [
    (0, express_validator_1.param)('name')
        .isLength({ min: 1, max: 100 })
        .withMessage('Name parameter is required and must be between 1 and 100 characters'),
    exports.handleValidationErrors
];
exports.validateEmailParam = [
    (0, express_validator_1.param)('email')
        .isEmail()
        .withMessage('Valid email address is required'),
    exports.handleValidationErrors
];
exports.validateToken = [
    (0, express_validator_1.param)('token')
        .isLength({ min: 1 })
        .withMessage('Token parameter is required'),
    exports.handleValidationErrors
];
exports.validatePagination = [
    (0, express_validator_1.query)('limit')
        .optional()
        .isInt({ min: 1, max: 1000 })
        .withMessage('Limit must be between 1 and 1000'),
    (0, express_validator_1.query)('offset')
        .optional()
        .isInt({ min: 0 })
        .withMessage('Offset must be a non-negative integer'),
    (0, express_validator_1.query)('page')
        .optional()
        .isInt({ min: 1 })
        .withMessage('Page must be a positive integer'),
    exports.handleValidationErrors
];
exports.validateSearch = [
    (0, express_validator_1.query)('query')
        .isLength({ min: 1, max: 100 })
        .withMessage('Search query must be between 1 and 100 characters'),
    exports.handleValidationErrors
];
exports.validateDateRange = [
    (0, express_validator_1.query)('startDate')
        .optional()
        .isISO8601()
        .withMessage('Start date must be in ISO 8601 format'),
    (0, express_validator_1.query)('endDate')
        .optional()
        .isISO8601()
        .withMessage('End date must be in ISO 8601 format'),
    (0, express_validator_1.query)('days')
        .optional()
        .isInt({ min: 1, max: 365 })
        .withMessage('Days must be between 1 and 365'),
    exports.handleValidationErrors
];
exports.validateTemplateTest = [
    (0, express_validator_1.param)('id')
        .isLength({ min: 1 })
        .withMessage('Template ID is required'),
    (0, express_validator_1.body)('sampleData')
        .optional()
        .isObject()
        .withMessage('Sample data must be an object'),
    exports.handleValidationErrors
];
exports.validateTemplateSyntax = [
    (0, express_validator_1.body)('template')
        .isLength({ min: 1 })
        .withMessage('Template content is required'),
    exports.handleValidationErrors
];
exports.validateScheduleEmail = [
    (0, express_validator_1.body)('emailData')
        .isObject()
        .withMessage('Email data is required'),
    (0, express_validator_1.body)('scheduledAt')
        .isISO8601()
        .withMessage('Scheduled date must be in ISO 8601 format')
        .custom((value) => {
        const scheduledDate = new Date(value);
        const now = new Date();
        if (scheduledDate <= now) {
            throw new Error('Scheduled date must be in the future');
        }
        return true;
    }),
    exports.handleValidationErrors
];
exports.validateRetryEmail = [
    (0, express_validator_1.param)('id')
        .isLength({ min: 1 })
        .withMessage('Email ID is required'),
    exports.handleValidationErrors
];
exports.validateCancelEmail = [
    (0, express_validator_1.param)('id')
        .isLength({ min: 1 })
        .withMessage('Email ID is required'),
    exports.handleValidationErrors
];
exports.validateTracking = [
    (0, express_validator_1.param)('token')
        .isLength({ min: 1 })
        .withMessage('Tracking token is required'),
    exports.handleValidationErrors
];
exports.validateLinkTracking = [
    (0, express_validator_1.param)('token')
        .isLength({ min: 1 })
        .withMessage('Tracking token is required'),
    (0, express_validator_1.query)('url')
        .isURL()
        .withMessage('Valid URL is required'),
    exports.handleValidationErrors
];
exports.validateCustomEvent = [
    (0, express_validator_1.body)('logId')
        .isLength({ min: 1 })
        .withMessage('Log ID is required'),
    (0, express_validator_1.body)('event')
        .isIn(['SENT', 'DELIVERED', 'OPENED', 'CLICKED', 'BOUNCED', 'COMPLAINED', 'UNSUBSCRIBED'])
        .withMessage('Event must be one of: SENT, DELIVERED, OPENED, CLICKED, BOUNCED, COMPLAINED, UNSUBSCRIBED'),
    (0, express_validator_1.body)('eventData')
        .optional()
        .isObject()
        .withMessage('Event data must be an object'),
    exports.handleValidationErrors
];
//# sourceMappingURL=validation.js.map