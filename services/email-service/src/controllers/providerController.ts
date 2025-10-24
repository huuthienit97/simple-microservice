/**
 * Provider Controller
 */

import { Request, Response } from 'express';
import { ProviderService } from '../services/providerService';
import { ProviderModel } from '../models/providerModel';

export class ProviderController {
  private providerService: ProviderService;
  private providerModel: ProviderModel;

  constructor(providerService: ProviderService, providerModel: ProviderModel) {
    this.providerService = providerService;
    this.providerModel = providerModel;
  }

  /**
   * List all providers
   */
  async listProviders(_req: Request, res: Response): Promise<void> {
    try {
      const providers = await this.providerService.getAllProviderInfo();

      res.status(200).json({
        success: true,
        providers
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  /**
   * Get active provider
   */
  async getActiveProvider(_req: Request, res: Response): Promise<void> {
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
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  /**
   * Get provider by name
   */
  async getProvider(req: Request, res: Response): Promise<void> {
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
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  /**
   * Add new provider
   */
  async addProvider(req: Request, res: Response): Promise<void> {
    try {
      const { name, type, config, priority } = req.body;

      if (!name || !type || !config) {
        res.status(400).json({
          success: false,
          error: 'Missing required fields: name, type, config'
        });
        return;
      }

      // Check if provider name is unique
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
      } else {
        res.status(500).json({
          success: false,
          error: 'Failed to add provider'
        });
      }
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  /**
   * Update provider configuration
   */
  async updateProvider(req: Request, res: Response): Promise<void> {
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
      } else {
        res.status(500).json({
          success: false,
          error: 'Failed to update provider configuration'
        });
      }
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  /**
   * Activate provider
   */
  async activateProvider(req: Request, res: Response): Promise<void> {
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
      } else {
        res.status(500).json({
          success: false,
          error: 'Failed to activate provider'
        });
      }
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  /**
   * Remove provider
   */
  async removeProvider(req: Request, res: Response): Promise<void> {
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
      } else {
        res.status(500).json({
          success: false,
          error: 'Failed to remove provider'
        });
      }
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  /**
   * Test provider connection
   */
  async testProvider(req: Request, res: Response): Promise<void> {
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
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  /**
   * Get provider statistics
   */
  async getProviderStats(req: Request, res: Response): Promise<void> {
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
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  /**
   * Get provider capabilities
   */
  async getProviderCapabilities(req: Request, res: Response): Promise<void> {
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
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  /**
   * Health check all providers
   */
  async healthCheckProviders(_req: Request, res: Response): Promise<void> {
    try {
      const healthStatus = await this.providerService.healthCheckAllProviders();

      res.status(200).json({
        success: true,
        healthStatus: Object.fromEntries(healthStatus)
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  /**
   * Get provider statistics summary
   */
  async getProviderStatsSummary(_req: Request, res: Response): Promise<void> {
    try {
      const stats = await this.providerModel.getProviderStats();

      res.status(200).json({
        success: true,
        stats
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  /**
   * Update provider rate limits
   */
  async updateProviderRateLimits(req: Request, res: Response): Promise<void> {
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

      const provider = await this.providerModel.updateProviderRateLimits(
        id,
        maxEmailsPerHour,
        maxEmailsPerDay
      );

      res.status(200).json({
        success: true,
        provider
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  /**
   * Get provider health status
   */
  async getProviderHealthStatus(req: Request, res: Response): Promise<void> {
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
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }
}
