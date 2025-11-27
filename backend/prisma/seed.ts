import { PrismaClient, School } from '@prisma/client'; // Added School import
import { faker } from '@faker-js/faker';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting Seeding...');

  // 1. Create 5 Schools
  // FIX: We explicitly tell TypeScript this array will hold School objects
  const schools: School[] = []; 
  
  for (let i = 0; i < 5; i++) {
    const school = await prisma.school.create({
      data: {
        name: faker.company.name() + ' High School',
        region: faker.location.state(),
      },
    });
    schools.push(school);
  }

  // 2. Create Students & Fees
  for (const school of schools) {
    console.log(`Processing ${school.name}...`);
    
    // Create 200 students per school
    for (let i = 0; i < 200; i++) {
      const student = await prisma.student.create({
        data: {
          name: faker.person.fullName(),
          email: faker.internet.email(),
          rollNumber: faker.string.alphanumeric(6).toUpperCase(),
          schoolId: school.id,
        },
      });

      // Create 1-3 Bills per student
      const billsCount = faker.number.int({ min: 1, max: 3 });
      for (let j = 0; j < billsCount; j++) {
        const billAmount = faker.number.float({ min: 1000, max: 50000, fractionDigits: 2 });
        const bill = await prisma.feeBill.create({
          data: {
            studentId: student.id,
            amount: billAmount,
            dueDate: faker.date.future(),
            status: faker.helpers.arrayElement(['PENDING', 'PAID', 'PARTIAL', 'OVERDUE']),
          },
        });

        // Create Transactions for this bill
        if (bill.status !== 'PENDING') {
          const txStatus = faker.helpers.arrayElement(['SUCCESS', 'FAILED', 'SUCCESS']); 
          await prisma.transaction.create({
            data: {
              billId: bill.id,
              amount: billAmount, 
              paymentMethod: faker.helpers.arrayElement(['UPI', 'CARD', 'NETBANKING']),
              status: txStatus,
              errorLog: txStatus === 'FAILED' ? JSON.stringify({ error: 'Gateway Timeout', code: 504 }) : null,
              createdAt: faker.date.past(),
            },
          });
        }
      }
    }
  }

  console.log('✅ Seeding Complete!');
}

main()
  .catch((e) => console.error(e))
  .finally(async () => await prisma.$disconnect());