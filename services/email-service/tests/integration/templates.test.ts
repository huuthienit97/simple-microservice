/**
 * Template Rendering Integration Tests
 */

import request from 'supertest';
import express from 'express';
import { PrismaClient } from '@prisma/client';
import { createTemplateRoutes } from '../../src/routes/templateRoutes';
import { TemplateService } from '../../src/services/templateService';
import { TemplateModel } from '../../src/models/templateModel';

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

describe('Template Rendering Integration Tests', () => {
  let app: express.Application;
  let mockTemplateService: jest.Mocked<TemplateService>;
  let mockTemplateModel: jest.Mocked<TemplateModel>;

  beforeEach(() => {
    // Create Express app
    app = express();
    app.use(express.json());

    // Initialize mocks
    mockTemplateService = new TemplateService({} as PrismaClient) as jest.Mocked<TemplateService>;
    mockTemplateModel = new TemplateModel({} as PrismaClient) as jest.Mocked<TemplateModel>;

    // Setup routes
    app.use('/api/templates', createTemplateRoutes(mockTemplateService, mockTemplateModel));
  });

  describe('Template Rendering Workflow', () => {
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

      mockTemplateModel.getTemplateByName.mockResolvedValue(mockTemplate as any);

      // Act
      const result = await mockTemplateService.renderTemplate(templateName, templateData);

      // Assert
      expect(result.html).toContain('Welcome John!');
      expect(result.html).toContain('Thanks for joining MyApp');
      expect(result.subject).toBe('Welcome to MyApp!');
      expect(result.text).toContain('Welcome John!');
      expect(mockTemplateModel.getTemplateByName).toHaveBeenCalledWith(templateName);
    });

    it('should handle template not found', async () => {
      // Arrange
      const templateName = 'non-existent';
      const templateData = { userName: 'John' };

      mockTemplateModel.getTemplateByName.mockResolvedValue(null);

      // Act & Assert
      await expect(mockTemplateService.renderTemplate(templateName, templateData))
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

      mockTemplateModel.getTemplateByName.mockResolvedValue(mockTemplate as any);

      // Mock Handlebars compilation to throw error
      const originalCompile = require('handlebars').compile;
      require('handlebars').compile = jest.fn().mockImplementation(() => {
        throw new Error('Template compilation error');
      });

      // Act & Assert
      await expect(mockTemplateService.renderTemplate(templateName, templateData))
        .rejects.toThrow('Failed to render template welcome: Template compilation error');

      // Restore original compile function
      require('handlebars').compile = originalCompile;
    });
  });

  describe('Template Management API', () => {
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

      mockTemplateModel.createTemplate.mockResolvedValue(mockCreatedTemplate as any);

      // Act
      const response = await request(app)
        .post('/api/templates')
        .send(templateData)
        .expect(201);

      // Assert
      expect(response.body.success).toBe(true);
      expect(response.body.template).toEqual(mockCreatedTemplate);
      expect(mockTemplateModel.createTemplate).toHaveBeenCalledWith({
        name: templateData.name,
        subject: templateData.subject,
        htmlTemplate: templateData.htmlTemplate,
        textTemplate: templateData.textTemplate,
        variables: templateData.variables,
        category: templateData.category,
        isActive: true
      });
    });

    it('should handle invalid template creation', async () => {
      // Arrange
      const templateData = {
        name: 'test-template',
        subject: 'Test Subject',
        htmlTemplate: '{{#if condition}}<p>Content</p>', // Invalid template
        textTemplate: 'Test',
        variables: { name: 'string' },
        category: 'transactional'
      };

      // Act
      const response = await request(app)
        .post('/api/templates')
        .send(templateData)
        .expect(400);

      // Assert
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Invalid HTML template');
    });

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

      mockTemplateModel.getTemplateById.mockResolvedValue({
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
      } as any);

      mockTemplateModel.isTemplateNameUnique.mockResolvedValue(true);
      mockTemplateModel.updateTemplate.mockResolvedValue(mockUpdatedTemplate as any);

      // Act
      const response = await request(app)
        .put(`/api/templates/${templateId}`)
        .send(updateData)
        .expect(200);

      // Assert
      expect(response.body.success).toBe(true);
      expect(response.body.template).toEqual(mockUpdatedTemplate);
      expect(mockTemplateModel.updateTemplate).toHaveBeenCalledWith(templateId, {
        ...updateData,
        updatedAt: expect.any(Date)
      });
    });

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

      mockTemplateModel.getTemplateById.mockResolvedValue(mockDeletedTemplate as any);
      mockTemplateModel.deleteTemplate.mockResolvedValue(mockDeletedTemplate as any);

      // Act
      const response = await request(app)
        .delete(`/api/templates/${templateId}`)
        .expect(200);

      // Assert
      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('Template deleted successfully');
      expect(mockTemplateModel.deleteTemplate).toHaveBeenCalledWith(templateId);
    });

    it('should handle template not found for deletion', async () => {
      // Arrange
      const templateId = 'non-existent';
      mockTemplateModel.getTemplateById.mockResolvedValue(null);

      // Act
      const response = await request(app)
        .delete(`/api/templates/${templateId}`)
        .expect(404);

      // Assert
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Template not found');
    });
  });

  describe('Template Testing', () => {
    it('should test template rendering successfully', async () => {
      // Arrange
      const templateId = 'template_123';
      const sampleData = { userName: 'John', appName: 'MyApp' };
      const mockTemplate = {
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

      mockTemplateModel.getTemplateById.mockResolvedValue(mockTemplate as any);

      // Act
      const response = await request(app)
        .post(`/api/templates/${templateId}/test`)
        .send({ sampleData })
        .expect(200);

      // Assert
      expect(response.body.success).toBe(true);
      expect(response.body.result.rendered.html).toContain('Welcome John!');
      expect(response.body.result.rendered.subject).toBe('Welcome to MyApp!');
      expect(response.body.result.sampleData).toEqual(sampleData);
    });

    it('should handle template not found for testing', async () => {
      // Arrange
      const templateId = 'non-existent';
      const sampleData = { userName: 'John' };

      mockTemplateModel.getTemplateById.mockResolvedValue(null);

      // Act
      const response = await request(app)
        .post(`/api/templates/${templateId}/test`)
        .send({ sampleData })
        .expect(404);

      // Assert
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Template not found');
    });

    it('should validate template syntax successfully', async () => {
      // Arrange
      const template = '<h1>Hello {{name}}!</h1><p>Welcome to {{appName}}.</p>';

      // Act
      const response = await request(app)
        .post('/api/templates/validate')
        .send({ template })
        .expect(200);

      // Assert
      expect(response.body.success).toBe(true);
      expect(response.body.validation.isValid).toBe(true);
      expect(response.body.validation.errors).toHaveLength(0);
    });

    it('should detect invalid template syntax', async () => {
      // Arrange
      const template = '{{#if condition}}<p>Content</p>'; // Unclosed if block

      // Act
      const response = await request(app)
        .post('/api/templates/validate')
        .send({ template })
        .expect(200);

      // Assert
      expect(response.body.success).toBe(true);
      expect(response.body.validation.isValid).toBe(false);
      expect(response.body.validation.errors).toContain('Unclosed {{#if}} block');
    });
  });

  describe('Template Listing and Search', () => {
    it('should list templates with filters', async () => {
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

      mockTemplateModel.listTemplates.mockResolvedValue(mockTemplates as any);

      // Act
      const response = await request(app)
        .get('/api/templates?category=transactional&isActive=true')
        .expect(200);

      // Assert
      expect(response.body.success).toBe(true);
      expect(response.body.templates).toEqual(mockTemplates);
      expect(mockTemplateModel.listTemplates).toHaveBeenCalledWith(
        { category: 'transactional', isActive: true },
        undefined,
        undefined
      );
    });

    it('should search templates successfully', async () => {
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

      mockTemplateModel.searchTemplates.mockResolvedValue(mockTemplates as any);

      // Act
      const response = await request(app)
        .get('/api/templates/search/query?query=welcome&limit=10')
        .expect(200);

      // Assert
      expect(response.body.success).toBe(true);
      expect(response.body.templates).toEqual(mockTemplates);
      expect(mockTemplateModel.searchTemplates).toHaveBeenCalledWith('welcome', 10);
    });

    it('should get templates by category', async () => {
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

      mockTemplateModel.getTemplatesByCategory.mockResolvedValue(mockTemplates as any);

      // Act
      const response = await request(app)
        .get('/api/templates/category/transactional')
        .expect(200);

      // Assert
      expect(response.body.success).toBe(true);
      expect(response.body.templates).toEqual(mockTemplates);
      expect(mockTemplateModel.getTemplatesByCategory).toHaveBeenCalledWith('transactional');
    });
  });

  describe('Template Statistics', () => {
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

      mockTemplateModel.getTemplateStats.mockResolvedValue(mockStats);

      // Act
      const response = await request(app)
        .get('/api/templates/stats/overview')
        .expect(200);

      // Assert
      expect(response.body.success).toBe(true);
      expect(response.body.stats).toEqual(mockStats);
    });
  });

  describe('Template Cloning', () => {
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

      mockTemplateModel.getTemplateById.mockResolvedValue(originalTemplate as any);
      mockTemplateModel.createTemplate.mockResolvedValue(clonedTemplate as any);

      // Act
      const response = await request(app)
        .post(`/api/templates/${templateId}/clone`)
        .send({ newName })
        .expect(201);

      // Assert
      expect(response.body.success).toBe(true);
      expect(response.body.template).toEqual(clonedTemplate);
      expect(mockTemplateModel.createTemplate).toHaveBeenCalledWith({
        name: newName,
        subject: originalTemplate.subject,
        htmlTemplate: originalTemplate.htmlTemplate,
        textTemplate: originalTemplate.textTemplate,
        variables: originalTemplate.variables,
        category: originalTemplate.category,
        isActive: false
      });
    });

    it('should handle template not found for cloning', async () => {
      // Arrange
      const templateId = 'non-existent';
      const newName = 'clone';

      mockTemplateModel.getTemplateById.mockResolvedValue(null);

      // Act
      const response = await request(app)
        .post(`/api/templates/${templateId}/clone`)
        .send({ newName })
        .expect(404);

      // Assert
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Template not found');
    });
  });

  describe('Template Activation', () => {
    it('should activate template successfully', async () => {
      // Arrange
      const templateId = 'template_123';
      const mockTemplate = {
        id: templateId,
        name: 'welcome',
        subject: 'Welcome!',
        category: 'transactional',
        isActive: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockTemplateModel.activateTemplate.mockResolvedValue({
        ...mockTemplate,
        isActive: true
      } as any);

      // Act
      const response = await request(app)
        .put(`/api/templates/${templateId}/activate`)
        .expect(200);

      // Assert
      expect(response.body.success).toBe(true);
      expect(response.body.template.isActive).toBe(true);
      expect(mockTemplateModel.activateTemplate).toHaveBeenCalledWith(templateId);
    });

    it('should deactivate template successfully', async () => {
      // Arrange
      const templateId = 'template_123';
      const mockTemplate = {
        id: templateId,
        name: 'welcome',
        subject: 'Welcome!',
        category: 'transactional',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockTemplateModel.deactivateTemplate.mockResolvedValue({
        ...mockTemplate,
        isActive: false
      } as any);

      // Act
      const response = await request(app)
        .put(`/api/templates/${templateId}/deactivate`)
        .expect(200);

      // Assert
      expect(response.body.success).toBe(true);
      expect(response.body.template.isActive).toBe(false);
      expect(mockTemplateModel.deactivateTemplate).toHaveBeenCalledWith(templateId);
    });
  });
});
