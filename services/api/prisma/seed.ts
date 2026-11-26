import 'dotenv/config';
import * as bcrypt from 'bcrypt';
import {
  PrismaClient,
  Role,
  StaffDepartment,
  EmploymentStatus,
  DutyStatus,
  ShiftType,
  DiningTableStatus,
  OrderStatus,
  KitchenTicketStatus,
  OrderType,
} from '../src/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL is missing from environment.');
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

interface SeedUser {
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  role: Role;
  employeeCode: string;
  department: StaffDepartment;
  designation: string;
  assignedShift: ShiftType;
  baseSalaryPaise: number;
  employmentStatus: EmploymentStatus;
  dutyStatus: DutyStatus;
}

async function main() {
  console.log('🌱 Starting EBIZ RestaurantOS Complete Database Seeding...');

  // 1. Restaurant
  const restaurant = await prisma.restaurant.upsert({
    where: { slug: 'sai-hotel' },
    update: {},
    create: {
      name: 'Sai Hotel & Fine Dining',
      slug: 'sai-hotel',
      isActive: true,
    },
  });
  console.log(`✓ Restaurant: ${restaurant.name} (${restaurant.id})`);

  // 2. Branch
  const branch = await prisma.branch.upsert({
    where: {
      restaurantId_code: {
        restaurantId: restaurant.id,
        code: 'PUNE-FC-01',
      },
    },
    update: {},
    create: {
      restaurantId: restaurant.id,
      name: 'Pune FC Road',
      code: 'PUNE-FC-01',
      address: '102 FC Road, Deccan Gymkhana, Pune, Maharashtra 411004',
      phone: '+91 98765 43210',
      isActive: true,
    },
  });
  console.log(`✓ Branch: ${branch.name} (${branch.id})`);

  // 3. Users & Staff Profiles
  const seedPassword = process.env.DEMO_USER_PASSWORD || 'DevDemoPass#2026';
  const passwordHash = await bcrypt.hash(seedPassword, 10);

  const demoUsers: SeedUser[] = [
    {
      email: 'superadmin@ebiz.test',
      firstName: 'Super',
      lastName: 'Admin',
      phone: '+91 99999 00001',
      role: Role.PLATFORM_ADMIN,
      employeeCode: 'EMP-000',
      department: StaffDepartment.MANAGEMENT,
      designation: 'Platform Administrator',
      assignedShift: ShiftType.MORNING,
      baseSalaryPaise: 20000000,
      employmentStatus: EmploymentStatus.ACTIVE,
      dutyStatus: DutyStatus.ON_DUTY,
    },
    {
      email: 'owner@saihotel.test',
      firstName: 'Rajesh',
      lastName: 'Sharma',
      phone: '+91 99999 00002',
      role: Role.ORGANIZATION_OWNER,
      employeeCode: 'EMP-001',
      department: StaffDepartment.MANAGEMENT,
      designation: 'Restaurant Owner',
      assignedShift: ShiftType.MORNING,
      baseSalaryPaise: 15000000,
      employmentStatus: EmploymentStatus.ACTIVE,
      dutyStatus: DutyStatus.ON_DUTY,
    },
    {
      email: 'manager@saihotel.test',
      firstName: 'Vikram',
      lastName: 'Patil',
      phone: '+91 99999 00003',
      role: Role.BRANCH_MANAGER,
      employeeCode: 'EMP-002',
      department: StaffDepartment.MANAGEMENT,
      designation: 'Branch Manager',
      assignedShift: ShiftType.MORNING,
      baseSalaryPaise: 8000000,
      employmentStatus: EmploymentStatus.ACTIVE,
      dutyStatus: DutyStatus.ON_DUTY,
    },
    {
      email: 'cashier@saihotel.test',
      firstName: 'Amit',
      lastName: 'Deshmukh',
      phone: '+91 99999 00004',
      role: Role.CASHIER,
      employeeCode: 'EMP-003',
      department: StaffDepartment.CASHIER,
      designation: 'Senior Cashier',
      assignedShift: ShiftType.MORNING,
      baseSalaryPaise: 3500000,
      employmentStatus: EmploymentStatus.ACTIVE,
      dutyStatus: DutyStatus.ON_DUTY,
    },
    {
      email: 'kitchen@saihotel.test',
      firstName: 'Chef',
      lastName: 'Kunal',
      phone: '+91 99999 00005',
      role: Role.KITCHEN_STAFF,
      employeeCode: 'EMP-004',
      department: StaffDepartment.KITCHEN,
      designation: 'Head Chef',
      assignedShift: ShiftType.SPLIT,
      baseSalaryPaise: 6000000,
      employmentStatus: EmploymentStatus.ACTIVE,
      dutyStatus: DutyStatus.ON_DUTY,
    },
    {
      email: 'waiter@saihotel.test',
      firstName: 'Rahul',
      lastName: 'Verma',
      phone: '+91 99999 00006',
      role: Role.WAITER,
      employeeCode: 'EMP-005',
      department: StaffDepartment.SERVICE_WAITER,
      designation: 'Service Captain',
      assignedShift: ShiftType.EVENING,
      baseSalaryPaise: 2500000,
      employmentStatus: EmploymentStatus.ACTIVE,
      dutyStatus: DutyStatus.OFF_DUTY,
    },
  ];

  for (const u of demoUsers) {
    const user = await prisma.user.upsert({
      where: { email: u.email },
      update: {
        passwordHash,
        firstName: u.firstName,
        lastName: u.lastName,
        isActive: true,
      },
      create: {
        email: u.email,
        passwordHash,
        firstName: u.firstName,
        lastName: u.lastName,
        phone: u.phone,
        isActive: true,
      },
    });

    const existingMembership = await prisma.userBranchMembership.findFirst({
      where: {
        userId: user.id,
        restaurantId: restaurant.id,
        branchId: branch.id,
        role: u.role,
      },
    });

    if (!existingMembership) {
      await prisma.userBranchMembership.create({
        data: {
          userId: user.id,
          restaurantId: restaurant.id,
          branchId: branch.id,
          role: u.role,
        },
      });
    }

    await prisma.staffProfile.upsert({
      where: { employeeCode: u.employeeCode },
      update: {
        fullName: `${u.firstName} ${u.lastName}`,
        phone: u.phone,
        department: u.department,
        designation: u.designation,
        assignedShift: u.assignedShift,
        baseSalaryPaise: u.baseSalaryPaise,
        employmentStatus: u.employmentStatus,
        dutyStatus: u.dutyStatus,
      },
      create: {
        userId: user.id,
        fullName: `${u.firstName} ${u.lastName}`,
        phone: u.phone,
        employeeCode: u.employeeCode,
        department: u.department,
        designation: u.designation,
        assignedShift: u.assignedShift,
        baseSalaryPaise: u.baseSalaryPaise,
        employmentStatus: u.employmentStatus,
        dutyStatus: u.dutyStatus,
        dateOfJoining: new Date('2024-01-01'),
        weeklyOffDay: 'Sunday',
      },
    });

    console.log(`✓ Seeded user + profile: ${u.email} [${u.role}]`);
  }

  // 4. Dining Tables
  const tableNames = ['T-01', 'T-02', 'T-03', 'T-04', 'T-05', 'T-06', 'T-07', 'T-08'];
  const tablesMap = new Map<string, string>();
  for (const tName of tableNames) {
    const table = await prisma.diningTable.upsert({
      where: {
        branchId_name: {
          branchId: branch.id,
          name: tName,
        },
      },
      update: {},
      create: {
        name: tName,
        capacity: tName === 'T-05' || tName === 'T-08' ? 6 : 4,
        status: tName === 'T-01' || tName === 'T-05' || tName === 'T-08' ? DiningTableStatus.OCCUPIED : DiningTableStatus.AVAILABLE,
        restaurantId: restaurant.id,
        branchId: branch.id,
      },
    });
    tablesMap.set(tName, table.id);
  }
  console.log(`✓ Seeded ${tableNames.length} Dining Tables`);

  // 5. Menu Categories
  const categories = [
    { name: 'Starters', sortOrder: 1 },
    { name: 'Main Course', sortOrder: 2 },
    { name: 'Breads & Naan', sortOrder: 3 },
    { name: 'Rice & Biryani', sortOrder: 4 },
    { name: 'Desserts & Beverages', sortOrder: 5 },
  ];

  const catMap = new Map<string, string>();
  for (const cat of categories) {
    let category = await prisma.menuCategory.findFirst({
      where: { restaurantId: restaurant.id, name: cat.name },
    });
    if (!category) {
      category = await prisma.menuCategory.create({
        data: {
          restaurantId: restaurant.id,
          name: cat.name,
          sortOrder: cat.sortOrder,
          isActive: true,
        },
      });
    }
    catMap.set(cat.name, category.id);
  }
  console.log(`✓ Seeded Menu Categories`);

  // 6. Menu Items
  const menuData = [
    { name: 'Paneer Butter Masala', cat: 'Main Course', price: 290.0, veg: true },
    { name: 'Butter Chicken Special', cat: 'Main Course', price: 380.0, veg: false },
    { name: 'Dal Makhani Bukhara', cat: 'Main Course', price: 240.0, veg: true },
    { name: 'Crispy Veg Spring Roll', cat: 'Starters', price: 210.0, veg: true },
    { name: 'Chicken Tikka Angara', cat: 'Starters', price: 320.0, veg: false },
    { name: 'Tandoori Garlic Naan', cat: 'Breads & Naan', price: 65.0, veg: true },
    { name: 'Butter Naan', cat: 'Breads & Naan', price: 45.0, veg: true },
    { name: 'Dum Biryani (Chicken)', cat: 'Rice & Biryani', price: 360.0, veg: false },
    { name: 'Jeera Rice', cat: 'Rice & Biryani', price: 160.0, veg: true },
    { name: 'Gulab Jamun with Rabri', cat: 'Desserts & Beverages', price: 120.0, veg: true },
    { name: 'Mineral Water (1L)', cat: 'Desserts & Beverages', price: 30.0, veg: true },
  ];

  const itemMap = new Map<string, string>();
  for (const m of menuData) {
    const categoryId = catMap.get(m.cat)!;
    let item = await prisma.menuItem.findFirst({
      where: { restaurantId: restaurant.id, name: m.name },
    });
    if (!item) {
      item = await prisma.menuItem.create({
        data: {
          restaurantId: restaurant.id,
          categoryId,
          name: m.name,
          price: m.price,
          isAvailable: true,
          isVegetarian: m.veg,
        },
      });
    }
    itemMap.set(m.name, item.id);
  }
  console.log(`✓ Seeded Menu Items`);

  // 7. Active Orders & Kitchen Tickets
  const ordersSeed = [
    {
      orderNumber: 'ORD-1041',
      tableName: 'T-05',
      ticketNumber: '1041',
      ticketStatus: KitchenTicketStatus.PREPARING,
      orderStatus: OrderStatus.PREPARING,
      items: [
        { name: 'Butter Chicken Special', qty: 2, price: 380.0 },
        { name: 'Butter Naan', qty: 4, price: 45.0 },
      ],
    },
    {
      orderNumber: 'ORD-1042',
      tableName: 'T-01',
      ticketNumber: '1042',
      ticketStatus: KitchenTicketStatus.NEW,
      orderStatus: OrderStatus.CONFIRMED,
      items: [
        { name: 'Paneer Butter Masala', qty: 1, price: 290.0 },
        { name: 'Tandoori Garlic Naan', qty: 2, price: 65.0 },
        { name: 'Dal Makhani Bukhara', qty: 1, price: 240.0 },
      ],
    },
    {
      orderNumber: 'ORD-1043',
      tableName: 'T-08',
      ticketNumber: '1043',
      ticketStatus: KitchenTicketStatus.READY,
      orderStatus: OrderStatus.READY,
      items: [
        { name: 'Dum Biryani (Chicken)', qty: 1, price: 360.0 },
        { name: 'Mineral Water (1L)', qty: 2, price: 30.0 },
      ],
    },
  ];

  for (const o of ordersSeed) {
    const tableId = tablesMap.get(o.tableName);
    let order = await prisma.order.findFirst({
      where: { branchId: branch.id, orderNumber: o.orderNumber },
    });

    const subtotal = o.items.reduce((s, i) => s + i.qty * i.price, 0);
    const totalAmount = Math.round(subtotal * 1.05); // 5% GST

    if (!order) {
      order = await prisma.order.create({
        data: {
          restaurantId: restaurant.id,
          branchId: branch.id,
          tableId,
          orderNumber: o.orderNumber,
          orderType: OrderType.DINE_IN,
          status: o.orderStatus,
          subtotal,
          totalAmount,
          notes: 'Customer requested medium spicy.',
        },
      });

      const orderItemIds: { orderItemId: string; quantity: number }[] = [];
      for (const item of o.items) {
        const menuItemId = itemMap.get(item.name)!;
        const lineTotal = item.qty * item.price;
        const createdItem = await prisma.orderItem.create({
          data: {
            orderId: order.id,
            menuItemId,
            quantity: item.qty,
            unitPrice: item.price,
            lineTotal,
          },
        });
        orderItemIds.push({ orderItemId: createdItem.id, quantity: item.qty });
      }

      const ticket = await prisma.kitchenTicket.create({
        data: {
          restaurantId: restaurant.id,
          branchId: branch.id,
          orderId: order.id,
          ticketNumber: o.ticketNumber,
          status: o.ticketStatus,
          startedAt: o.ticketStatus === KitchenTicketStatus.PREPARING ? new Date() : null,
          readyAt: o.ticketStatus === KitchenTicketStatus.READY ? new Date() : null,
        },
      });

      for (const oi of orderItemIds) {
        await prisma.kitchenTicketItem.create({
          data: {
            kitchenTicketId: ticket.id,
            orderItemId: oi.orderItemId,
            quantity: oi.quantity,
          },
        });
      }

      console.log(`✓ Seeded Order & Kitchen Ticket #${o.ticketNumber} on Table ${o.tableName} [${o.ticketStatus}]`);
    }
  }

  console.log('✅ All Database Seeding Completed Successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
