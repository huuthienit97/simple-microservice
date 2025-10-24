"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TemplateService = void 0;
const handlebars_1 = __importDefault(require("handlebars"));
const fs_1 = require("fs");
class TemplateService {
    constructor(prisma) {
        this.customHelpers = new Map();
        this.prisma = prisma;
        this.handlebars = handlebars_1.default.create();
        this.registerDefaultHelpers();
    }
    registerDefaultHelpers() {
        this.handlebars.registerHelper('formatDate', (date, format) => {
            const d = new Date(date);
            if (isNaN(d.getTime()))
                return date;
            if (format === 'iso') {
                return d.toISOString();
            }
            else if (format === 'date') {
                return d.toLocaleDateString();
            }
            else if (format === 'time') {
                return d.toLocaleTimeString();
            }
            else {
                return d.toLocaleString();
            }
        });
        this.handlebars.registerHelper('formatCurrency', (amount, currency = 'USD') => {
            return new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: currency
            }).format(amount);
        });
        this.handlebars.registerHelper('uppercase', (str) => {
            return str ? str.toUpperCase() : '';
        });
        this.handlebars.registerHelper('lowercase', (str) => {
            return str ? str.toLowerCase() : '';
        });
        this.handlebars.registerHelper('capitalize', (str) => {
            return str ? str.charAt(0).toUpperCase() + str.slice(1).toLowerCase() : '';
        });
        this.handlebars.registerHelper('truncate', (str, length, suffix = '...') => {
            if (!str || str.length <= length)
                return str;
            return str.substring(0, length) + suffix;
        });
        this.handlebars.registerHelper('ifEquals', (arg1, arg2, options) => {
            return (arg1 === arg2) ? options.fn(this) : options.inverse(this);
        });
        this.handlebars.registerHelper('add', (a, b) => a + b);
        this.handlebars.registerHelper('subtract', (a, b) => a - b);
        this.handlebars.registerHelper('multiply', (a, b) => a * b);
        this.handlebars.registerHelper('divide', (a, b) => a / b);
    }
    registerHelper(name, helper) {
        this.handlebars.registerHelper(name, helper);
        this.customHelpers.set(name, helper);
    }
    unregisterHelper(name) {
        this.handlebars.unregisterHelper(name);
        this.customHelpers.delete(name);
    }
    async renderTemplate(templateName, data) {
        try {
            const template = await this.getTemplate(templateName);
            if (!template) {
                throw new Error(`Template not found: ${templateName}`);
            }
            const htmlTemplate = this.handlebars.compile(template.htmlTemplate);
            const textTemplate = template.textTemplate ? this.handlebars.compile(template.textTemplate) : null;
            const subjectTemplate = this.handlebars.compile(template.subject);
            const result = {
                html: htmlTemplate(data),
                subject: subjectTemplate(data)
            };
            if (textTemplate) {
                result.text = textTemplate(data);
            }
            return result;
        }
        catch (error) {
            throw new Error(`Failed to render template ${templateName}: ${error}`);
        }
    }
    validateTemplate(template) {
        const errors = [];
        const warnings = [];
        try {
            this.handlebars.compile(template);
        }
        catch (error) {
            errors.push(`Template compilation error: ${error}`);
        }
        if (template.includes('{{#if') && !template.includes('{{/if}}')) {
            errors.push('Unclosed {{#if}} block');
        }
        if (template.includes('{{#each') && !template.includes('{{/each}}')) {
            errors.push('Unclosed {{#each}} block');
        }
        if (template.includes('{{#unless') && !template.includes('{{/unless}}')) {
            errors.push('Unclosed {{#unless}} block');
        }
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
    async getTemplate(name) {
        return this.prisma.emailTemplate.findUnique({
            where: { name }
        });
    }
    async getTemplateById(id) {
        return this.prisma.emailTemplate.findUnique({
            where: { id }
        });
    }
    async createTemplate(template) {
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
    async updateTemplate(id, template) {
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
    async deleteTemplate(id) {
        return this.prisma.emailTemplate.delete({
            where: { id }
        });
    }
    async listTemplates(filters) {
        return this.prisma.emailTemplate.findMany({
            where: filters || undefined,
            orderBy: { createdAt: 'desc' }
        });
    }
    async loadTemplateFromFile(templateName, filePath) {
        try {
            if (!(0, fs_1.existsSync)(filePath)) {
                throw new Error(`Template file not found: ${filePath}`);
            }
            const content = (0, fs_1.readFileSync)(filePath, 'utf-8');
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
            }
            catch {
                return this.createTemplate({
                    name: templateName,
                    subject: 'Email Template',
                    htmlTemplate: content,
                    category: 'transactional'
                });
            }
        }
        catch (error) {
            throw new Error(`Failed to load template from file: ${error}`);
        }
    }
    async testTemplate(templateName, sampleData) {
        try {
            const result = await this.renderTemplate(templateName, sampleData);
            return {
                success: true,
                rendered: result,
                sampleData
            };
        }
        catch (error) {
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error',
                sampleData
            };
        }
    }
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
            }, {})
        };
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
            category: original.category
        });
    }
}
exports.TemplateService = TemplateService;
//# sourceMappingURL=templateService.js.map