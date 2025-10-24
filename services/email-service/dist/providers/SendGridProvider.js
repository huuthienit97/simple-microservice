"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SendGridProvider = void 0;
const mail_1 = __importDefault(require("@sendgrid/mail"));
const EmailProvider_1 = require("./EmailProvider");
class SendGridProvider extends EmailProvider_1.EmailProvider {
    constructor(config) {
        super('sendgrid', 'SENDGRID', config);
        this.name = 'sendgrid';
        this.type = 'SENDGRID';
    }
    async initialize(_config) {
        try {
            mail_1.default.setApiKey(this.config['apiKey']);
            this.isInitialized = true;
        }
        catch (error) {
            console.error('Failed to initialize SendGrid provider:', error);
            this.isInitialized = false;
        }
    }
    async sendEmail(emailData) {
        if (!this.isInitialized) {
            throw new Error('SendGrid provider not initialized');
        }
        try {
            const msg = {
                to: emailData.to,
                from: {
                    email: this.config['fromEmail'],
                    name: this.config['fromName']
                },
                subject: emailData.subject,
                html: emailData.htmlContent,
                text: emailData.textContent,
                replyTo: this.config['replyTo'],
                attachments: emailData.attachments?.map(attachment => ({
                    content: (attachment.content instanceof Buffer) ? attachment.content.toString('base64') : attachment.content,
                    filename: attachment.filename,
                    type: attachment.contentType,
                    disposition: 'attachment',
                    contentId: attachment.cid
                })) || undefined,
                trackingSettings: {
                    openTracking: {
                        enable: this.config['trackOpens'] || false
                    },
                    clickTracking: {
                        enable: this.config['trackClicks'] || false
                    }
                },
                sandboxMode: this.config['sandboxMode'] || false
            };
            const [response] = await mail_1.default.send(msg);
            console.log('SendGrid email sent successfully:', response);
            return {
                success: true,
                messageId: response.headers['x-message-id'] || `sg-${Date.now()}`,
                provider: this.name,
                timestamp: new Date(),
                metadata: {
                    response: response,
                    fromEmail: this.config['fromEmail'],
                    toEmail: emailData.to
                }
            };
        }
        catch (error) {
            console.error('SendGrid email sending failed:', error);
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error',
                provider: this.name,
                timestamp: new Date()
            };
        }
    }
    async verifyConnection() {
        if (!this.isInitialized) {
            return false;
        }
        try {
            return this.config['apiKey'].length > 0;
        }
        catch (error) {
            console.error('SendGrid connection verification failed:', error);
            return false;
        }
    }
    isReady() {
        return this.isInitialized && this.config['apiKey'].length > 0;
    }
    getCapabilities() {
        return {
            supportsHtml: true,
            supportsText: true,
            supportsAttachments: true,
            supportsTracking: true,
            supportsTemplates: true,
            maxRecipients: 1000,
            rateLimit: {
                perHour: 1000,
                perDay: 100000
            }
        };
    }
    async getStatus() {
        return {
            isConnected: this.isInitialized,
            isHealthy: this.isInitialized && this.config['apiKey'].length > 0,
            lastChecked: new Date()
        };
    }
    updateConfig(newConfig) {
        this.config = { ...this.config, ...newConfig };
        if (newConfig.apiKey) {
            this.initialize(newConfig);
        }
    }
    getConfig() {
        return { ...this.config };
    }
    validateConfig(config) {
        const sgConfig = config;
        return !!(sgConfig.apiKey && sgConfig.fromEmail);
    }
    async testConnection() {
        return this.verifyConnection();
    }
}
exports.SendGridProvider = SendGridProvider;
//# sourceMappingURL=SendGridProvider.js.map