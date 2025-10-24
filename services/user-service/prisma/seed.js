"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('🌱 Seeding user-service database...');
    const adminUser = await prisma.user.upsert({
        where: { email: 'huuthienit.2018@gmail.com' },
        update: {},
        create: {
            email: 'huuthienit.2018@gmail.com',
            name: 'Super Admin',
            role: 'SUPER_ADMIN',
            isActive: true,
            isEmailVerified: true,
            emailVerifiedAt: new Date(),
            preferences: {
                theme: 'dark',
                language: 'en',
                notifications: {
                    email: true,
                    push: true,
                    sms: false
                }
            },
            metadata: {
                createdBy: 'system',
                lastLogin: null,
                loginCount: 0
            }
        }
    });
    console.log('✅ Admin user created:', {
        id: adminUser.id,
        email: adminUser.email,
        name: adminUser.name,
        role: adminUser.role
    });
    const sampleUsers = [
        {
            email: 'john.doe@example.com',
            name: 'John Doe',
            role: 'USER',
            isActive: true,
            isEmailVerified: true,
            emailVerifiedAt: new Date(),
            preferences: {
                theme: 'light',
                language: 'en',
                notifications: {
                    email: true,
                    push: false,
                    sms: false
                }
            }
        },
        {
            email: 'jane.smith@example.com',
            name: 'Jane Smith',
            role: 'ADMIN',
            isActive: true,
            isEmailVerified: true,
            emailVerifiedAt: new Date(),
            preferences: {
                theme: 'dark',
                language: 'en',
                notifications: {
                    email: true,
                    push: true,
                    sms: true
                }
            }
        }
    ];
    for (const userData of sampleUsers) {
        const user = await prisma.user.upsert({
            where: { email: userData.email },
            update: {},
            create: userData
        });
        console.log(`✅ Sample user created: ${user.email}`);
    }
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
//# sourceMappingURL=seed.js.map