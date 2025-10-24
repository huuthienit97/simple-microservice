"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.GmailProvider = void 0;
const nodemailer = __importStar(require("nodemailer"));
const EmailProvider_1 = require("./EmailProvider");
class GmailProvider extends EmailProvider_1.EmailProvider {
    constructor(name, config) {
        super(name, 'GMAIL', config);
        this.transporter = null;
    }
    async initialize(config) {
        this.config = { ...this.config, ...config };
        if (!this.validateConfig(this.config)) {
            throw new Error('Invalid Gmail configuration');
        }
        this.transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: this.config['user'],
                pass: this.config['password']
            }
        });
        try {
            await this.transporter.verify();
            this.isInitialized = true;
        }
        catch (error) {
            throw new Error(`Failed to initialize Gmail provider: ${this.formatError(error)}`);
        }
    }
    validateConfig(config) {
        if (!config.user || !config.password) {
            return false;
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(config.user)) {
            return false;
        }
        return true;
    }
    async sendEmail(emailData) {
        try {
            if (!this.isInitialized || !this.transporter) {
                throw new Error('Gmail provider not initialized');
            }
            this.validateEmailData(emailData);
            const mailOptions = {
                from: {
                    name: emailData.fromName || this.config['fromName'] || 'Microservice App',
                    address: emailData.from
                },
                to: {
                    name: emailData.toName || '',
                    address: emailData.to
                },
                subject: emailData.subject,
                html: emailData.htmlContent,
                text: emailData.textContent,
                attachments: emailData.attachments?.map(attachment => ({
                    filename: attachment.filename,
                    content: attachment.content,
                    contentType: attachment.contentType,
                    encoding: attachment.encoding,
                    cid: attachment.cid
                }))
            };
            const result = await this.transporter.sendMail(mailOptions);
            return this.createSuccessResult(result.messageId, {
                response: result.response,
                accepted: result.accepted,
                rejected: result.rejected
            });
        }
        catch (error) {
            return this.createErrorResult(this.formatError(error));
        }
    }
    async getStatus() {
        try {
            if (!this.transporter) {
                return {
                    isConnected: false,
                    isHealthy: false,
                    lastChecked: new Date(),
                    error: 'Transporter not initialized'
                };
            }
            await this.transporter.verify();
            return {
                isConnected: true,
                isHealthy: true,
                lastChecked: new Date()
            };
        }
        catch (error) {
            return {
                isConnected: false,
                isHealthy: false,
                lastChecked: new Date(),
                error: this.formatError(error)
            };
        }
    }
    async testConnection() {
        try {
            if (!this.transporter) {
                return false;
            }
            await this.transporter.verify();
            return true;
        }
        catch {
            return false;
        }
    }
    getGmailConfig() {
        return this.config;
    }
    async updateGmailConfig(config) {
        const newConfig = { ...this.config, ...config };
        if (!this.validateConfig(newConfig)) {
            throw new Error('Invalid Gmail configuration');
        }
        this.config = newConfig;
        await this.initialize(newConfig);
    }
    async sendTestEmail(to, toName) {
        const testEmailData = {
            to,
            ...(toName && { toName }),
            from: this.config['user'],
            fromName: this.config['fromName'] || 'Microservice App',
            subject: 'Test Email from Gmail Provider',
            htmlContent: `
        <h1>Test Email</h1>
        <p>This is a test email sent from the Gmail provider.</p>
        <p>Timestamp: ${new Date().toISOString()}</p>
      `,
            textContent: `
        Test Email
        
        This is a test email sent from the Gmail provider.
        
        Timestamp: ${new Date().toISOString()}
      `
        };
        return this.sendEmail(testEmailData);
    }
    async getQuotaInfo() {
        return {
            dailyLimit: 500,
            sentToday: 0,
            remaining: 500
        };
    }
}
exports.GmailProvider = GmailProvider;
//# sourceMappingURL=GmailProvider.js.map