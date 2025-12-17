import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Hash password for all users
  const hashedPassword = await bcrypt.hash('admin123456', 10);
  const hashedUserPassword = await bcrypt.hash('user123456', 10);

  // Create Admin Users
  console.log('Creating admin users...');
  
  const admin1 = await prisma.member.upsert({
    where: { email: 'admin@ais.com' },
    update: {},
    create: {
      email: 'admin@ais.com',
      password: hashedPassword,
      firstName: 'Admin',
      lastName: 'User',
      phoneNumber: '+1234567890',
      gender: 'MALE',
      major: 'CS',
      academicYear: 'GRADUATE',
      interests: ['Management', 'Leadership'],
      status: 'ACTIVE',
      roles: ['USER', 'ADMIN']
    }
  });
  console.log('✅ Created admin@ais.com');

  const admin2 = await prisma.member.upsert({
    where: { email: 'admin2@ais.com' },
    update: {},
    create: {
      email: 'admin2@ais.com',
      password: hashedPassword,
      firstName: 'Sarah',
      lastName: 'Johnson',
      phoneNumber: '+1234567891',
      gender: 'FEMALE',
      major: 'CS',
      academicYear: 'GRADUATE',
      interests: ['Project Management', 'Teaching'],
      status: 'ACTIVE',
      roles: ['USER', 'ADMIN']
    }
  });
  console.log('✅ Created admin2@ais.com');

  // Create Regular Users
  console.log('Creating regular users...');

  const user1 = await prisma.member.upsert({
    where: { email: 'john.doe@ais.com' },
    update: {},
    create: {
      email: 'john.doe@ais.com',
      password: hashedUserPassword,
      firstName: 'John',
      lastName: 'Doe',
      phoneNumber: '+1234567892',
      gender: 'MALE',
      major: 'CS',
      academicYear: 'THIRD_YEAR',
      interests: ['Web Development', 'Machine Learning'],
      status: 'ACTIVE',
      roles: ['USER']
    }
  });
  console.log('✅ Created john.doe@ais.com');

  const user2 = await prisma.member.upsert({
    where: { email: 'jane.smith@ais.com' },
    update: {},
    create: {
      email: 'jane.smith@ais.com',
      password: hashedUserPassword,
      firstName: 'Jane',
      lastName: 'Smith',
      phoneNumber: '+1234567893',
      gender: 'FEMALE',
      major: 'DS',
      academicYear: 'SECOND_YEAR',
      interests: ['Data Analysis', 'Statistics'],
      status: 'ACTIVE',
      roles: ['USER']
    }
  });
  console.log('✅ Created jane.smith@ais.com');

  const user3 = await prisma.member.upsert({
    where: { email: 'bob.wilson@ais.com' },
    update: {},
    create: {
      email: 'bob.wilson@ais.com',
      password: hashedUserPassword,
      firstName: 'Bob',
      lastName: 'Wilson',
      phoneNumber: '+1234567894',
      gender: 'MALE',
      major: 'SE',
      academicYear: 'FOURTH_YEAR',
      interests: ['Software Architecture', 'DevOps'],
      status: 'ACTIVE',
      roles: ['USER']
    }
  });
  console.log('✅ Created bob.wilson@ais.com');

  const user4 = await prisma.member.upsert({
    where: { email: 'alice.brown@ais.com' },
    update: {},
    create: {
      email: 'alice.brown@ais.com',
      password: hashedUserPassword,
      firstName: 'Alice',
      lastName: 'Brown',
      phoneNumber: '+1234567895',
      gender: 'FEMALE',
      major: 'AI',
      academicYear: 'FIRST_YEAR',
      interests: ['Neural Networks', 'Computer Vision'],
      status: 'ACTIVE',
      roles: ['USER']
    }
  });
  console.log('✅ Created alice.brown@ais.com');

  // Create pending user
  const pendingUser = await prisma.member.upsert({
    where: { email: 'pending.user@ais.com' },
    update: {},
    create: {
      email: 'pending.user@ais.com',
      password: hashedUserPassword,
      firstName: 'Pending',
      lastName: 'User',
      phoneNumber: '+1234567896',
      gender: 'OTHER',
      major: 'IT',
      academicYear: 'SECOND_YEAR',
      interests: ['Networking', 'Cybersecurity'],
      status: 'DISABLED',
      roles: ['USER']
    }
  });
  console.log('✅ Created pending.user@ais.com (pending activation)');

  // Create sample projects
  console.log('Creating sample projects...');

  const project1 = await prisma.project.upsert({
    where: { id: '00000000-0000-0000-0000-000000000001' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000001',
      name: 'AI Chatbot Development',
      description: 'Building an intelligent chatbot using natural language processing',
      status: 'IN_PROGRESS',
      priority: 'HIGH',
      ownerId: admin1.id,
      startDate: new Date('2024-01-01'),
      endDate: new Date('2024-06-01')
    }
  });
  console.log('✅ Created project: AI Chatbot Development');

  const project2 = await prisma.project.upsert({
    where: { id: '00000000-0000-0000-0000-000000000002' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000002',
      name: 'Web Platform Redesign',
      description: 'Modernizing the club website with React and Next.js',
      status: 'PLANNING',
      priority: 'MEDIUM',
      ownerId: admin2.id,
      startDate: new Date('2024-02-01'),
      endDate: new Date('2024-08-01')
    }
  });
  console.log('✅ Created project: Web Platform Redesign');

  // Add participants to projects
  await prisma.projectParticipant.upsert({
    where: {
      projectId_memberId: {
        projectId: project1.id,
        memberId: user1.id
      }
    },
    update: {},
    create: {
      projectId: project1.id,
      memberId: user1.id
    }
  });

  await prisma.projectParticipant.upsert({
    where: {
      projectId_memberId: {
        projectId: project1.id,
        memberId: user2.id
      }
    },
    update: {},
    create: {
      projectId: project1.id,
      memberId: user2.id
    }
  });

  await prisma.projectParticipant.upsert({
    where: {
      projectId_memberId: {
        projectId: project2.id,
        memberId: user3.id
      }
    },
    update: {},
    create: {
      projectId: project2.id,
      memberId: user3.id
    }
  });

  console.log('✅ Added project participants');

  // Create sample tasks
  console.log('Creating sample tasks...');

  await prisma.task.create({
    data: {
      title: 'Design chatbot conversation flow',
      description: 'Create the initial conversation flow diagram',
      status: 'COMPLETED',
      priority: 'HIGH',
      projectId: project1.id,
      assigneeId: user1.id
    }
  });

  await prisma.task.create({
    data: {
      title: 'Implement NLP model',
      description: 'Train and integrate the natural language processing model',
      status: 'IN_PROGRESS',
      priority: 'HIGH',
      projectId: project1.id,
      assigneeId: user2.id
    }
  });

  await prisma.task.create({
    data: {
      title: 'Setup project repository',
      description: 'Initialize Git repository and setup CI/CD',
      status: 'TODO',
      priority: 'MEDIUM',
      projectId: project2.id,
      assigneeId: user3.id
    }
  });

  console.log('✅ Created sample tasks');

  console.log('\n🎉 Database seeded successfully!');
  console.log('\n📋 Test Credentials:');
  console.log('Admin: admin@ais.com / admin123456');
  console.log('Admin: admin2@ais.com / admin123456');
  console.log('User: john.doe@ais.com / user123456');
  console.log('User: jane.smith@ais.com / user123456');
  console.log('User: bob.wilson@ais.com / user123456');
  console.log('User: alice.brown@ais.com / user123456');
  console.log('Pending: pending.user@ais.com / user123456 (needs activation)\n');
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
