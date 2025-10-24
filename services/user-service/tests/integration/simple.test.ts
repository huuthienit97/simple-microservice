import { describe, it, expect } from '@jest/globals';
import request from 'supertest';
import express from 'express';

describe('Simple Integration Tests', () => {
  let app: express.Application;

  beforeAll(() => {
    app = express();
    app.use(express.json());
    
    // Simple test routes
    app.get('/test', (req, res) => {
      res.json({ message: 'Test endpoint works' });
    });
    
    app.post('/test', (req, res) => {
      res.json({ message: 'POST test works', body: req.body });
    });
  });

  it('should handle GET requests', async () => {
    const response = await request(app)
      .get('/test')
      .expect(200);

    expect(response.body).toEqual({
      message: 'Test endpoint works'
    });
  });

  it('should handle POST requests', async () => {
    const testData = { name: 'Test User', email: 'test@example.com' };
    
    const response = await request(app)
      .post('/test')
      .send(testData)
      .expect(200);

    expect(response.body).toEqual({
      message: 'POST test works',
      body: testData
    });
  });

  it('should handle JSON parsing', async () => {
    const response = await request(app)
      .post('/test')
      .send({ test: 'data' })
      .set('Content-Type', 'application/json')
      .expect(200);

    expect(response.body.body).toEqual({ test: 'data' });
  });
});
