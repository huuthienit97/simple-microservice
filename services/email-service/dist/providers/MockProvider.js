"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MockProvider = void 0;
const EmailProvider_1 = require("./EmailProvider");
class MockProvider extends EmailProvider_1.EmailProvider {
    constructor(config = {}) {
        super('mock', 'MOCK', config);
        this.sentEmails = [];
        this.shouldFail = false;
        this.failMessage = 'Mock provider failure';
    }
    async initialize(config) {
        this.config = { ...this.config, ...config };
        this.isInitialized = true;
    }
    validateConfig(_config) {
        return true;
    }
    async sendEmail(emailData) {
        try {
            this.validateEmailData(emailData);
            if (this.shouldFail) {
                return this.createErrorResult(this.failMessage);
            }
            this.sentEmails.push({ ...emailData });
            await new Promise(resolve => setTimeout(resolve, 100));
            const messageId = `mock_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
            return this.createSuccessResult(messageId, {
                stored: true,
                totalSent: this.sentEmails.length
            });
        }
        catch (error) {
            return this.createErrorResult(this.formatError(error));
        }
    }
    async getStatus() {
        return {
            isConnected: true,
            isHealthy: !this.shouldFail,
            lastChecked: new Date(),
            ...(this.shouldFail && { error: this.failMessage })
        };
    }
    async testConnection() {
        return !this.shouldFail;
    }
    getSentEmails() {
        return [...this.sentEmails];
    }
    getSentEmailsCount() {
        return this.sentEmails.length;
    }
    clearSentEmails() {
        this.sentEmails = [];
    }
    setFailureMode(shouldFail, message = 'Mock provider failure') {
        this.shouldFail = shouldFail;
        this.failMessage = message;
    }
    getEmailsByRecipient(to) {
        return this.sentEmails.filter(email => email.to === to);
    }
    getEmailsBySubject(subject) {
        return this.sentEmails.filter(email => email.subject === subject);
    }
    wasEmailSentTo(to) {
        return this.sentEmails.some(email => email.to === to);
    }
    wasEmailSentWithSubject(subject) {
        return this.sentEmails.some(email => email.subject === subject);
    }
    getLastSentEmail() {
        return this.sentEmails.length > 0 ? this.sentEmails[this.sentEmails.length - 1] || null : null;
    }
    reset() {
        this.sentEmails = [];
        this.shouldFail = false;
        this.failMessage = 'Mock provider failure';
        this.isInitialized = false;
    }
}
exports.MockProvider = MockProvider;
//# sourceMappingURL=MockProvider.js.map