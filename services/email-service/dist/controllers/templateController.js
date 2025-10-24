"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TemplateController = void 0;
class TemplateController {
    constructor(templateService, templateModel) {
        this.templateService = templateService;
        this.templateModel = templateModel;
    }
    async listTemplates(req, res) {
        try {
            const { category, isActive, search, limit, offset } = req.query;
            const filters = {};
            if (category)
                filters.category = category;
            if (isActive !== undefined)
                filters.isActive = isActive === 'true';
            if (search)
                filters.search = search;
            const templates = await this.templateModel.listTemplates(filters, limit ? parseInt(limit) : undefined, offset ? parseInt(offset) : undefined);
            res.status(200).json({
                success: true,
                templates
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    async getTemplate(req, res) {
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
        }
        catch (error) {
            res.status(500).json({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    async getTemplateByName(req, res) {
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
        }
        catch (error) {
            res.status(500).json({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    async createTemplate(req, res) {
        try {
            const { name, subject, htmlTemplate, textTemplate, variables, category, isActive } = req.body;
            if (!name || !subject || !htmlTemplate) {
                res.status(400).json({
                    success: false,
                    error: 'Missing required fields: name, subject, htmlTemplate'
                });
                return;
            }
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
        }
        catch (error) {
            res.status(500).json({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    async updateTemplate(req, res) {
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
            const existingTemplate = await this.templateModel.getTemplateById(id);
            if (!existingTemplate) {
                res.status(404).json({
                    success: false,
                    error: 'Template not found'
                });
                return;
            }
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
        }
        catch (error) {
            res.status(500).json({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    async deleteTemplate(req, res) {
        try {
            const { id } = req.params;
            if (!id) {
                res.status(400).json({
                    success: false,
                    error: 'Template ID is required'
                });
                return;
            }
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
        }
        catch (error) {
            res.status(500).json({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    async testTemplate(req, res) {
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
        }
        catch (error) {
            res.status(500).json({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    async validateTemplate(req, res) {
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
        }
        catch (error) {
            res.status(500).json({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    async activateTemplate(req, res) {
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
        }
        catch (error) {
            res.status(500).json({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    async deactivateTemplate(req, res) {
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
        }
        catch (error) {
            res.status(500).json({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    async cloneTemplate(req, res) {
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
        }
        catch (error) {
            res.status(500).json({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    async getTemplateStats(_req, res) {
        try {
            const stats = await this.templateModel.getTemplateStats();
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
    async getTemplatesByCategory(req, res) {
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
        }
        catch (error) {
            res.status(500).json({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    async searchTemplates(req, res) {
        try {
            const { query, limit } = req.query;
            if (!query) {
                res.status(400).json({
                    success: false,
                    error: 'Search query is required'
                });
                return;
            }
            const templates = await this.templateModel.searchTemplates(query, limit ? parseInt(limit) : 10);
            res.status(200).json({
                success: true,
                templates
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
exports.TemplateController = TemplateController;
//# sourceMappingURL=templateController.js.map