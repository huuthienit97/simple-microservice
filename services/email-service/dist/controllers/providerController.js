"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProviderController = void 0;
class ProviderController {
    constructor(providerService, providerModel) {
        this.providerService = providerService;
        this.providerModel = providerModel;
    }
    async listProviders(_req, res) {
        try {
            const providers = await this.providerService.getAllProviderInfo();
            res.status(200).json({
                success: true,
                providers
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    async getActiveProvider(_req, res) {
        try {
            const activeProvider = this.providerService.getActiveProvider();
            if (!activeProvider) {
                res.status(404).json({
                    success: false,
                    error: 'No active provider found'
                });
                return;
            }
            res.status(200).json({
                success: true,
                provider: {
                    name: activeProvider.name,
                    type: activeProvider.type,
                    isReady: activeProvider.isReady()
                }
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    async getProvider(req, res) {
        try {
            const { name } = req.params;
            if (!name) {
                res.status(400).json({
                    success: false,
                    error: 'Provider name is required'
                });
                return;
            }
            const provider = this.providerService.getProvider(name);
            if (!provider) {
                res.status(404).json({
                    success: false,
                    error: 'Provider not found'
                });
                return;
            }
            res.status(200).json({
                success: true,
                provider: {
                    name: provider.name,
                    type: provider.type,
                    isReady: provider.isReady()
                }
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    async addProvider(req, res) {
        try {
            const { name, type, config, priority } = req.body;
            if (!name || !type || !config) {
                res.status(400).json({
                    success: false,
                    error: 'Missing required fields: name, type, config'
                });
                return;
            }
            const isUnique = await this.providerModel.isProviderNameUnique(name);
            if (!isUnique) {
                res.status(409).json({
                    success: false,
                    error: 'Provider name already exists'
                });
                return;
            }
            const success = await this.providerService.addProvider(name, type, config, priority);
            if (success) {
                res.status(201).json({
                    success: true,
                    message: 'Provider added successfully'
                });
            }
            else {
                res.status(500).json({
                    success: false,
                    error: 'Failed to add provider'
                });
            }
        }
        catch (error) {
            res.status(500).json({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    async updateProvider(req, res) {
        try {
            const { name } = req.params;
            const { config } = req.body;
            if (!name || !config) {
                res.status(400).json({
                    success: false,
                    error: 'Provider name and config are required'
                });
                return;
            }
            const success = await this.providerService.updateProviderConfig(name, config);
            if (success) {
                res.status(200).json({
                    success: true,
                    message: 'Provider configuration updated successfully'
                });
            }
            else {
                res.status(500).json({
                    success: false,
                    error: 'Failed to update provider configuration'
                });
            }
        }
        catch (error) {
            res.status(500).json({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    async activateProvider(req, res) {
        try {
            const { name } = req.params;
            if (!name) {
                res.status(400).json({
                    success: false,
                    error: 'Provider name is required'
                });
                return;
            }
            const success = await this.providerService.switchProvider(name);
            if (success) {
                res.status(200).json({
                    success: true,
                    message: `Provider ${name} activated successfully`
                });
            }
            else {
                res.status(500).json({
                    success: false,
                    error: 'Failed to activate provider'
                });
            }
        }
        catch (error) {
            res.status(500).json({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    async removeProvider(req, res) {
        try {
            const { name } = req.params;
            if (!name) {
                res.status(400).json({
                    success: false,
                    error: 'Provider name is required'
                });
                return;
            }
            const success = await this.providerService.removeProvider(name);
            if (success) {
                res.status(200).json({
                    success: true,
                    message: 'Provider removed successfully'
                });
            }
            else {
                res.status(500).json({
                    success: false,
                    error: 'Failed to remove provider'
                });
            }
        }
        catch (error) {
            res.status(500).json({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    async testProvider(req, res) {
        try {
            const { name } = req.params;
            if (!name) {
                res.status(400).json({
                    success: false,
                    error: 'Provider name is required'
                });
                return;
            }
            const isConnected = await this.providerService.testProvider(name);
            res.status(200).json({
                success: true,
                isConnected,
                message: isConnected ? 'Provider connection successful' : 'Provider connection failed'
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    async getProviderStats(req, res) {
        try {
            const { name } = req.params;
            if (!name) {
                res.status(400).json({
                    success: false,
                    error: 'Provider name is required'
                });
                return;
            }
            const stats = await this.providerService.getProviderStats(name);
            res.status(200).json({
                success: true,
                stats
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    async getProviderCapabilities(req, res) {
        try {
            const { name } = req.params;
            if (!name) {
                res.status(400).json({
                    success: false,
                    error: 'Provider name is required'
                });
                return;
            }
            const capabilities = this.providerService.getProviderCapabilities(name);
            if (!capabilities) {
                res.status(404).json({
                    success: false,
                    error: 'Provider not found'
                });
                return;
            }
            res.status(200).json({
                success: true,
                capabilities
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    async healthCheckProviders(_req, res) {
        try {
            const healthStatus = await this.providerService.healthCheckAllProviders();
            res.status(200).json({
                success: true,
                healthStatus: Object.fromEntries(healthStatus)
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    async getProviderStatsSummary(_req, res) {
        try {
            const stats = await this.providerModel.getProviderStats();
            res.status(200).json({
                success: true,
                stats
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    async updateProviderRateLimits(req, res) {
        try {
            const { id } = req.params;
            const { maxEmailsPerHour, maxEmailsPerDay } = req.body;
            if (!id || !maxEmailsPerHour || !maxEmailsPerDay) {
                res.status(400).json({
                    success: false,
                    error: 'Provider ID, maxEmailsPerHour, and maxEmailsPerDay are required'
                });
                return;
            }
            const provider = await this.providerModel.updateProviderRateLimits(id, maxEmailsPerHour, maxEmailsPerDay);
            res.status(200).json({
                success: true,
                provider
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    async getProviderHealthStatus(req, res) {
        try {
            const { name } = req.params;
            if (!name) {
                res.status(400).json({
                    success: false,
                    error: 'Provider name is required'
                });
                return;
            }
            const healthStatus = await this.providerModel.getProviderHealthStatus(name);
            res.status(200).json({
                success: true,
                healthStatus
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
}
exports.ProviderController = ProviderController;
//# sourceMappingURL=providerController.js.map