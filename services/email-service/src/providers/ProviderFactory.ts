/**
 * Email Provider Factory
 */

import { EmailProvider, ProviderConfig } from './EmailProvider';
import { MockProvider } from './MockProvider';
import { GmailProvider } from './GmailProvider';
import { SendGridProvider } from './SendGridProvider';
import { AWSSESProvider } from './AWSSESProvider';
import { SMTPProvider } from './SMTPProvider';

export type ProviderType = 'GMAIL' | 'SENDGRID' | 'AWS_SES' | 'SMTP' | 'MOCK';

export class ProviderFactory {
  /**
   * Create email provider by type
   */
  static createProvider(type: ProviderType, name: string, config: ProviderConfig): EmailProvider {
    switch (type) {
      case 'GMAIL':
        return new GmailProvider(name, config as any);
      
      case 'SENDGRID':
        return new SendGridProvider(config as any);
      
      case 'AWS_SES':
        return new AWSSESProvider(config as any);
      
      case 'SMTP':
        return new SMTPProvider(config as any);
      
      case 'MOCK':
        return new MockProvider(config);
      
      default:
        throw new Error(`Unsupported provider type: ${type}`);
    }
  }

  /**
   * Create provider from configuration object
   */
  static createProviderFromConfig(providerConfig: {
    name: string;
    type: ProviderType;
    config: ProviderConfig;
  }): EmailProvider {
    return this.createProvider(providerConfig.type, providerConfig.name, providerConfig.config);
  }

  /**
   * Get available provider types
   */
  static getAvailableTypes(): ProviderType[] {
    return ['GMAIL', 'SENDGRID', 'AWS_SES', 'SMTP', 'MOCK'];
  }

  /**
   * Validate provider type
   */
  static isValidType(type: string): type is ProviderType {
    return this.getAvailableTypes().includes(type as ProviderType);
  }

  /**
   * Get provider type from string
   */
  static getProviderType(type: string): ProviderType {
    if (!this.isValidType(type)) {
      throw new Error(`Invalid provider type: ${type}`);
    }
    return type;
  }

  /**
   * Create multiple providers from configuration array
   */
  static createProviders(providersConfig: Array<{
    name: string;
    type: ProviderType;
    config: ProviderConfig;
  }>): Map<string, EmailProvider> {
    const providers = new Map<string, EmailProvider>();
    
    for (const providerConfig of providersConfig) {
      const provider = this.createProvider(
        providerConfig.type,
        providerConfig.name,
        providerConfig.config
      );
      providers.set(providerConfig.name, provider);
    }
    
    return providers;
  }

  /**
   * Get provider class by type
   */
  static getProviderClass(type: ProviderType): any {
    switch (type) {
      case 'GMAIL':
        return GmailProvider;
      case 'SENDGRID':
        return SendGridProvider;
      case 'AWS_SES':
        return AWSSESProvider;
      case 'SMTP':
        return SMTPProvider;
      case 'MOCK':
        return MockProvider;
      default:
        throw new Error(`Unsupported provider type: ${type}`);
    }
  }

  /**
   * Check if provider type is available
   */
  static isProviderAvailable(type: ProviderType): boolean {
    try {
      this.getProviderClass(type);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Get provider capabilities
   */
  static getProviderCapabilities(type: ProviderType): {
    supportsHtml: boolean;
    supportsText: boolean;
    supportsAttachments: boolean;
    supportsTemplates: boolean;
    supportsTracking: boolean;
    supportsBulk: boolean;
  } {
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
