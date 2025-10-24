/**
 * Template Model for Database Operations
 */

import { PrismaClient, EmailTemplate, Prisma } from '@prisma/client';

export interface TemplateData {
  name: string;
  subject: string;
  htmlTemplate: string;
  textTemplate?: string;
  variables?: any;
  category?: string;
  isActive?: boolean;
}

export interface TemplateFilters {
  category?: string;
  isActive?: boolean;
  search?: string;
}

export interface TemplateStats {
  total: number;
  active: number;
  inactive: number;
  byCategory: Record<string, number>;
  recentTemplates: EmailTemplate[];
}

export class TemplateModel {
  private prisma: PrismaClient;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
  }

  /**
   * Create new template
   */
  async createTemplate(data: TemplateData): Promise<EmailTemplate> {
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

  /**
   * Get template by ID
   */
  async getTemplateById(id: string): Promise<EmailTemplate | null> {
    return this.prisma.emailTemplate.findUnique({
      where: { id }
    });
  }

  /**
   * Get template by name
   */
  async getTemplateByName(name: string): Promise<EmailTemplate | null> {
    return this.prisma.emailTemplate.findUnique({
      where: { name }
    });
  }

  /**
   * Update template
   */
  async updateTemplate(id: string, data: Partial<TemplateData>): Promise<EmailTemplate> {
    return this.prisma.emailTemplate.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date()
      }
    });
  }

  /**
   * Delete template
   */
  async deleteTemplate(id: string): Promise<EmailTemplate> {
    return this.prisma.emailTemplate.delete({
      where: { id }
    });
  }

  /**
   * List templates with filters
   */
  async listTemplates(filters?: TemplateFilters, limit?: number, offset?: number): Promise<EmailTemplate[]> {
    const whereClause: Prisma.EmailTemplateWhereInput = {};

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

  /**
   * Get template statistics
   */
  async getTemplateStats(): Promise<TemplateStats> {
    const [
      total,
      active,
      byCategory,
      recentTemplates
    ] = await Promise.all([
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
      }, {} as Record<string, number>),
      recentTemplates
    };
  }

  /**
   * Activate template
   */
  async activateTemplate(id: string): Promise<EmailTemplate> {
    return this.prisma.emailTemplate.update({
      where: { id },
      data: {
        isActive: true,
        updatedAt: new Date()
      }
    });
  }

  /**
   * Deactivate template
   */
  async deactivateTemplate(id: string): Promise<EmailTemplate> {
    return this.prisma.emailTemplate.update({
      where: { id },
      data: {
        isActive: false,
        updatedAt: new Date()
      }
    });
  }

  /**
   * Clone template
   */
  async cloneTemplate(id: string, newName: string): Promise<EmailTemplate> {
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
      isActive: false // Clone as inactive by default
    });
  }

  /**
   * Get templates by category
   */
  async getTemplatesByCategory(category: string): Promise<EmailTemplate[]> {
    return this.prisma.emailTemplate.findMany({
      where: {
        category,
        isActive: true
      },
      orderBy: { name: 'asc' }
    });
  }

  /**
   * Search templates
   */
  async searchTemplates(query: string, limit: number = 10): Promise<EmailTemplate[]> {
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

  /**
   * Get template usage count
   */
  async getTemplateUsageCount(templateId: string): Promise<number> {
    return this.prisma.emailQueue.count({
      where: { templateId }
    });
  }

  /**
   * Get most used templates
   */
  async getMostUsedTemplates(limit: number = 10): Promise<Array<{
    template: EmailTemplate;
    usageCount: number;
  }>> {
    const usageStats = await this.prisma.emailQueue.groupBy({
      by: ['templateId'],
      _count: true,
      orderBy: { _count: { templateId: 'desc' } },
      take: limit
    });

    const templateIds = usageStats.map(stat => stat.templateId).filter(Boolean) as string[];
    const templates = await this.prisma.emailTemplate.findMany({
      where: { id: { in: templateIds } }
    });

    return usageStats.map(stat => ({
      template: templates.find(t => t.id === stat.templateId)!,
      usageCount: stat._count
    })).filter(item => item.template);
  }

  /**
   * Validate template name uniqueness
   */
  async isTemplateNameUnique(name: string, excludeId?: string): Promise<boolean> {
    const whereClause: Prisma.EmailTemplateWhereInput = { name };
    
    if (excludeId) {
      whereClause.id = { not: excludeId };
    }

    const count = await this.prisma.emailTemplate.count({ where: whereClause });
    return count === 0;
  }

  /**
   * Get template variables
   */
  async getTemplateVariables(templateId: string): Promise<any> {
    const template = await this.getTemplateById(templateId);
    return template?.variables || {};
  }

  /**
   * Update template variables
   */
  async updateTemplateVariables(templateId: string, variables: any): Promise<EmailTemplate> {
    return this.prisma.emailTemplate.update({
      where: { id: templateId },
      data: {
        variables,
        updatedAt: new Date()
      }
    });
  }
}
