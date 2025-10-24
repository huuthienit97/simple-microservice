"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailProvider = void 0;
class EmailProvider {
    constructor(name, type, config) {
        this.isInitialized = false;
        this.name = name;
        this.type = type;
        this.config = config;
    }
    getConfig() {
        return { ...this.config };
    }
    updateConfig(config) {
        this.config = { ...this.config, ...config };
    }
    isReady() {
        return this.isInitialized;
    }
    getName() {
        return this.name;
    }
    getType() {
        return this.type;
    }
    validateEmailData(emailData) {
        if (!emailData.to || !emailData.from || !emailData.subject) {
            throw new Error('Missing required email fields: to, from, subject');
        }
        if (!emailData.htmlContent && !emailData.textContent) {
            throw new Error('Either htmlContent or textContent must be provided');
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(emailData.to)) {
            throw new Error('Invalid recipient email format');
        }
        if (!emailRegex.test(emailData.from)) {
            throw new Error('Invalid sender email format');
        }
    }
    formatError(error) {
        if (error instanceof Error) {
            return error.message;
        }
        if (typeof error === 'string') {
            return error;
        }
        return 'Unknown error occurred';
    }
    createSuccessResult(messageId, metadata) {
        return {
            success: true,
            messageId,
            provider: this.name,
            timestamp: new Date(),
            ...(metadata && { metadata })
        };
    }
    createErrorResult(error, metadata) {
        return {
            success: false,
            error,
            provider: this.name,
            timestamp: new Date(),
            ...(metadata && { metadata })
        };
    }
}
exports.EmailProvider = EmailProvider;
//# sourceMappingURL=EmailProvider.js.map