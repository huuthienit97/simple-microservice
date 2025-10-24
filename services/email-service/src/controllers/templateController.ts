/**
 * Template Controller
 */

import { Request, Response } from 'express';
import { TemplateService } from '../services/templateService';
import { TemplateModel } from '../models/templateModel';

export class TemplateController {
  private templateService: TemplateService;
  private templateModel: TemplateModel;

  constructor(templateService: TemplateService, templateModel: TemplateModel) {
    this.templateService = templateService;
    this.templateModel = templateModel;
  }

  /**
   * List all templates
   */
  async listTemplates(req: Request, res: Response): Promise<void> {
    try {
      const { category, isActive, search, limit, offset } = req.query;

      const filters: any = {};
      if (category) filters.category = category;
      if (isActive !== undefined) filters.isActive = isActive === 'true';
      if (search) filters.search = search;

      const templates = await this.templateModel.listTemplates(
        filters,
        limit ? parseInt(limit as string) : undefined,
        offset ? parseInt(offset as string) : undefined
      );

      res.status(200).json({
        success: true,
        templates
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  /**
   * Get template by ID
   */
  async getTemplate(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      if (!id) {
        res.status(400).json({
          success: false,
          error: 'Template ID is required'
        });
        return;
      }

      const template = await this.templateModel.getTemplateById(id);

      if (!template) {
        res.status(404).json({
          success: false,
          error: 'Template not found'
        });
        return;
      }

      res.status(200).json({
        success: true,
        template
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  /**
   * Get template by name
   */
  async getTemplateByName(req: Request, res: Response): Promise<void> {
    try {
      const { name } = req.params;

      if (!name) {
        res.status(400).json({
          success: false,
          error: 'Template name is required'
        });
        return;
      }

      const template = await this.templateModel.getTemplateByName(name);

      if (!template) {
        res.status(404).json({
          success: false,
          error: 'Template not found'
        });
        return;
      }

      res.status(200).json({
        success: true,
        template
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  /**
   * Create new template
   */
  async createTemplate(req: Request, res: Response): Promise<void> {
    try {
      const {
        name,
        subject,
        htmlTemplate,
        textTemplate,
        variables,
        category,
        isActive
      } = req.body;

      if (!name || !subject || !htmlTemplate) {
        res.status(400).json({
          success: false,
          error: 'Missing required fields: name, subject, htmlTemplate'
        });
        return;
      }

      // Check if template name is unique
      const isUnique = await this.templateModel.isTemplateNameUnique(name);
      if (!isUnique) {
        res.status(409).json({
          success: false,
          error: 'Template name already exists'
        });
        return;
      }

      const template = await this.templateModel.createTemplate({
        name,
        subject,
        htmlTemplate,
        textTemplate,
        variables,
        category: category || 'transactional',
        isActive: isActive !== false
      });

      res.status(201).json({
        success: true,
        template
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  /**
   * Update template
   */
  async updateTemplate(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const updateData = req.body;

      if (!id) {
        res.status(400).json({
          success: false,
          error: 'Template ID is required'
        });
        return;
      }

      // Check if template exists
      const existingTemplate = await this.templateModel.getTemplateById(id);
      if (!existingTemplate) {
        res.status(404).json({
          success: false,
          error: 'Template not found'
        });
        return;
      }

      // Check name uniqueness if name is being updated
      if (updateData.name && updateData.name !== existingTemplate.name) {
        const isUnique = await this.templateModel.isTemplateNameUnique(updateData.name, id);
        if (!isUnique) {
          res.status(409).json({
            success: false,
            error: 'Template name already exists'
          });
          return;
        }
      }

      const template = await this.templateModel.updateTemplate(id, updateData);

      res.status(200).json({
        success: true,
        template
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  /**
   * Delete template
   */
  async deleteTemplate(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      if (!id) {
        res.status(400).json({
          success: false,
          error: 'Template ID is required'
        });
        return;
      }

      // Check if template exists
      const existingTemplate = await this.templateModel.getTemplateById(id);
      if (!existingTemplate) {
        res.status(404).json({
          success: false,
          error: 'Template not found'
        });
        return;
      }

      await this.templateModel.deleteTemplate(id);

      res.status(200).json({
        success: true,
        message: 'Template deleted successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  /**
   * Test template rendering
   */
  async testTemplate(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { sampleData } = req.body;

      if (!id) {
        res.status(400).json({
          success: false,
          error: 'Template ID is required'
        });
        return;
      }

      const template = await this.templateModel.getTemplateById(id);
      if (!template) {
        res.status(404).json({
          success: false,
          error: 'Template not found'
        });
        return;
      }

      const result = await this.templateService.testTemplate(template.name, sampleData || {});

      res.status(200).json({
        success: true,
        result
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  /**
   * Validate template syntax
   */
  async validateTemplate(req: Request, res: Response): Promise<void> {
    try {
      const { template } = req.body;

      if (!template) {
        res.status(400).json({
          success: false,
          error: 'Template content is required'
        });
        return;
      }

      const validation = this.templateService.validateTemplate(template);

      res.status(200).json({
        success: true,
        validation
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  /**
   * Activate template
   */
  async activateTemplate(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      if (!id) {
        res.status(400).json({
          success: false,
          error: 'Template ID is required'
        });
        return;
      }

      const template = await this.templateModel.activateTemplate(id);

      res.status(200).json({
        success: true,
        template
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  /**
   * Deactivate template
   */
  async deactivateTemplate(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      if (!id) {
        res.status(400).json({
          success: false,
          error: 'Template ID is required'
        });
        return;
      }

      const template = await this.templateModel.deactivateTemplate(id);

      res.status(200).json({
        success: true,
        template
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  /**
   * Clone template
   */
  async cloneTemplate(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { newName } = req.body;

      if (!id || !newName) {
        res.status(400).json({
          success: false,
          error: 'Template ID and newName are required'
        });
        return;
      }

      const template = await this.templateModel.cloneTemplate(id, newName);

      res.status(201).json({
        success: true,
        template
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  /**
   * Get template statistics
   */
  async getTemplateStats(_req: Request, res: Response): Promise<void> {
    try {
      const stats = await this.templateModel.getTemplateStats();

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
   * Get templates by category
   */
  async getTemplatesByCategory(req: Request, res: Response): Promise<void> {
    try {
      const { category } = req.params;

      if (!category) {
        res.status(400).json({
          success: false,
          error: 'Category is required'
        });
        return;
      }

      const templates = await this.templateModel.getTemplatesByCategory(category);

      res.status(200).json({
        success: true,
        templates
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  /**
   * Search templates
   */
  async searchTemplates(req: Request, res: Response): Promise<void> {
    try {
      const { query, limit } = req.query;

      if (!query) {
        res.status(400).json({
          success: false,
          error: 'Search query is required'
        });
        return;
      }

      const templates = await this.templateModel.searchTemplates(
        query as string,
        limit ? parseInt(limit as string) : 10
      );

      res.status(200).json({
        success: true,
        templates
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }
}
