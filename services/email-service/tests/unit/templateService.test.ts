/**
 * Template Service Unit Tests
 */

import { TemplateService } from '../../src/services/templateService';
import { PrismaClient } from '@prisma/client';

// Mock Prisma
jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({
    emailTemplate: {
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      groupBy: jest.fn()
    }
  }))
}));

describe('TemplateService', () => {
  let templateService: TemplateService;
  let mockPrisma: jest.Mocked<PrismaClient>;

  beforeEach(() => {
    mockPrisma = new PrismaClient() as jest.Mocked<PrismaClient>;
    templateService = new TemplateService(mockPrisma);
  });

  describe('renderTemplate', () => {
    it('should render template with data successfully', async () => {
      // Arrange
      const templateName = 'welcome';
      const templateData = { userName: 'John', appName: 'MyApp' };
      const mockTemplate = {
        id: 'template_123',
        name: 'welcome',
        subject: 'Welcome to {{appName}}!',
        htmlTemplate: '<h1>Welcome {{userName}}!</h1><p>Thanks for joining {{appName}}.</p>',
        textTemplate: 'Welcome {{userName}}!\n\nThanks for joining {{appName}}.',
        variables: { userName: 'string', appName: 'string' },
        category: 'transactional',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockPrisma.emailTemplate.findUnique.mockResolvedValue(mockTemplate as any);

      // Act
      const result = await templateService.renderTemplate(templateName, templateData);

      // Assert
      expect(result.html).toContain('Welcome John!');
      expect(result.html).toContain('Thanks for joining MyApp');
      expect(result.subject).toBe('Welcome to MyApp!');
      expect(result.text).toContain('Welcome John!');
      expect(mockPrisma.emailTemplate.findUnique).toHaveBeenCalledWith({
        where: { name: templateName }
      });
    });

    it('should throw error for non-existent template', async () => {
      // Arrange
      const templateName = 'non-existent';
      const templateData = { userName: 'John' };

      mockPrisma.emailTemplate.findUnique.mockResolvedValue(null);

      // Act & Assert
      await expect(templateService.renderTemplate(templateName, templateData))
        .rejects.toThrow('Template not found: non-existent');
    });

    it('should handle template rendering errors', async () => {
      // Arrange
      const templateName = 'welcome';
      const templateData = { userName: 'John' };
      const mockTemplate = {
        id: 'template_123',
        name: 'welcome',
        subject: 'Welcome {{userName}}!',
        htmlTemplate: '<h1>Welcome {{userName}}!</h1>',
        textTemplate: 'Welcome {{userName}}!',
        variables: { userName: 'string' },
        category: 'transactional',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockPrisma.emailTemplate.findUnique.mockResolvedValue(mockTemplate as any);

      // Mock Handlebars compilation to throw error
      const originalCompile = require('handlebars').compile;
      require('handlebars').compile = jest.fn().mockImplementation(() => {
        throw new Error('Template compilation error');
      });

      // Act & Assert
      await expect(templateService.renderTemplate(templateName, templateData))
        .rejects.toThrow('Failed to render template welcome: Template compilation error');

      // Restore original compile function
      require('handlebars').compile = originalCompile;
    });
  });

  describe('validateTemplate', () => {
    it('should validate valid template', () => {
      // Arrange
      const template = '<h1>Hello {{name}}!</h1><p>Welcome to {{appName}}.</p>';

      // Act
      const result = templateService.validateTemplate(template);

      // Assert
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should detect unclosed if block', () => {
      // Arrange
      const template = '{{#if condition}}<p>Content</p>';

      // Act
      const result = templateService.validateTemplate(template);

      // Assert
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Unclosed {{#if}} block');
    });

    it('should detect unclosed each block', () => {
      // Arrange
      const template = '{{#each items}}<li>{{this}}</li>';

      // Act
      const result = templateService.validateTemplate(template);

      // Assert
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Unclosed {{#each}} block');
    });

    it('should detect unclosed unless block', () => {
      // Arrange
      const template = '{{#unless condition}}<p>Content</p>';

      // Act
      const result = templateService.validateTemplate(template);

      // Assert
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Unclosed {{#unless}} block');
    });

    it('should warn about complex expressions', () => {
      // Arrange
      const template = '<p>{{formatDate date "yyyy-MM-dd"}}</p>';

      // Act
      const result = templateService.validateTemplate(template);

      // Assert
      expect(result.isValid).toBe(true);
      expect(result.warnings).toContain('Complex expression in template: {{formatDate date "yyyy-MM-dd"}}');
    });
  });

  describe('createTemplate', () => {
    it('should create template successfully', async () => {
      // Arrange
      const templateData = {
        name: 'test-template',
        subject: 'Test Subject',
        htmlTemplate: '<h1>Test</h1>',
        textTemplate: 'Test',
        variables: { name: 'string' },
        category: 'transactional'
      };

      const mockCreatedTemplate = {
        id: 'template_123',
        ...templateData,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockPrisma.emailTemplate.create.mockResolvedValue(mockCreatedTemplate as any);

      // Act
      const result = await templateService.createTemplate(templateData);

      // Assert
      expect(result).toEqual(mockCreatedTemplate);
      expect(mockPrisma.emailTemplate.create).toHaveBeenCalledWith({
        data: {
          name: templateData.name,
          subject: templateData.subject,
          htmlTemplate: templateData.htmlTemplate,
          textTemplate: templateData.textTemplate,
          variables: templateData.variables,
          category: templateData.category,
          isActive: true
        }
      });
    });

    it('should throw error for invalid HTML template', async () => {
      // Arrange
      const templateData = {
        name: 'test-template',
        subject: 'Test Subject',
        htmlTemplate: '{{#if condition}}<p>Content</p>', // Invalid template
        textTemplate: 'Test',
        variables: { name: 'string' },
        category: 'transactional'
      };

      // Act & Assert
      await expect(templateService.createTemplate(templateData))
        .rejects.toThrow('Invalid HTML template: Unclosed {{#if}} block');
    });

    it('should throw error for invalid text template', async () => {
      // Arrange
      const templateData = {
        name: 'test-template',
        subject: 'Test Subject',
        htmlTemplate: '<h1>Test</h1>',
        textTemplate: '{{#each items}}Item{{/each}}', // Invalid template
        variables: { name: 'string' },
        category: 'transactional'
      };

      // Act & Assert
      await expect(templateService.createTemplate(templateData))
        .rejects.toThrow('Invalid text template: Unclosed {{#each}} block');
    });
  });

  describe('updateTemplate', () => {
    it('should update template successfully', async () => {
      // Arrange
      const templateId = 'template_123';
      const updateData = {
        subject: 'Updated Subject',
        htmlTemplate: '<h1>Updated</h1>'
      };

      const mockUpdatedTemplate = {
        id: templateId,
        name: 'test-template',
        subject: 'Updated Subject',
        htmlTemplate: '<h1>Updated</h1>',
        textTemplate: 'Updated',
        variables: { name: 'string' },
        category: 'transactional',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockPrisma.emailTemplate.update.mockResolvedValue(mockUpdatedTemplate as any);

      // Act
      const result = await templateService.updateTemplate(templateId, updateData);

      // Assert
      expect(result).toEqual(mockUpdatedTemplate);
      expect(mockPrisma.emailTemplate.update).toHaveBeenCalledWith({
        where: { id: templateId },
        data: {
          ...updateData,
          updatedAt: expect.any(Date)
        }
      });
    });

    it('should validate HTML template before update', async () => {
      // Arrange
      const templateId = 'template_123';
      const updateData = {
        htmlTemplate: '{{#if condition}}<p>Content</p>' // Invalid template
      };

      // Act & Assert
      await expect(templateService.updateTemplate(templateId, updateData))
        .rejects.toThrow('Invalid HTML template: Unclosed {{#if}} block');
    });

    it('should validate text template before update', async () => {
      // Arrange
      const templateId = 'template_123';
      const updateData = {
        textTemplate: '{{#each items}}Item{{/each}}' // Invalid template
      };

      // Act & Assert
      await expect(templateService.updateTemplate(templateId, updateData))
        .rejects.toThrow('Invalid text template: Unclosed {{#each}} block');
    });
  });

  describe('deleteTemplate', () => {
    it('should delete template successfully', async () => {
      // Arrange
      const templateId = 'template_123';
      const mockDeletedTemplate = {
        id: templateId,
        name: 'test-template',
        subject: 'Test Subject',
        htmlTemplate: '<h1>Test</h1>',
        textTemplate: 'Test',
        variables: { name: 'string' },
        category: 'transactional',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockPrisma.emailTemplate.delete.mockResolvedValue(mockDeletedTemplate as any);

      // Act
      const result = await templateService.deleteTemplate(templateId);

      // Assert
      expect(result).toEqual(mockDeletedTemplate);
      expect(mockPrisma.emailTemplate.delete).toHaveBeenCalledWith({
        where: { id: templateId }
      });
    });
  });

  describe('listTemplates', () => {
    it('should list templates with filters', async () => {
      // Arrange
      const filters = { category: 'transactional', isActive: true };
      const mockTemplates = [
        {
          id: 'template_1',
          name: 'welcome',
          subject: 'Welcome!',
          category: 'transactional',
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: 'template_2',
          name: 'verification',
          subject: 'Verify Email',
          category: 'transactional',
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];

      mockPrisma.emailTemplate.findMany.mockResolvedValue(mockTemplates as any);

      // Act
      const result = await templateService.listTemplates(filters);

      // Assert
      expect(result).toEqual(mockTemplates);
      expect(mockPrisma.emailTemplate.findMany).toHaveBeenCalledWith({
        where: filters,
        orderBy: { createdAt: 'desc' }
      });
    });

    it('should list all templates without filters', async () => {
      // Arrange
      const mockTemplates = [
        {
          id: 'template_1',
          name: 'welcome',
          subject: 'Welcome!',
          category: 'transactional',
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];

      mockPrisma.emailTemplate.findMany.mockResolvedValue(mockTemplates as any);

      // Act
      const result = await templateService.listTemplates();

      // Assert
      expect(result).toEqual(mockTemplates);
      expect(mockPrisma.emailTemplate.findMany).toHaveBeenCalledWith({
        where: {},
        orderBy: { createdAt: 'desc' }
      });
    });
  });

  describe('testTemplate', () => {
    it('should test template rendering successfully', async () => {
      // Arrange
      const templateName = 'welcome';
      const sampleData = { userName: 'John', appName: 'MyApp' };
      const mockTemplate = {
        id: 'template_123',
        name: 'welcome',
        subject: 'Welcome to {{appName}}!',
        htmlTemplate: '<h1>Welcome {{userName}}!</h1>',
        textTemplate: 'Welcome {{userName}}!',
        variables: { userName: 'string', appName: 'string' },
        category: 'transactional',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockPrisma.emailTemplate.findUnique.mockResolvedValue(mockTemplate as any);

      // Act
      const result = await templateService.testTemplate(templateName, sampleData);

      // Assert
      expect(result.success).toBe(true);
      expect(result.rendered.html).toContain('Welcome John!');
      expect(result.rendered.subject).toBe('Welcome to MyApp!');
      expect(result.sampleData).toEqual(sampleData);
    });

    it('should handle test template rendering failure', async () => {
      // Arrange
      const templateName = 'welcome';
      const sampleData = { userName: 'John' };

      // Mock template not found
      mockPrisma.emailTemplate.findUnique.mockResolvedValue(null);

      // Act
      const result = await templateService.testTemplate(templateName, sampleData);

      // Assert
      expect(result.success).toBe(false);
      expect(result.error).toContain('Template not found');
      expect(result.sampleData).toEqual(sampleData);
    });
  });

  describe('getTemplateStats', () => {
    it('should return template statistics', async () => {
      // Arrange
      const mockStats = {
        total: 10,
        active: 8,
        inactive: 2,
        byCategory: {
          transactional: 6,
          marketing: 4
        },
        recentTemplates: [
          {
            id: 'template_1',
            name: 'welcome',
            subject: 'Welcome!',
            category: 'transactional',
            isActive: true,
            createdAt: new Date(),
            updatedAt: new Date()
          }
        ]
      };

      mockPrisma.emailTemplate.count.mockResolvedValue(10);
      mockPrisma.emailTemplate.count.mockResolvedValueOnce(10).mockResolvedValueOnce(8);
      mockPrisma.emailTemplate.groupBy.mockResolvedValue([
        { category: 'transactional', _count: 6 },
        { category: 'marketing', _count: 4 }
      ]);
      mockPrisma.emailTemplate.findMany.mockResolvedValue(mockStats.recentTemplates as any);

      // Act
      const result = await templateService.getTemplateStats();

      // Assert
      expect(result).toEqual(mockStats);
    });
  });

  describe('cloneTemplate', () => {
    it('should clone template successfully', async () => {
      // Arrange
      const templateId = 'template_123';
      const newName = 'welcome-clone';
      const originalTemplate = {
        id: templateId,
        name: 'welcome',
        subject: 'Welcome to {{appName}}!',
        htmlTemplate: '<h1>Welcome {{userName}}!</h1>',
        textTemplate: 'Welcome {{userName}}!',
        variables: { userName: 'string', appName: 'string' },
        category: 'transactional',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const clonedTemplate = {
        id: 'template_456',
        name: newName,
        subject: 'Welcome to {{appName}}!',
        htmlTemplate: '<h1>Welcome {{userName}}!</h1>',
        textTemplate: 'Welcome {{userName}}!',
        variables: { userName: 'string', appName: 'string' },
        category: 'transactional',
        isActive: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockPrisma.emailTemplate.findUnique.mockResolvedValue(originalTemplate as any);
      mockPrisma.emailTemplate.create.mockResolvedValue(clonedTemplate as any);

      // Act
      const result = await templateService.cloneTemplate(templateId, newName);

      // Assert
      expect(result).toEqual(clonedTemplate);
      expect(mockPrisma.emailTemplate.create).toHaveBeenCalledWith({
        data: {
          name: newName,
          subject: originalTemplate.subject,
          htmlTemplate: originalTemplate.htmlTemplate,
          textTemplate: originalTemplate.textTemplate,
          variables: originalTemplate.variables,
          category: originalTemplate.category,
          isActive: false
        }
      });
    });

    it('should throw error for non-existent template', async () => {
      // Arrange
      const templateId = 'non-existent';
      const newName = 'clone';

      mockPrisma.emailTemplate.findUnique.mockResolvedValue(null);

      // Act & Assert
      await expect(templateService.cloneTemplate(templateId, newName))
        .rejects.toThrow('Template not found');
    });
  });
});
