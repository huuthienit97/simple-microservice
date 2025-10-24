"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AWSSESProvider = void 0;
const client_ses_1 = require("@aws-sdk/client-ses");
const EmailProvider_1 = require("./EmailProvider");
class AWSSESProvider extends EmailProvider_1.EmailProvider {
    constructor(config) {
        super('aws-ses', 'AWS_SES', config);
        this.name = 'aws-ses';
        this.type = 'AWS_SES';
    }
    async initialize(_config) {
        try {
            this.sesClient = new client_ses_1.SESClient({
                region: this.config['region'],
                credentials: {
                    accessKeyId: this.config['accessKeyId'],
                    secretAccessKey: this.config['secretAccessKey']
                }
            });
            this.isInitialized = true;
        }
        catch (error) {
            console.error('Failed to initialize AWS SES provider:', error);
            this.isInitialized = false;
        }
    }
    async sendEmail(emailData) {
        if (!this.isInitialized) {
            throw new Error('AWS SES provider not initialized');
        }
        try {
            const command = new client_ses_1.SendEmailCommand({
                Source: `${this.config['fromName']} <${this.config['fromEmail']}>`,
                Destination: {
                    ToAddresses: [emailData.to]
                },
                Message: {
                    Subject: {
                        Data: emailData.subject,
                        Charset: 'UTF-8'
                    },
                    Body: {
                        Html: {
                            Data: emailData.htmlContent,
                            Charset: 'UTF-8'
                        },
                        Text: emailData.textContent ? {
                            Data: emailData.textContent,
                            Charset: 'UTF-8'
                        } : undefined
                    }
                },
                ReplyToAddresses: this.config['replyTo'] ? [this.config['replyTo']] : undefined,
                ReturnPath: this.config['returnPath'],
                ConfigurationSetName: this.config['configurationSet'],
                Tags: [
                    {
                        Name: 'Service',
                        Value: 'email-service'
                    },
                    {
                        Name: 'Environment',
                        Value: process.env['NODE_ENV'] || 'development'
                    }
                ]
            });
            const response = await this.sesClient.send(command);
            console.log('AWS SES email sent successfully:', response);
            return {
                success: true,
                messageId: response.MessageId || `ses-${Date.now()}`,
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
            console.error('AWS SES email sending failed:', error);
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
            const command = new (require('@aws-sdk/client-ses').GetAccountAttributesCommand)();
            await this.sesClient.send(command);
            return true;
        }
        catch (error) {
            console.error('AWS SES connection verification failed:', error);
            return false;
        }
    }
    isReady() {
        return this.isInitialized && this.config['accessKeyId'].length > 0 && this.config['secretAccessKey'].length > 0;
    }
    getCapabilities() {
        return {
            supportsHtml: true,
            supportsText: true,
            supportsAttachments: false,
            supportsTracking: false,
            supportsTemplates: false,
            maxRecipients: 50,
            rateLimit: {
                perHour: 200,
                perDay: 20000
            }
        };
    }
    async getStatus() {
        return {
            isConnected: this.isInitialized,
            isHealthy: this.isInitialized && this.config['accessKeyId'].length > 0 && this.config['secretAccessKey'].length > 0,
            lastChecked: new Date()
        };
    }
    updateConfig(newConfig) {
        this.config = { ...this.config, ...newConfig };
        if (newConfig.accessKeyId || newConfig.secretAccessKey || newConfig.region) {
            this.initialize(newConfig);
        }
    }
    getConfig() {
        return { ...this.config };
    }
    validateConfig(config) {
        const awsConfig = config;
        return !!(awsConfig.accessKeyId && awsConfig.secretAccessKey && awsConfig.region && awsConfig.fromEmail);
    }
    async testConnection() {
        return this.verifyConnection();
    }
}
exports.AWSSESProvider = AWSSESProvider;
//# sourceMappingURL=AWSSESProvider.js.map