/**
 * Provider Service for managing email providers
 */

import { EmailProvider, EmailData, EmailResult, ProviderConfig } from '../providers/EmailProvider';
import { ProviderFactory, ProviderType } from '../providers/ProviderFactory';
import { ProviderModel } from '../models/providerModel';
import { EmailModel } from '../models/emailModel';

export interface ProviderInfo {
  id: string;
  name: string;
  type: string;
  isActive: boolean;
  priority: number;
  isHealthy: boolean;
  lastChecked: Date;
  error?: string;
}

export interface ProviderStats {
  emailsSent: number;
  emailsDelivered: number;
  emailsFailed: number;
  successRate: number;
  averageDeliveryTime: number;
  lastActivity?: Date;
}

export class ProviderService {
  private providerModel: ProviderModel;
  private emailModel: EmailModel;
  private providers: Map<string, EmailProvider> = new Map();
  private activeProvider: EmailProvider | null = null;

  constructor(providerModel: ProviderModel, emailModel: EmailModel) {
    this.providerModel = providerModel;
    this.emailModel = emailModel;
  }

  /**
   * Initialize all providers
   */
  async initializeProviders(): Promise<void> {
    try {
      const dbProviders = await this.providerModel.listProviders();
      
      for (const dbProvider of dbProviders) {
        try {
          const provider = ProviderFactory.createProvider(
            dbProvider.type as ProviderType,
            dbProvider.name,
            dbProvider.config as ProviderConfig
          );

          await provider.initialize(dbProvider.config as ProviderConfig);
          this.providers.set(dbProvider.name, provider);

          // Set active provider
          if (dbProvider.isActive) {
            this.activeProvider = provider;
          }
        } catch (error) {
          console.error(`Failed to initialize provider ${dbProvider.name}:`, error);
        }
      }

      console.log(`Initialized ${this.providers.size} email providers`);
    } catch (error) {
      console.error('Failed to initialize providers:', error);
      throw error;
    }
  }

  /**
   * Get active provider
   */
  getActiveProvider(): EmailProvider | null {
    return this.activeProvider;
  }

  /**
   * Get provider by name
   */
  getProvider(name: string): EmailProvider | null {
    return this.providers.get(name) || null;
  }

  /**
   * Get provider by name (alias for getProvider)
   */
  getProviderByName(name: string): EmailProvider | null {
    return this.getProvider(name);
  }

  /**
   * Get all providers
   */
  getAllProviders(): Map<string, EmailProvider> {
    return new Map(this.providers);
  }

  /**
   * Switch to different provider
   */
  async switchProvider(name: string): Promise<boolean> {
    try {
      const provider = this.providers.get(name);
      if (!provider) {
        throw new Error(`Provider ${name} not found`);
      }

      // Test provider connection
      const isConnected = await provider.testConnection();
      if (!isConnected) {
        throw new Error(`Provider ${name} is not available`);
      }

      // Update database
      await this.providerModel.activateProvider(name);
      
      // Update active provider
      this.activeProvider = provider;

      console.log(`Switched to provider: ${name}`);
      return true;
    } catch (error) {
      console.error(`Failed to switch to provider ${name}:`, error);
      return false;
    }
  }

