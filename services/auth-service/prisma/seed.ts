import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding Auth Service database...');

  // Create default roles
  const superAdminRole = await prisma.role.upsert({
    where: { name: 'SUPER_ADMIN' },
    update: {},
    create: {
      name: 'SUPER_ADMIN',
      description: 'Super Administrator with full system access',
      isActive: true,
    },
  });

  const adminRole = await prisma.role.upsert({
    where: { name: 'ADMIN' },
    update: {},
    create: {
      name: 'ADMIN',
      description: 'Administrator with management access',
      isActive: true,
    },
  });

  const userRole = await prisma.role.upsert({
    where: { name: 'USER' },
    update: {},
    create: {
      name: 'USER',
      description: 'Regular user with basic access',
      isActive: true,
    },
  });

  console.log('✅ Created roles');

  // Create permissions for each service
  const permissions = [
    // User Service permissions
    { name: 'user:read', resource: 'user', action: 'read', description: 'Read user data' },
    { name: 'user:write', resource: 'user', action: 'write', description: 'Create/update user data' },
    { name: 'user:delete', resource: 'user', action: 'delete', description: 'Delete user data' },
    { name: 'user:manage', resource: 'user', action: 'manage', description: 'Full user management' },
    
    // Auth Service permissions
    { name: 'auth:read', resource: 'auth', action: 'read', description: 'Read auth data' },
    { name: 'auth:write', resource: 'auth', action: 'write', description: 'Create/update auth data' },
    { name: 'auth:delete', resource: 'auth', action: 'delete', description: 'Delete auth data' },
    { name: 'auth:manage', resource: 'auth', action: 'manage', description: 'Full auth management' },
    
    // Email Service permissions
    { name: 'email:read', resource: 'email', action: 'read', description: 'Read email data' },
    { name: 'email:write', resource: 'email', action: 'write', description: 'Create/update email data' },
    { name: 'email:delete', resource: 'email', action: 'delete', description: 'Delete email data' },
    { name: 'email:manage', resource: 'email', action: 'manage', description: 'Full email management' },
    
    // System permissions
    { name: 'system:read', resource: 'system', action: 'read', description: 'Read system data' },
    { name: 'system:write', resource: 'system', action: 'write', description: 'Create/update system data' },
    { name: 'system:delete', resource: 'system', action: 'delete', description: 'Delete system data' },
    { name: 'system:manage', resource: 'system', action: 'manage', description: 'Full system management' },
  ];

  const createdPermissions = [];
  for (const permission of permissions) {
    const created = await prisma.permission.upsert({
      where: { name: permission.name },
      update: {},
      create: permission,
    });
    createdPermissions.push(created);
  }

  console.log('✅ Created permissions');

  // Assign permissions to roles
  // SUPER_ADMIN gets all permissions
  for (const permission of createdPermissions) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: superAdminRole.id,
          permissionId: permission.id,
        },
      },
      update: {},
      create: {
        roleId: superAdminRole.id,
        permissionId: permission.id,
      },
    });
  }

  // ADMIN gets user and auth permissions
  const adminPermissions = createdPermissions.filter(p => 
    p.resource === 'user' || p.resource === 'auth'
  );
  for (const permission of adminPermissions) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: adminRole.id,
          permissionId: permission.id,
        },
      },
      update: {},
      create: {
        roleId: adminRole.id,
        permissionId: permission.id,
      },
    });
  }

  // USER gets basic user permissions
  const userPermissions = createdPermissions.filter(p => 
    p.resource === 'user' && (p.action === 'read' || p.action === 'write')
  );
  for (const permission of userPermissions) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: userRole.id,
          permissionId: permission.id,
        },
      },
      update: {},
      create: {
        roleId: userRole.id,
        permissionId: permission.id,
      },
    });
  }

  console.log('✅ Assigned permissions to roles');

  // Create default admin user
  const hashedPassword = await bcrypt.hash('Thien@2025', 12);
  
  const adminUser = await prisma.user.upsert({
    where: { email: 'huuthienit.2018@gmail.com' },
    update: {},
    create: {
      email: 'huuthienit.2018@gmail.com',
      passwordHash: hashedPassword,
      isActive: true,
    },
  });

  // Assign SUPER_ADMIN role to admin user
  await prisma.userRole.upsert({
    where: {
      userId_roleId: {
        userId: adminUser.id,
        roleId: superAdminRole.id,
      },
    },
    update: {},
    create: {
      userId: adminUser.id,
      roleId: superAdminRole.id,
      isActive: true,
    },
  });

  console.log('✅ Created default admin user');
  console.log('📧 Email: huuthienit.2018@gmail.com');
  console.log('🔑 Password: Thien@2025');
  console.log('👑 Role: SUPER_ADMIN');

  // Create sample regular user
  const sampleUser = await prisma.user.upsert({
    where: { email: 'user@example.com' },
    update: {},
    create: {
      email: 'user@example.com',
      passwordHash: await bcrypt.hash('password123', 12),
      isActive: true,
    },
  });

  // Assign USER role to sample user
  await prisma.userRole.upsert({
    where: {
      userId_roleId: {
        userId: sampleUser.id,
        roleId: userRole.id,
      },
    },
    update: {},
    create: {
      userId: sampleUser.id,
      roleId: userRole.id,
      isActive: true,
    },
  });

  console.log('✅ Created sample user');
  console.log('📧 Email: user@example.com');
  console.log('🔑 Password: password123');
  console.log('👤 Role: USER');

  console.log('🎉 Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
