"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProviderFactory = void 0;
const MockProvider_1 = require("./MockProvider");
const GmailProvider_1 = require("./GmailProvider");
const SendGridProvider_1 = require("./SendGridProvider");
const AWSSESProvider_1 = require("./AWSSESProvider");
const SMTPProvider_1 = require("./SMTPProvider");
class ProviderFactory {
    static createProvider(type, name, config) {
        switch (type) {
            case 'GMAIL':
                return new GmailProvider_1.GmailProvider(name, config);
            case 'SENDGRID':
                return new SendGridProvider_1.SendGridProvider(config);
            case 'AWS_SES':
                return new AWSSESProvider_1.AWSSESProvider(config);
            case 'SMTP':
                return new SMTPProvider_1.SMTPProvider(config);
            case 'MOCK':
                return new MockProvider_1.MockProvider(config);
            default:
                throw new Error(`Unsupported provider type: ${type}`);
        }
    }
    static createProviderFromConfig(providerConfig) {
        return this.createProvider(providerConfig.type, providerConfig.name, providerConfig.config);
    }
    static getAvailableTypes() {
        return ['GMAIL', 'SENDGRID', 'AWS_SES', 'SMTP', 'MOCK'];
    }
    static isValidType(type) {
        return this.getAvailableTypes().includes(type);
    }
    static getProviderType(type) {
        if (!this.isValidType(type)) {
            throw new Error(`Invalid provider type: ${type}`);
        }
        return type;
    }
    static createProviders(providersConfig) {
        const providers = new Map();
        for (const providerConfig of providersConfig) {
            const provider = this.createProvider(providerConfig.type, providerConfig.name, providerConfig.config);
            providers.set(providerConfig.name, provider);
        }
        return providers;
    }
    static getProviderClass(type) {
        switch (type) {
            case 'GMAIL':
                return GmailProvider_1.GmailProvider;
            case 'SENDGRID':
                return SendGridProvider_1.SendGridProvider;
            case 'AWS_SES':
                return AWSSESProvider_1.AWSSESProvider;
            case 'SMTP':
                return SMTPProvider_1.SMTPProvider;
            case 'MOCK':
                return MockProvider_1.MockProvider;
            default:
                throw new Error(`Unsupported provider type: ${type}`);
        }
    }
    static isProviderAvailable(type) {
        try {
            this.getProviderClass(type);
            return true;
        }
        catch {
            return false;
        }
    }
    static getProviderCapabilities(type) {
        switch (type) {
            case 'GMAIL':
                return {
                    supportsHtml: true,
                    supportsText: true,
                    supportsAttachments: true,
                    supportsTemplates: false,
                    supportsTracking: false,
                    supportsBulk: false
                };
            case 'SENDGRID':
                return {
                    supportsHtml: true,
                    supportsText: true,
                    supportsAttachments: true,
                    supportsTemplates: true,
                    supportsTracking: true,
                    supportsBulk: true
                };
            case 'AWS_SES':
                return {
                    supportsHtml: true,
                    supportsText: true,
                    supportsAttachments: true,
                    supportsTemplates: false,
                    supportsTracking: false,
                    supportsBulk: true
                };
            case 'SMTP':
                return {
                    supportsHtml: true,
                    supportsText: true,
                    supportsAttachments: true,
                    supportsTemplates: false,
                    supportsTracking: false,
                    supportsBulk: false
                };
            case 'MOCK':
                return {
                    supportsHtml: true,
                    supportsText: true,
                    supportsAttachments: true,
                    supportsTemplates: false,
                    supportsTracking: false,
                    supportsBulk: true
                };
            default:
                throw new Error(`Unknown provider type: ${type}`);
        }
    }
}
exports.ProviderFactory = ProviderFactory;
//# sourceMappingURL=ProviderFactory.js.map