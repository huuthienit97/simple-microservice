/**
 * Compilation Test - Test that Email Service can compile and run
 */

describe('Email Service Compilation Test', () => {
  it('should be able to import core modules without errors', () => {
    // Test that we can import the main modules
    expect(() => {
      require('../src/providers/EmailProvider');
    }).not.toThrow();

    expect(() => {
      require('../src/providers/MockProvider');
    }).not.toThrow();

    expect(() => {
      require('../src/providers/GmailProvider');
    }).not.toThrow();
  });

  it('should have correct package.json structure', () => {
    const packageJson = require('../package.json');
    
    expect(packageJson.name).toBe('email-service');
    expect(packageJson.version).toBe('1.0.0');
    expect(packageJson.scripts).toHaveProperty('dev');
    expect(packageJson.scripts).toHaveProperty('pro');
    expect(packageJson.scripts).toHaveProperty('test');
    expect(packageJson.scripts).toHaveProperty('build');
  });

  it('should have environment files', () => {
    const fs = require('fs');
    
    expect(fs.existsSync('.env.dev')).toBe(true);
    expect(fs.existsSync('.env.pro')).toBe(true);
    expect(fs.existsSync('.env.test')).toBe(true);
  });

  it('should have Prisma schema', () => {
    const fs = require('fs');
    const path = require('path');
    const schemaPath = path.join(__dirname, '../prisma/schema.prisma');
    
    expect(fs.existsSync(schemaPath)).toBe(true);
  });

  it('should have Dockerfile', () => {
    const fs = require('fs');
    const path = require('path');
    const dockerfilePath = path.join(__dirname, '../Dockerfile');
    
    expect(fs.existsSync(dockerfilePath)).toBe(true);
  });

  it('should have README', () => {
    const fs = require('fs');
    const path = require('path');
    const readmePath = path.join(__dirname, '../README.md');
    
    expect(fs.existsSync(readmePath)).toBe(true);
  });

  it('should have Jest configuration', () => {
    const fs = require('fs');
    const path = require('path');
    const jestConfigPath = path.join(__dirname, '../jest.config.js');
    
    expect(fs.existsSync(jestConfigPath)).toBe(true);
  });

  it('should have TypeScript configuration', () => {
    const fs = require('fs');
    const path = require('path');
    const tsconfigPath = path.join(__dirname, '../tsconfig.json');
    
    expect(fs.existsSync(tsconfigPath)).toBe(true);
  });
});
