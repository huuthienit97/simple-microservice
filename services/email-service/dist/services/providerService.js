"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProviderService = void 0;
const ProviderFactory_1 = require("../providers/ProviderFactory");
class ProviderService {
    constructor(providerModel, emailModel) {
        this.providers = new Map();
        this.activeProvider = null;
        this.providerModel = providerModel;
        this.emailModel = emailModel;
    }
    async initializeProviders() {
        try {
            const dbProviders = await this.providerModel.listProviders();
            for (const dbProvider of dbProviders) {
                try {
                    const provider = ProviderFactory_1.ProviderFactory.createProvider(dbProvider.type, dbProvider.name, dbProvider.config);
                    await provider.initialize(dbProvider.config);
                    this.providers.set(dbProvider.name, provider);
                    if (dbProvider.isActive) {
                        this.activeProvider = provider;
                    }
                }
                catch (error) {
                    console.error(`Failed to initialize provider ${dbProvider.name}:`, error);
                }
            }
            console.log(`Initialized ${this.providers.size} email providers`);
        }
        catch (error) {
            console.error('Failed to initialize providers:', error);
            throw error;
        }
    }
    getActiveProvider() {
        return this.activeProvider;
    }
    getProvider(name) {
        return this.providers.get(name) || null;
    }
    getProviderByName(name) {
        return this.getProvider(name);
    }
    getAllProviders() {
        return new Map(this.providers);
    }
    async switchProvider(name) {
        try {
            const provider = this.providers.get(name);
            if (!provider) {
                throw new Error(`Provider ${name} not found`);
            }
            const isConnected = await provider.testConnection();
            if (!isConnected) {
                throw new Error(`Provider ${name} is not available`);
            }
            await this.providerModel.activateProvider(name);
            this.activeProvider = provider;
            console.log(`Switched to provider: ${name}`);
            return true;
        }
        catch (error) {
            console.error(`Failed to switch to provider ${name}:`, error);
            return false;
        }
    }
    async sendWithProvider(providerName, emailData) {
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
        }
        catch (error) {
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error',
                provider: providerName,
                timestamp: new Date()
            };
        }
    }
    async sendWithFallback(emailData) {
        const providers = Array.from(this.providers.values())
            .sort((a, b) => {
            const aPriority = this.getProviderPriority(a.name);
            const bPriority = this.getProviderPriority(b.name);
            return aPriority - bPriority;
        });
        let lastError = '';
        for (const provider of providers) {
            try {
                const result = await provider.sendEmail(emailData);
                if (result.success) {
                    return result;
                }
                lastError = result.error || 'Unknown error';
            }
            catch (error) {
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
    async validateProviderConfig(providerName, config) {
        try {
            const provider = this.providers.get(providerName);
            if (!provider) {
                return false;
            }
            return provider.validateConfig(config);
        }
        catch (error) {
            console.error(`Failed to validate provider ${providerName}:`, error);
            return false;
        }
    }
    async testProvider(providerName) {
        try {
            const provider = this.providers.get(providerName);
            if (!provider) {
                return false;
            }
            return await provider.testConnection();
        }
        catch (error) {
            console.error(`Failed to test provider ${providerName}:`, error);
            return false;
        }
    }
    async getProviderStats(providerName) {
        try {
            const logs = await this.emailModel.getLogsByProvider(providerName);
            const usage = {
                totalSent: logs.length,
                successful: logs.filter((log) => log.status === 'SENT').length,
                failed: logs.filter((log) => log.status === 'FAILED').length,
                delivered: logs.filter((log) => log.status === 'DELIVERED').length
            };
            return {
                emailsSent: usage.totalSent,
                emailsDelivered: usage.delivered,
                emailsFailed: usage.failed,
                successRate: usage.totalSent > 0 ? (usage.successful / usage.totalSent) * 100 : 0,
                averageDeliveryTime: 0,
                lastActivity: usage.totalSent > 0 ? new Date() : undefined
            };
        }
        catch (error) {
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
    async getAllProviderInfo() {
        const dbProviders = await this.providerModel.listProviders();
        const providerInfo = [];
        for (const dbProvider of dbProviders) {
            const provider = this.providers.get(dbProvider.name);
            let isHealthy = false;
            let lastChecked = new Date();
            let error;
            if (provider) {
                try {
                    const status = await provider.getStatus();
                    isHealthy = status.isHealthy;
                    lastChecked = status.lastChecked;
                    error = status.error;
                }
                catch (err) {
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
    async addProvider(name, type, config, priority = 0) {
        try {
            const provider = ProviderFactory_1.ProviderFactory.createProvider(type, name, config);
            await provider.initialize(config);
            await this.providerModel.createProvider({
                name,
                type,
                config,
                priority,
                isActive: false
            });
            this.providers.set(name, provider);
            console.log(`Added provider: ${name}`);
            return true;
        }
        catch (error) {
            console.error(`Failed to add provider ${name}:`, error);
            return false;
        }
    }
    async removeProvider(name) {
        try {
            this.providers.delete(name);
            await this.providerModel.deleteProvider(name);
            if (this.activeProvider?.name === name) {
                const remainingProviders = Array.from(this.providers.values());
                if (remainingProviders.length > 0) {
                    await this.switchProvider(remainingProviders[0]?.name || '');
                }
                else {
                    this.activeProvider = null;
                }
            }
            console.log(`Removed provider: ${name}`);
            return true;
        }
        catch (error) {
            console.error(`Failed to remove provider ${name}:`, error);
            return false;
        }
    }
    async updateProviderConfig(name, config) {
        try {
            const provider = this.providers.get(name);
            if (!provider) {
                throw new Error(`Provider ${name} not found`);
            }
            if (!provider.validateConfig(config)) {
                throw new Error(`Invalid configuration for provider ${name}`);
            }
            provider.updateConfig(config);
            await provider.initialize(config);
            await this.providerModel.updateProviderConfig(name, config);
            console.log(`Updated configuration for provider: ${name}`);
            return true;
        }
        catch (error) {
            console.error(`Failed to update provider ${name}:`, error);
            return false;
        }
    }
    getProviderPriority(_providerName) {
        return 0;
    }
    async healthCheckAllProviders() {
        const results = new Map();
        for (const [name, provider] of this.providers) {
            try {
                const isHealthy = await provider.testConnection();
                results.set(name, isHealthy);
            }
            catch (error) {
                console.error(`Health check failed for provider ${name}:`, error);
                results.set(name, false);
            }
        }
        return results;
    }
    getProviderCapabilities(providerName) {
        const provider = this.providers.get(providerName);
        if (!provider) {
            return null;
        }
        return ProviderFactory_1.ProviderFactory.getProviderCapabilities(provider.type);
    }
}
exports.ProviderService = ProviderService;
//# sourceMappingURL=providerService.js.map