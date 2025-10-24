"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TemplateModel = void 0;
class TemplateModel {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createTemplate(data) {
        return this.prisma.emailTemplate.create({
            data: {
                name: data.name,
                subject: data.subject,
                htmlTemplate: data.htmlTemplate,
                textTemplate: data.textTemplate || null,
                variables: data.variables,
                category: data.category || 'transactional',
                isActive: data.isActive !== false
            }
        });
    }
    async getTemplateById(id) {
        return this.prisma.emailTemplate.findUnique({
            where: { id }
        });
    }
    async getTemplateByName(name) {
        return this.prisma.emailTemplate.findUnique({
            where: { name }
        });
    }
    async updateTemplate(id, data) {
        return this.prisma.emailTemplate.update({
            where: { id },
            data: {
                ...data,
                updatedAt: new Date()
            }
        });
    }
    async deleteTemplate(id) {
        return this.prisma.emailTemplate.delete({
            where: { id }
        });
    }
    async listTemplates(filters, limit, offset) {
        const whereClause = {};
        if (filters?.category) {
            whereClause.category = filters.category;
        }
        if (filters?.isActive !== undefined) {
            whereClause.isActive = filters.isActive;
        }
        if (filters?.search) {
            whereClause.OR = [
                { name: { contains: filters.search, mode: 'insensitive' } },
                { subject: { contains: filters.search, mode: 'insensitive' } }
            ];
        }
        return this.prisma.emailTemplate.findMany({
            where: whereClause,
            orderBy: { createdAt: 'desc' },
            ...(limit && { take: limit }),
            ...(offset && { skip: offset })
        });
    }
    async getTemplateStats() {
        const [total, active, byCategory, recentTemplates] = await Promise.all([
            this.prisma.emailTemplate.count(),
            this.prisma.emailTemplate.count({ where: { isActive: true } }),
            this.prisma.emailTemplate.groupBy({
                by: ['category'],
                _count: true
            }),
            this.prisma.emailTemplate.findMany({
                orderBy: { createdAt: 'desc' },
                take: 5
            })
        ]);
        return {
            total,
            active,
            inactive: total - active,
            byCategory: byCategory.reduce((acc, item) => {
                acc[item.category] = item._count;
                return acc;
            }, {}),
            recentTemplates
        };
    }
    async activateTemplate(id) {
        return this.prisma.emailTemplate.update({
            where: { id },
            data: {
                isActive: true,
                updatedAt: new Date()
            }
        });
    }
    async deactivateTemplate(id) {
        return this.prisma.emailTemplate.update({
            where: { id },
            data: {
                isActive: false,
                updatedAt: new Date()
            }
        });
    }
    async cloneTemplate(id, newName) {
        const original = await this.getTemplateById(id);
        if (!original) {
            throw new Error('Template not found');
        }
        return this.createTemplate({
            name: newName,
            subject: original.subject,
            htmlTemplate: original.htmlTemplate,
            textTemplate: original.textTemplate || undefined,
            variables: original.variables,
            category: original.category,
            isActive: false
        });
    }
    async getTemplatesByCategory(category) {
        return this.prisma.emailTemplate.findMany({
            where: {
                category,
                isActive: true
            },
            orderBy: { name: 'asc' }
        });
    }
    async searchTemplates(query, limit = 10) {
        return this.prisma.emailTemplate.findMany({
            where: {
                OR: [
                    { name: { contains: query, mode: 'insensitive' } },
                    { subject: { contains: query, mode: 'insensitive' } },
                    { htmlTemplate: { contains: query, mode: 'insensitive' } }
                ]
            },
            orderBy: { createdAt: 'desc' },
            take: limit
        });
    }
    async getTemplateUsageCount(templateId) {
        return this.prisma.emailQueue.count({
            where: { templateId }
        });
    }
    async getMostUsedTemplates(limit = 10) {
        const usageStats = await this.prisma.emailQueue.groupBy({
            by: ['templateId'],
            _count: true,
            orderBy: { _count: { templateId: 'desc' } },
            take: limit
        });
        const templateIds = usageStats.map(stat => stat.templateId).filter(Boolean);
        const templates = await this.prisma.emailTemplate.findMany({
            where: { id: { in: templateIds } }
        });
        return usageStats.map(stat => ({
            template: templates.find(t => t.id === stat.templateId),
            usageCount: stat._count
        })).filter(item => item.template);
    }
    async isTemplateNameUnique(name, excludeId) {
        const whereClause = { name };
        if (excludeId) {
            whereClause.id = { not: excludeId };
        }
        const count = await this.prisma.emailTemplate.count({ where: whereClause });
        return count === 0;
    }
    async getTemplateVariables(templateId) {
        const template = await this.getTemplateById(templateId);
        return template?.variables || {};
    }
    async updateTemplateVariables(templateId, variables) {
        return this.prisma.emailTemplate.update({
            where: { id: templateId },
            data: {
                variables,
                updatedAt: new Date()
            }
        });
    }
}
exports.TemplateModel = TemplateModel;
//# sourceMappingURL=templateModel.js.map