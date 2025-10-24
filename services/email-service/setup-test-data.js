const { PrismaClient } = require('@prisma/client');
const { config } = require('dotenv');
const path = require('path');

// Load environment variables
config({ path: path.resolve(__dirname, '.env.dev') });

const prisma = new PrismaClient();

async function setupTestData() {
  console.log('🚀 Setting up test data for Email Service...');
  
  try {
    // Clean existing test data
    console.log('🧹 Cleaning existing test data...');
    await prisma.emailTracking.deleteMany();
    await prisma.emailLog.deleteMany({
      where: { toEmail: { contains: 'test@example.com' } }
    });
    await prisma.emailQueue.deleteMany({
      where: { toEmail: { contains: 'test@example.com' } }
    });
    await prisma.emailTemplate.deleteMany({
      where: { name: { contains: 'test' } }
    });
    await prisma.emailProvider.deleteMany({
      where: { name: { contains: 'test' } }
    });

    // Create test email templates
    console.log('📧 Creating test email templates...');
    const verificationTemplate = await prisma.emailTemplate.create({
      data: {
        name: 'test-verification',
        subject: 'Test Email Verification',
        htmlTemplate: `
          <h1>Welcome to Test App!</h1>
          <p>Please verify your email by clicking the link below:</p>
          <a href="{{verificationUrl}}">Verify Email</a>
          <p>This link will expire in 24 hours.</p>
        `,
        textTemplate: `
          Welcome to Test App!
          Please verify your email by clicking the link below:
          {{verificationUrl}}
          This link will expire in 24 hours.
        `,
        variables: ['verificationUrl'],
        isActive: true,
        category: 'verification'
      }
    });

    const passwordResetTemplate = await prisma.emailTemplate.create({
      data: {
        name: 'test-password-reset',
        subject: 'Test Password Reset',
        htmlTemplate: `
          <h1>Password Reset Request</h1>
          <p>You requested to reset your password. Click the link below:</p>
          <a href="{{resetUrl}}">Reset Password</a>
          <p>This link will expire in 1 hour.</p>
        `,
        textTemplate: `
          Password Reset Request
          You requested to reset your password. Click the link below:
          {{resetUrl}}
          This link will expire in 1 hour.
        `,
        variables: ['resetUrl'],
        isActive: true,
        category: 'password-reset'
      }
    });

    // Create test email providers
    console.log('🔧 Creating test email providers...');
    const gmailProvider = await prisma.emailProvider.create({
      data: {
        name: 'test-gmail',
        type: 'GMAIL',
        isActive: true,
        priority: 1,
        config: {
          user: 'mystic.notify@gmail.com',
          appPassword: 'vaiw ehgf vjey rprv',
          fromName: 'Test Microservice App'
        },
        maxEmailsPerDay: 100,
        maxEmailsPerHour: 10
      }
    });

    const mockProvider = await prisma.emailProvider.create({
      data: {
        name: 'test-mock',
        type: 'MOCK',
        isActive: true,
        priority: 2,
        config: {
          simulateSuccess: true,
          simulateDelay: 1000
        },
        maxEmailsPerDay: 1000,
        maxEmailsPerHour: 100
      }
    });

    // Create test email queue entries
    console.log('📬 Creating test email queue entries...');
    const queueEntry1 = await prisma.emailQueue.create({
      data: {
        toEmail: 'test@example.com',
        toName: 'Test User',
        fromEmail: 'mystic.notify@gmail.com',
        fromName: 'Test Microservice App',
        subject: 'Test Verification Email',
        htmlContent: '<h1>Test Email</h1><p>This is a test email.</p>',
        textContent: 'Test Email\n\nThis is a test email.',
        templateId: verificationTemplate.id,
        templateData: {
          verificationUrl: 'https://test.example.com/verify?token=test123'
        },
        priority: 1,
        status: 'PENDING',
        providerName: 'test-gmail',
        scheduledAt: new Date(),
        metadata: {
          source: 'test',
          userId: 'test-user-123'
        }
      }
    });

    const queueEntry2 = await prisma.emailQueue.create({
      data: {
        toEmail: 'test2@example.com',
        toName: 'Test User 2',
        fromEmail: 'mystic.notify@gmail.com',
        fromName: 'Test Microservice App',
        subject: 'Test Password Reset',
        htmlContent: '<h1>Password Reset</h1><p>Click the link to reset.</p>',
        textContent: 'Password Reset\n\nClick the link to reset.',
        templateId: passwordResetTemplate.id,
        templateData: {
          resetUrl: 'https://test.example.com/reset?token=reset123'
        },
        priority: 2,
        status: 'PENDING',
        providerName: 'test-mock',
        scheduledAt: new Date(Date.now() + 60000), // 1 minute from now
        metadata: {
          source: 'test',
          userId: 'test-user-456'
        }
      }
    });

    console.log('✅ Test data setup completed successfully!');
    console.log(`📧 Created ${2} email templates`);
    console.log(`🔧 Created ${2} email providers`);
    console.log(`📬 Created ${2} email queue entries`);
    
    return {
      templates: [verificationTemplate, passwordResetTemplate],
      providers: [gmailProvider, mockProvider],
      queueEntries: [queueEntry1, queueEntry2]
    };

  } catch (error) {
    console.error('❌ Error setting up test data:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the setup
setupTestData()
  .then(() => {
    console.log('🎉 Test data setup completed!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('💥 Test data setup failed:', error);
    process.exit(1);
  });