  /**
   * Send email with specific provider
   */
  async sendWithProvider(providerName: string, emailData: EmailData): Promise<EmailResult> {
    const provider = this.providers.get(providerName);
    if (!provider) {
      return {
        success: false,
        error: `Provider ${providerName} not found`,
        provider: providerName,
        timestamp: new Date()
      };
    }

    try {
      return await provider.sendEmail(emailData);
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        provider: providerName,
        timestamp: new Date()
      };
    }
  }

  /**
   * Send email with fallback mechanism
   */
  async sendWithFallback(emailData: EmailData): Promise<EmailResult> {
    const providers = Array.from(this.providers.values())
      .sort((a, b) => {
        // Sort by priority (lower number = higher priority)
        const aPriority = this.getProviderPriority(a.name);
        const bPriority = this.getProviderPriority(b.name);
        return aPriority - bPriority;
      });

    let lastError: string = '';

    for (const provider of providers) {
      try {
        const result = await provider.sendEmail(emailData);
        if (result.success) {
          return result;
        }
        lastError = result.error || 'Unknown error';
      } catch (error) {
        lastError = error instanceof Error ? error.message : 'Unknown error';
        console.error(`Provider ${provider.name} failed:`, error);
      }
    }

    return {
      success: false,
      error: `All providers failed. Last error: ${lastError}`,
      provider: 'fallback',
      timestamp: new Date()
    };
  }

  /**
   * Validate provider configuration
   */
  async validateProviderConfig(providerName: string, config: ProviderConfig): Promise<boolean> {
    try {
      const provider = this.providers.get(providerName);
      if (!provider) {
        return false;
      }

      return provider.validateConfig(config);
    } catch (error) {
      console.error(`Failed to validate provider ${providerName}:`, error);
      return false;
    }
  }

  /**
   * Test provider connection
   */
  async testProvider(providerName: string): Promise<boolean> {
    try {
      const provider = this.providers.get(providerName);
      if (!provider) {
        return false;
      }

      return await provider.testConnection();
    } catch (error) {
      console.error(`Failed to test provider ${providerName}:`, error);
      return false;
    }
  }

  /**
   * Get provider statistics
   */
  async getProviderStats(providerName: string): Promise<ProviderStats> {
    try {
      // Get usage stats from email logs
      const logs = await this.emailModel.getLogsByProvider(providerName);
      const usage = {
        totalSent: logs.length,
        successful: logs.filter((log: any) => log.status === 'SENT').length,
        failed: logs.filter((log: any) => log.status === 'FAILED').length,
        delivered: logs.filter((log: any) => log.status === 'DELIVERED').length
      };

      return {
        emailsSent: usage.totalSent,
        emailsDelivered: usage.delivered,
        emailsFailed: usage.failed,
        successRate: usage.totalSent > 0 ? (usage.successful / usage.totalSent) * 100 : 0,
        averageDeliveryTime: 0, // Will be calculated from tracking data
        lastActivity: usage.totalSent > 0 ? new Date() : undefined
      };
    } catch (error) {
      console.error(`Failed to get stats for provider ${providerName}:`, error);
      return {
        emailsSent: 0,
        emailsDelivered: 0,
        emailsFailed: 0,
        successRate: 0,
        averageDeliveryTime: 0
      };
    }
  }

  /**
   * Get all provider information
   */
  async getAllProviderInfo(): Promise<ProviderInfo[]> {
    const dbProviders = await this.providerModel.listProviders();
    const providerInfo: ProviderInfo[] = [];

    for (const dbProvider of dbProviders) {
      const provider = this.providers.get(dbProvider.name);
      let isHealthy = false;
      let lastChecked = new Date();
      let error: string | undefined;

      if (provider) {
        try {
          const status = await provider.getStatus();
          isHealthy = status.isHealthy;
          lastChecked = status.lastChecked;
          error = status.error;
        } catch (err) {
          error = err instanceof Error ? err.message : 'Unknown error';
        }
      }

      providerInfo.push({
        id: dbProvider.id,
        name: dbProvider.name,
        type: dbProvider.type,
        isActive: dbProvider.isActive,
        priority: dbProvider.priority,
        isHealthy,
        lastChecked,
        error
      });
    }

    return providerInfo;
  }

  /**
   * Add new provider
   */
  async addProvider(
    name: string,
    type: ProviderType,
    config: ProviderConfig,
    priority: number = 0
  ): Promise<boolean> {
    try {
      // Create provider instance
      const provider = ProviderFactory.createProvider(type, name, config);
      await provider.initialize(config);

      // Add to database
      await this.providerModel.createProvider({
        name,
        type,
        config,
        priority,
        isActive: false
      });

      // Add to providers map
      this.providers.set(name, provider);

      console.log(`Added provider: ${name}`);
      return true;
    } catch (error) {
      console.error(`Failed to add provider ${name}:`, error);
      return false;
    }
  }

  /**
   * Remove provider
   */
  async removeProvider(name: string): Promise<boolean> {
    try {
      // Remove from providers map
      this.providers.delete(name);

      // Remove from database
      await this.providerModel.deleteProvider(name);

      // If this was the active provider, switch to another
      if (this.activeProvider?.name === name) {
        const remainingProviders = Array.from(this.providers.values());
        if (remainingProviders.length > 0) {
          await this.switchProvider(remainingProviders[0]?.name || '');
        } else {
          this.activeProvider = null;
        }
      }

      console.log(`Removed provider: ${name}`);
      return true;
    } catch (error) {
      console.error(`Failed to remove provider ${name}:`, error);
      return false;
    }
  }

  /**
   * Update provider configuration
   */
  async updateProviderConfig(name: string, config: ProviderConfig): Promise<boolean> {
    try {
      const provider = this.providers.get(name);
      if (!provider) {
        throw new Error(`Provider ${name} not found`);
      }

      // Validate configuration
      if (!provider.validateConfig(config)) {
        throw new Error(`Invalid configuration for provider ${name}`);
      }

      // Update provider
      provider.updateConfig(config);
      await provider.initialize(config);

      // Update database
      await this.providerModel.updateProviderConfig(name, config);

      console.log(`Updated configuration for provider: ${name}`);
      return true;
    } catch (error) {
      console.error(`Failed to update provider ${name}:`, error);
      return false;
    }
  }

  /**
   * Get provider priority
   */
  private getProviderPriority(_providerName: string): number {
    // This would typically come from the database
    // For now, return a default priority
    return 0;
  }

  /**
   * Health check all providers
   */
  async healthCheckAllProviders(): Promise<Map<string, boolean>> {
    const results = new Map<string, boolean>();

    for (const [name, provider] of this.providers) {
      try {
        const isHealthy = await provider.testConnection();
        results.set(name, isHealthy);
      } catch (error) {
        console.error(`Health check failed for provider ${name}:`, error);
        results.set(name, false);
      }
    }

    return results;
  }

  /**
   * Get provider capabilities
   */
  getProviderCapabilities(providerName: string): any {
    const provider = this.providers.get(providerName);
    if (!provider) {
      return null;
    }

    return ProviderFactory.getProviderCapabilities(provider.type as ProviderType);
  }
}
