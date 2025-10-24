/**
 * Validation Middleware
 */

import { Request, Response, NextFunction } from 'express';
import { body, param, query, validationResult } from 'express-validator';

/**
 * Handle validation errors
 */
export const handleValidationErrors = (req: Request, res: Response, next: NextFunction): void => {
  const errors = validationResult(req);
  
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

/**
 * Email validation rules
 */
export const validateEmail = [
  body('to')
    .isEmail()
    .withMessage('Valid email address is required'),
  body('from')
    .optional()
    .isEmail()
    .withMessage('Valid from email address is required'),
  body('subject')
    .isLength({ min: 1, max: 200 })
    .withMessage('Subject must be between 1 and 200 characters'),
  body('htmlContent')
    .optional()
    .isLength({ min: 1 })
    .withMessage('HTML content cannot be empty'),
  body('textContent')
    .optional()
    .isLength({ min: 1 })
    .withMessage('Text content cannot be empty'),
  body('templateName')
    .optional()
    .isLength({ min: 1, max: 100 })
    .withMessage('Template name must be between 1 and 100 characters'),
  body('priority')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('Priority must be between 1 and 5'),
  body('scheduledAt')
    .optional()
    .isISO8601()
    .withMessage('Scheduled date must be in ISO 8601 format'),
  handleValidationErrors
];

/**
 * Bulk email validation rules
 */
export const validateBulkEmail = [
  body('emails')
    .isArray({ min: 1, max: 1000 })
    .withMessage('Emails must be an array with 1-1000 items'),
  body('emails.*.to')
    .isEmail()
    .withMessage('Valid email address is required for each email'),
  body('emails.*.subject')
    .isLength({ min: 1, max: 200 })
    .withMessage('Subject must be between 1 and 200 characters for each email'),
  body('batchSize')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Batch size must be between 1 and 100'),
  body('delayBetweenBatches')
    .optional()
    .isInt({ min: 0, max: 60000 })
    .withMessage('Delay between batches must be between 0 and 60000 milliseconds'),
  handleValidationErrors
];

/**
 * Template validation rules
 */
export const validateTemplate = [
  body('name')
    .isLength({ min: 1, max: 100 })
    .withMessage('Template name must be between 1 and 100 characters')
    .matches(/^[a-zA-Z0-9-_]+$/)
    .withMessage('Template name can only contain letters, numbers, hyphens, and underscores'),
  body('subject')
    .isLength({ min: 1, max: 200 })
    .withMessage('Subject must be between 1 and 200 characters'),
  body('htmlTemplate')
    .isLength({ min: 1 })
    .withMessage('HTML template is required'),
  body('textTemplate')
    .optional()
    .isLength({ min: 1 })
    .withMessage('Text template cannot be empty if provided'),
  body('category')
    .optional()
    .isIn(['transactional', 'marketing', 'notification'])
    .withMessage('Category must be one of: transactional, marketing, notification'),
  body('variables')
    .optional()
    .isObject()
    .withMessage('Variables must be an object'),
  handleValidationErrors
];

/**
 * Template update validation rules
 */
export const validateTemplateUpdate = [
  param('id')
    .isLength({ min: 1 })
    .withMessage('Template ID is required'),
  body('name')
    .optional()
    .isLength({ min: 1, max: 100 })
    .withMessage('Template name must be between 1 and 100 characters')
    .matches(/^[a-zA-Z0-9-_]+$/)
    .withMessage('Template name can only contain letters, numbers, hyphens, and underscores'),
  body('subject')
    .optional()
    .isLength({ min: 1, max: 200 })
    .withMessage('Subject must be between 1 and 200 characters'),
  body('htmlTemplate')
    .optional()
    .isLength({ min: 1 })
    .withMessage('HTML template cannot be empty'),
  body('textTemplate')
    .optional()
    .isLength({ min: 1 })
    .withMessage('Text template cannot be empty if provided'),
  body('category')
    .optional()
    .isIn(['transactional', 'marketing', 'notification'])
    .withMessage('Category must be one of: transactional, marketing, notification'),
  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean'),
  handleValidationErrors
];

/**
 * Provider validation rules
 */
export const validateProvider = [
  body('name')
    .isLength({ min: 1, max: 50 })
    .withMessage('Provider name must be between 1 and 50 characters')
    .matches(/^[a-zA-Z0-9-_]+$/)
    .withMessage('Provider name can only contain letters, numbers, hyphens, and underscores'),
  body('type')
    .isIn(['GMAIL', 'SENDGRID', 'AWS_SES', 'SMTP', 'MOCK'])
    .withMessage('Provider type must be one of: GMAIL, SENDGRID, AWS_SES, SMTP, MOCK'),
  body('config')
    .isObject()
    .withMessage('Provider configuration must be an object'),
  body('priority')
    .optional()
    .isInt({ min: 0, max: 100 })
    .withMessage('Priority must be between 0 and 100'),
  body('maxEmailsPerHour')
    .optional()
    .isInt({ min: 1, max: 10000 })
    .withMessage('Max emails per hour must be between 1 and 10000'),
  body('maxEmailsPerDay')
    .optional()
    .isInt({ min: 1, max: 100000 })
    .withMessage('Max emails per day must be between 1 and 100000'),
  handleValidationErrors
];

/**
 * Provider config validation rules
 */
export const validateProviderConfig = [
  param('name')
    .isLength({ min: 1 })
    .withMessage('Provider name is required'),
  body('config')
    .isObject()
    .withMessage('Provider configuration must be an object'),
  handleValidationErrors
];

/**
 * ID parameter validation
 */
export const validateId = [
  param('id')
    .isLength({ min: 1 })
    .withMessage('ID parameter is required'),
  handleValidationErrors
];

/**
 * Name parameter validation
 */
export const validateName = [
  param('name')
    .isLength({ min: 1, max: 100 })
    .withMessage('Name parameter is required and must be between 1 and 100 characters'),
  handleValidationErrors
];

/**
 * Email parameter validation
 */
export const validateEmailParam = [
  param('email')
    .isEmail()
    .withMessage('Valid email address is required'),
  handleValidationErrors
];

/**
 * Token parameter validation
 */
export const validateToken = [
  param('token')
    .isLength({ min: 1 })
    .withMessage('Token parameter is required'),
  handleValidationErrors
];

/**
 * Pagination validation
 */
export const validatePagination = [
  query('limit')
    .optional()
    .isInt({ min: 1, max: 1000 })
    .withMessage('Limit must be between 1 and 1000'),
  query('offset')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Offset must be a non-negative integer'),
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  handleValidationErrors
];

/**
 * Search validation
 */
export const validateSearch = [
  query('query')
    .isLength({ min: 1, max: 100 })
    .withMessage('Search query must be between 1 and 100 characters'),
  handleValidationErrors
];

/**
 * Date range validation
 */
export const validateDateRange = [
  query('startDate')
    .optional()
    .isISO8601()
    .withMessage('Start date must be in ISO 8601 format'),
  query('endDate')
    .optional()
    .isISO8601()
    .withMessage('End date must be in ISO 8601 format'),
  query('days')
    .optional()
    .isInt({ min: 1, max: 365 })
    .withMessage('Days must be between 1 and 365'),
  handleValidationErrors
];

/**
 * Template test validation
 */
export const validateTemplateTest = [
  param('id')
    .isLength({ min: 1 })
    .withMessage('Template ID is required'),
  body('sampleData')
    .optional()
    .isObject()
    .withMessage('Sample data must be an object'),
  handleValidationErrors
];

/**
 * Template validation syntax
 */
export const validateTemplateSyntax = [
  body('template')
    .isLength({ min: 1 })
    .withMessage('Template content is required'),
  handleValidationErrors
];

/**
 * Schedule email validation
 */
export const validateScheduleEmail = [
  body('emailData')
    .isObject()
    .withMessage('Email data is required'),
  body('scheduledAt')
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
  handleValidationErrors
];

/**
 * Retry email validation
 */
export const validateRetryEmail = [
  param('id')
    .isLength({ min: 1 })
    .withMessage('Email ID is required'),
  handleValidationErrors
];

/**
 * Cancel email validation
 */
export const validateCancelEmail = [
  param('id')
    .isLength({ min: 1 })
    .withMessage('Email ID is required'),
  handleValidationErrors
];

/**
 * Tracking validation
 */
export const validateTracking = [
  param('token')
    .isLength({ min: 1 })
    .withMessage('Tracking token is required'),
  handleValidationErrors
];

/**
 * Link tracking validation
 */
export const validateLinkTracking = [
  param('token')
    .isLength({ min: 1 })
    .withMessage('Tracking token is required'),
  query('url')
    .isURL()
    .withMessage('Valid URL is required'),
  handleValidationErrors
];

/**
 * Custom event tracking validation
 */
export const validateCustomEvent = [
  body('logId')
    .isLength({ min: 1 })
    .withMessage('Log ID is required'),
  body('event')
    .isIn(['SENT', 'DELIVERED', 'OPENED', 'CLICKED', 'BOUNCED', 'COMPLAINED', 'UNSUBSCRIBED'])
    .withMessage('Event must be one of: SENT, DELIVERED, OPENED, CLICKED, BOUNCED, COMPLAINED, UNSUBSCRIBED'),
  body('eventData')
    .optional()
    .isObject()
    .withMessage('Event data must be an object'),
  handleValidationErrors
];
