"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('🌱 Seeding email service database...');
    const gmailProvider = await prisma.emailProvider.upsert({
        where: { name: 'gmail' },
        update: {},
        create: {
            name: 'gmail',
            type: 'GMAIL',
            config: {
                user: process.env.GMAIL_USER || 'your-email@gmail.com',
                password: process.env.GMAIL_APP_PASSWORD || 'your-app-password',
                fromName: process.env.GMAIL_FROM_NAME || 'Microservice App'
            },
            isActive: process.env.ACTIVE_EMAIL_PROVIDER === 'gmail',
            priority: 1,
            maxEmailsPerHour: 100,
            maxEmailsPerDay: 1000
        }
    });
    const sendgridProvider = await prisma.emailProvider.upsert({
        where: { name: 'sendgrid' },
        update: {},
        create: {
            name: 'sendgrid',
            type: 'SENDGRID',
            config: {
                apiKey: process.env.SENDGRID_API_KEY || 'your-sendgrid-key',
                fromEmail: process.env.SENDGRID_FROM_EMAIL || 'noreply@yourdomain.com',
                fromName: process.env.SENDGRID_FROM_NAME || 'Microservice App'
            },
            isActive: false,
            priority: 2,
            maxEmailsPerHour: 100,
            maxEmailsPerDay: 1000
        }
    });
    const awsSesProvider = await prisma.emailProvider.upsert({
        where: { name: 'aws-ses' },
        update: {},
        create: {
            name: 'aws-ses',
            type: 'AWS_SES',
            config: {
                accessKey: process.env.AWS_SES_ACCESS_KEY || 'your-access-key',
                secretKey: process.env.AWS_SES_SECRET_KEY || 'your-secret-key',
                region: process.env.AWS_SES_REGION || 'us-east-1',
                fromEmail: process.env.AWS_SES_FROM_EMAIL || 'noreply@yourdomain.com'
            },
            isActive: false,
            priority: 3,
            maxEmailsPerHour: 200,
            maxEmailsPerDay: 2000
        }
    });
    const smtpProvider = await prisma.emailProvider.upsert({
        where: { name: 'smtp' },
        update: {},
        create: {
            name: 'smtp',
            type: 'SMTP',
            config: {
                host: process.env.SMTP_HOST || 'smtp.example.com',
                port: parseInt(process.env.SMTP_PORT || '587'),
                secure: process.env.SMTP_SECURE === 'true',
                user: process.env.SMTP_USER || 'your-smtp-user',
                password: process.env.SMTP_PASSWORD || 'your-smtp-password',
                fromEmail: process.env.SMTP_FROM_EMAIL || 'noreply@yourdomain.com'
            },
            isActive: false,
            priority: 4,
            maxEmailsPerHour: 50,
            maxEmailsPerDay: 500
        }
    });
    const mockProvider = await prisma.emailProvider.upsert({
        where: { name: 'mock' },
        update: {},
        create: {
            name: 'mock',
            type: 'MOCK',
            config: {},
            isActive: process.env.NODE_ENV === 'test',
            priority: 5,
            maxEmailsPerHour: 10000,
            maxEmailsPerDay: 100000
        }
    });
    const verificationTemplate = await prisma.emailTemplate.upsert({
        where: { name: 'email-verification' },
        update: {},
        create: {
            name: 'email-verification',
            subject: 'Verify Your Email Address',
            htmlTemplate: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Verify Your Email</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: #f4f4f4; padding: 20px; border-radius: 10px; text-align: center;">
    <h1 style="color: #2c3e50; margin-bottom: 20px;">Verify Your Email Address</h1>
    <p>Hi {{userName}},</p>
    <p>Thank you for signing up! Please verify your email address by clicking the button below:</p>
    <div style="margin: 30px 0;">
      <a href="{{verificationUrl}}" style="background: #3498db; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">Verify Email</a>
    </div>
    <p style="font-size: 14px; color: #666;">This link will expire in {{expiresIn}} hours.</p>
    <p style="font-size: 14px; color: #666;">If you didn't create an account, please ignore this email.</p>
  </div>
</body>
</html>`,
            textTemplate: `
Hi {{userName}},

Thank you for signing up! Please verify your email address by clicking the link below:

{{verificationUrl}}

This link will expire in {{expiresIn}} hours.

If you didn't create an account, please ignore this email.

Best regards,
The Team
`,
            variables: {
                userName: 'string',
                verificationUrl: 'string',
                expiresIn: 'number'
            },
            category: 'transactional'
        }
    });
    const passwordResetTemplate = await prisma.emailTemplate.upsert({
        where: { name: 'password-reset' },
        update: {},
        create: {
            name: 'password-reset',
            subject: 'Reset Your Password',
            htmlTemplate: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Reset Your Password</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: #f4f4f4; padding: 20px; border-radius: 10px; text-align: center;">
    <h1 style="color: #e74c3c; margin-bottom: 20px;">Reset Your Password</h1>
    <p>Hi {{userName}},</p>
    <p>You requested to reset your password. Click the button below to reset it:</p>
    <div style="margin: 30px 0;">
      <a href="{{resetUrl}}" style="background: #e74c3c; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">Reset Password</a>
    </div>
    <p style="font-size: 14px; color: #666;">This link will expire in {{expiresIn}} hours.</p>
    <p style="font-size: 14px; color: #666;">If you didn't request this, please ignore this email.</p>
  </div>
</body>
</html>`,
            textTemplate: `
Hi {{userName}},

You requested to reset your password. Click the link below to reset it:

{{resetUrl}}

This link will expire in {{expiresIn}} hours.

If you didn't request this, please ignore this email.

Best regards,
The Team
`,
            variables: {
                userName: 'string',
                resetUrl: 'string',
                expiresIn: 'number'
            },
            category: 'transactional'
        }
    });
    const welcomeTemplate = await prisma.emailTemplate.upsert({
        where: { name: 'welcome' },
        update: {},
        create: {
            name: 'welcome',
            subject: 'Welcome to {{appName}}!',
            htmlTemplate: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Welcome</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: #f4f4f4; padding: 20px; border-radius: 10px; text-align: center;">
    <h1 style="color: #27ae60; margin-bottom: 20px;">Welcome to {{appName}}!</h1>
    <p>Hi {{userName}},</p>
    <p>Thank you for joining us! We're excited to have you on board.</p>
    <div style="background: white; padding: 20px; border-radius: 5px; margin: 20px 0; text-align: left;">
      <h3>Here's what you can do next:</h3>
      <ul>
        <li>Complete your profile</li>
        <li>Explore our features</li>
        <li>Connect with the team</li>
        <li>Read our documentation</li>
      </ul>
    </div>
    <p>If you have any questions, feel free to reach out to our support team.</p>
    <p>Best regards,<br>The {{appName}} Team</p>
  </div>
</body>
</html>`,
            textTemplate: `
Welcome to {{appName}}!

Hi {{userName}},

Thank you for joining us! We're excited to have you on board.

Here's what you can do next:
- Complete your profile
- Explore our features
- Connect with the team
- Read our documentation

If you have any questions, feel free to reach out to our support team.

Best regards,
The {{appName}} Team
`,
            variables: {
                userName: 'string',
                appName: 'string'
            },
            category: 'transactional'
        }
    });
    const passwordChangedTemplate = await prisma.emailTemplate.upsert({
        where: { name: 'password-changed' },
        update: {},
        create: {
            name: 'password-changed',
            subject: 'Your Password Has Been Changed',
            htmlTemplate: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Password Changed</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: #f4f4f4; padding: 20px; border-radius: 10px; text-align: center;">
    <h1 style="color: #f39c12; margin-bottom: 20px;">Password Changed</h1>
    <p>Hi {{userName}},</p>
    <p>Your password has been successfully changed on {{changedAt}}.</p>
    <div style="background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 5px; margin: 20px 0;">
      <p style="margin: 0; color: #856404;"><strong>Security Notice:</strong> If you didn't make this change, please contact our support team immediately.</p>
    </div>
    <p>If you have any questions, feel free to reach out to our support team.</p>
    <p>Best regards,<br>The Team</p>
  </div>
</body>
</html>`,
            textTemplate: `
Password Changed

Hi {{userName}},

Your password has been successfully changed on {{changedAt}}.

Security Notice: If you didn't make this change, please contact our support team immediately.

If you have any questions, feel free to reach out to our support team.

Best regards,
The Team
`,
            variables: {
                userName: 'string',
                changedAt: 'string'
            },
            category: 'transactional'
        }
    });
    const loginNotificationTemplate = await prisma.emailTemplate.upsert({
        where: { name: 'login-notification' },
        update: {},
        create: {
            name: 'login-notification',
            subject: 'New Login Detected',
            htmlTemplate: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Login Notification</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: #f4f4f4; padding: 20px; border-radius: 10px; text-align: center;">
    <h1 style="color: #9b59b6; margin-bottom: 20px;">New Login Detected</h1>
    <p>Hi {{userName}},</p>
    <p>We detected a new login to your account:</p>
    <div style="background: white; padding: 20px; border-radius: 5px; margin: 20px 0; text-align: left;">
      <p><strong>Time:</strong> {{loginTime}}</p>
      <p><strong>IP Address:</strong> {{ipAddress}}</p>
      <p><strong>Location:</strong> {{location}}</p>
      <p><strong>Device:</strong> {{device}}</p>
    </div>
    <div style="background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 5px; margin: 20px 0;">
      <p style="margin: 0; color: #856404;"><strong>Security Notice:</strong> If this wasn't you, please change your password immediately and contact our support team.</p>
    </div>
    <p>Best regards,<br>The Team</p>
  </div>
</body>
</html>`,
            textTemplate: `
New Login Detected

Hi {{userName}},

We detected a new login to your account:

Time: {{loginTime}}
IP Address: {{ipAddress}}
Location: {{location}}
Device: {{device}}

Security Notice: If this wasn't you, please change your password immediately and contact our support team.

Best regards,
The Team
`,
            variables: {
                userName: 'string',
                loginTime: 'string',
                ipAddress: 'string',
                location: 'string',
                device: 'string'
            },
            category: 'transactional'
        }
    });
    console.log('✅ Email providers created:', {
        gmail: gmailProvider.name,
        sendgrid: sendgridProvider.name,
        awsSes: awsSesProvider.name,
        smtp: smtpProvider.name,
        mock: mockProvider.name
    });
    console.log('✅ Email templates created:', {
        verification: verificationTemplate.name,
        passwordReset: passwordResetTemplate.name,
        welcome: welcomeTemplate.name,
        passwordChanged: passwordChangedTemplate.name,
        loginNotification: loginNotificationTemplate.name
    });
    console.log('🌱 Email service database seeded successfully!');
}
main()
    .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map