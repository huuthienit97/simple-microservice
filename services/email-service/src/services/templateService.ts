/**
 * Template Service with Handlebars Engine
 */

import Handlebars from 'handlebars';
import { PrismaClient } from '@prisma/client';
import { readFileSync, existsSync } from 'fs';
// import { join } from 'path';

export interface TemplateData {
  [key: string]: any;
}

export interface RenderedTemplate {
  html: string;
  text?: string;
  subject: string;
}

export interface TemplateValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export class TemplateService {
  private prisma: PrismaClient;
  private handlebars: typeof Handlebars;
  private customHelpers: Map<string, Handlebars.HelperDelegate> = new Map();

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
    this.handlebars = Handlebars.create();
    this.registerDefaultHelpers();
  }

  /**
   * Register default Handlebars helpers
   */
  private registerDefaultHelpers(): void {
    // Date formatting helper
    this.handlebars.registerHelper('formatDate', (date: Date | string, format?: string) => {
      const d = new Date(date);
      if (isNaN(d.getTime())) return date;
      
      if (format === 'iso') {
        return d.toISOString();
      } else if (format === 'date') {
        return d.toLocaleDateString();
      } else if (format === 'time') {
        return d.toLocaleTimeString();
      } else {
        return d.toLocaleString();
      }
    });

    // Currency formatting helper
    this.handlebars.registerHelper('formatCurrency', (amount: number, currency: string = 'USD') => {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currency
      }).format(amount);
    });

    // Uppercase helper
    this.handlebars.registerHelper('uppercase', (str: string) => {
      return str ? str.toUpperCase() : '';
    });

    // Lowercase helper
    this.handlebars.registerHelper('lowercase', (str: string) => {
      return str ? str.toLowerCase() : '';
    });

    // Capitalize helper
    this.handlebars.registerHelper('capitalize', (str: string) => {
      return str ? str.charAt(0).toUpperCase() + str.slice(1).toLowerCase() : '';
    });

    // Truncate helper
    this.handlebars.registerHelper('truncate', (str: string, length: number, suffix: string = '...') => {
      if (!str || str.length <= length) return str;
      return str.substring(0, length) + suffix;
    });

    // Conditional helper
    this.handlebars.registerHelper('ifEquals', (arg1: any, arg2: any, options: any) => {
      return (arg1 === arg2) ? options.fn(this) : options.inverse(this);
    });

    // Math helpers
    this.handlebars.registerHelper('add', (a: number, b: number) => a + b);
    this.handlebars.registerHelper('subtract', (a: number, b: number) => a - b);
    this.handlebars.registerHelper('multiply', (a: number, b: number) => a * b);
    this.handlebars.registerHelper('divide', (a: number, b: number) => a / b);
  }

  /**
   * Register custom helper
   */
  registerHelper(name: string, helper: Handlebars.HelperDelegate): void {
    this.handlebars.registerHelper(name, helper);
    this.customHelpers.set(name, helper);
  }

  /**
   * Unregister custom helper
   */
  unregisterHelper(name: string): void {
    this.handlebars.unregisterHelper(name);
    this.customHelpers.delete(name);
  }

  /**
   * Render template with data
   */
  async renderTemplate(templateName: string, data: TemplateData): Promise<RenderedTemplate> {
    try {
      const template = await this.getTemplate(templateName);
      if (!template) {
        throw new Error(`Template not found: ${templateName}`);
      }

      const htmlTemplate = this.handlebars.compile(template.htmlTemplate);
      const textTemplate = template.textTemplate ? this.handlebars.compile(template.textTemplate) : null;
      const subjectTemplate = this.handlebars.compile(template.subject);

      const result: RenderedTemplate = {
        html: htmlTemplate(data),
        subject: subjectTemplate(data)
      };

      if (textTemplate) {
        result.text = textTemplate(data);
      }

      return result;
    } catch (error) {
      throw new Error(`Failed to render template ${templateName}: ${error}`);
    }
  }

  /**
   * Validate template syntax
   */
  validateTemplate(template: string): TemplateValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    try {
      this.handlebars.compile(template);
    } catch (error) {
      errors.push(`Template compilation error: ${error}`);
    }

    // Check for common issues
    if (template.includes('{{#if') && !template.includes('{{/if}}')) {
      errors.push('Unclosed {{#if}} block');
    }

    if (template.includes('{{#each') && !template.includes('{{/each}}')) {
      errors.push('Unclosed {{#each}} block');
    }

    if (template.includes('{{#unless') && !template.includes('{{/unless}}')) {
      errors.push('Unclosed {{#unless}} block');
    }

    // Check for undefined variables
    const variableRegex = /\{\{([^}]+)\}\}/g;
    const matches = template.match(variableRegex);
    if (matches) {
      matches.forEach(match => {
        const variable = match.replace(/\{\{|\}\}/g, '').trim();
        if (variable.includes(' ')) {
          warnings.push(`Complex expression in template: ${match}`);
        }
      });
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }

  /**
   * Get template by name
   */
  async getTemplate(name: string) {
    return this.prisma.emailTemplate.findUnique({
      where: { name }
    });
  }

  /**
   * Get template by ID
   */
  async getTemplateById(id: string) {
    return this.prisma.emailTemplate.findUnique({
      where: { id }
    });
  }

  /**
   * Create new template
   */
  async createTemplate(template: {
    name: string;
    subject: string;
    htmlTemplate: string;
    textTemplate?: string;
    variables?: any;
    category?: string;
  }) {
    // Validate template syntax
    const htmlValidation = this.validateTemplate(template.htmlTemplate);
    if (!htmlValidation.isValid) {
      throw new Error(`Invalid HTML template: ${htmlValidation.errors.join(', ')}`);
    }

    if (template.textTemplate) {
      const textValidation = this.validateTemplate(template.textTemplate);
      if (!textValidation.isValid) {
        throw new Error(`Invalid text template: ${textValidation.errors.join(', ')}`);
      }
    }

    return this.prisma.emailTemplate.create({
      data: {
        name: template.name,
        subject: template.subject,
        htmlTemplate: template.htmlTemplate,
        textTemplate: template.textTemplate || null,
        variables: template.variables,
        category: template.category || 'transactional'
      }
    });
  }

  /**
   * Update existing template
   */
  async updateTemplate(id: string, template: {
    name?: string;
    subject?: string;
    htmlTemplate?: string;
    textTemplate?: string;
    variables?: any;
    category?: string;
    isActive?: boolean;
  }) {
    // Validate template syntax if provided
    if (template.htmlTemplate) {
      const htmlValidation = this.validateTemplate(template.htmlTemplate);
      if (!htmlValidation.isValid) {
        throw new Error(`Invalid HTML template: ${htmlValidation.errors.join(', ')}`);
      }
    }

    if (template.textTemplate) {
      const textValidation = this.validateTemplate(template.textTemplate);
      if (!textValidation.isValid) {
        throw new Error(`Invalid text template: ${textValidation.errors.join(', ')}`);
      }
    }

    return this.prisma.emailTemplate.update({
      where: { id },
      data: template
    });
  }

  /**
   * Delete template
   */
  async deleteTemplate(id: string) {
    return this.prisma.emailTemplate.delete({
      where: { id }
    });
  }

  /**
   * List all templates
   */
  async listTemplates(filters?: {
    category?: string;
    isActive?: boolean;
  }) {
    return this.prisma.emailTemplate.findMany({
      where: filters || undefined,
      orderBy: { createdAt: 'desc' }
    });
  }

  /**
   * Load template from file
   */
  async loadTemplateFromFile(templateName: string, filePath: string) {
    try {
      if (!existsSync(filePath)) {
        throw new Error(`Template file not found: ${filePath}`);
      }

      const content = readFileSync(filePath, 'utf-8');
      
      // Try to parse as JSON first (for structured templates)
      try {
        const templateData = JSON.parse(content);
        return this.createTemplate({
          name: templateName,
          subject: templateData.subject || 'Email Template',
          htmlTemplate: templateData.html || content,
          textTemplate: templateData.text,
          variables: templateData.variables,
          category: templateData.category || 'transactional'
        });
      } catch {
        // If not JSON, treat as plain HTML template
        return this.createTemplate({
          name: templateName,
          subject: 'Email Template',
          htmlTemplate: content,
          category: 'transactional'
        });
      }
    } catch (error) {
      throw new Error(`Failed to load template from file: ${error}`);
    }
  }

  /**
   * Test template rendering with sample data
   */
  async testTemplate(templateName: string, sampleData: TemplateData) {
    try {
      const result = await this.renderTemplate(templateName, sampleData);
      
      return {
        success: true,
        rendered: result,
        sampleData
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        sampleData
      };
    }
  }

  /**
   * Get template statistics
   */
  async getTemplateStats() {
    const total = await this.prisma.emailTemplate.count();
    const active = await this.prisma.emailTemplate.count({
      where: { isActive: true }
    });
    const byCategory = await this.prisma.emailTemplate.groupBy({
      by: ['category'],
      _count: true
    });

    return {
      total,
      active,
      inactive: total - active,
      byCategory: byCategory.reduce((acc, item) => {
        acc[item.category] = item._count;
        return acc;
      }, {} as Record<string, number>)
    };
  }

  /**
   * Clone template
   */
  async cloneTemplate(id: string, newName: string) {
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
      category: original.category
    });
  }
}
