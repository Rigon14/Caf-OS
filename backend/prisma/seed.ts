/**
 * Database seed script with sample data for development
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Clear existing data (development only)
  if (process.env.NODE_ENV === 'development') {
    await prisma.payment.deleteMany();
    await prisma.itemCustomization.deleteMany();
    await prisma.orderItem.deleteMany();
    await prisma.order.deleteMany();
    await prisma.customizationOption.deleteMany();
    await prisma.productCustomization.deleteMany();
    await prisma.productVariant.deleteMany();
    await prisma.productRecipe.deleteMany();
    await prisma.product.deleteMany();
    await prisma.category.deleteMany();
    await prisma.stockMovement.deleteMany();
    await prisma.inventoryItem.deleteMany();
    await prisma.reservation.deleteMany();
    await prisma.table.deleteMany();
    await prisma.shift.deleteMany();
    await prisma.user.deleteMany();
  }

  // Create Users
  const users = await Promise.all([
    prisma.user.create({
      data: {
        email: 'admin@cafeos.com',
        name: 'Admin User',
        role: 'ADMIN',
        pinCode: '0000',
        isActive: true
      }
    }),
    prisma.user.create({
      data: {
        email: 'manager@cafeos.com',
        name: 'Sarah Manager',
        role: 'MANAGER',
        pinCode: '1234',
        isActive: true
      }
    }),
    prisma.user.create({
      data: {
        email: 'waiter1@cafeos.com',
        name: 'John Waiter',
        role: 'WAITER',
        pinCode: '1111',
        isActive: true
      }
    }),
    prisma.user.create({
      data: {
        email: 'waiter2@cafeos.com',
        name: 'Emma Smith',
        role: 'WAITER',
        pinCode: '2222',
        isActive: true
      }
    }),
    prisma.user.create({
      data: {
        email: 'barista1@cafeos.com',
        name: 'Mike Barista',
        role: 'BARISTA',
        pinCode: '3333',
        isActive: true
      }
    }),
    prisma.user.create({
      data: {
        email: 'cashier@cafeos.com',
        name: 'Lisa Cashier',
        role: 'CASHIER',
        pinCode: '4444',
        isActive: true
      }
    })
  ]);

  console.log(`✅ Created ${users.length} users`);

  // Create Tables
  const tables = [];
  for (let i = 1; i <= 12; i++) {
    const table = await prisma.table.create({
      data: {
        tableNumber: i.toString(),
        capacity: i <= 4 ? 2 : i <= 8 ? 4 : 6,
        status: i % 4 === 0 ? 'OCCUPIED' : 'AVAILABLE',
        zone: i <= 6 ? 'indoor' : 'outdoor',
        xPosition: (i - 1) % 3,
        yPosition: Math.floor((i - 1) / 3)
      }
    });
    tables.push(table);
  }

  console.log(`✅ Created ${tables.length} tables`);

  // Create Categories
  const categories = await Promise.all([
    prisma.category.create({
      data: {
        name: 'Coffee',
        displayOrder: 1,
        icon: '☕',
        color: '#8B4513'
      }
    }),
    prisma.category.create({
      data: {
        name: 'Pastries',
        displayOrder: 2,
        icon: '🥐',
        color: '#D2691E'
      }
    }),
    prisma.category.create({
      data: {
        name: 'Beverages',
        displayOrder: 3,
        icon: '🥤',
        color: '#4169E1'
      }
    }),
    prisma.category.create({
      data: {
        name: 'Desserts',
        displayOrder: 4,
        icon: '🍰',
        color: '#FF69B4'
      }
    }),
    prisma.category.create({
      data: {
        name: 'Light Meals',
        displayOrder: 5,
        icon: '🥪',
        color: '#32CD32'
      }
    })
  ]);

  console.log(`✅ Created ${categories.length} categories`);

  // Create Products
  const coffeeProducts = await Promise.all([
    prisma.product.create({
      data: {
        name: 'Espresso',
        categoryId: categories[0].id,
        description: 'Rich and bold single shot of espresso',
        basePrice: 3.50,
        costPrice: 0.80,
        preparationTime: 2,
        displayOrder: 1
      }
    }),
    prisma.product.create({
      data: {
        name: 'Americano',
        categoryId: categories[0].id,
        description: 'Espresso with hot water',
        basePrice: 4.00,
        costPrice: 0.90,
        preparationTime: 3,
        displayOrder: 2
      }
    }),
    prisma.product.create({
      data: {
        name: 'Cappuccino',
        categoryId: categories[0].id,
        description: 'Espresso with steamed milk and foam',
        basePrice: 4.50,
        costPrice: 1.20,
        preparationTime: 5,
        displayOrder: 3
      }
    }),
    prisma.product.create({
      data: {
        name: 'Latte',
        categoryId: categories[0].id,
        description: 'Espresso with steamed milk',
        basePrice: 4.75,
        costPrice: 1.30,
        preparationTime: 5,
        displayOrder: 4
      }
    })
  ]);

  const pastryProducts = await Promise.all([
    prisma.product.create({
      data: {
        name: 'Croissant',
        categoryId: categories[1].id,
        description: 'Buttery, flaky French pastry',
        basePrice: 3.25,
        costPrice: 1.00,
        preparationTime: 1,
        displayOrder: 1
      }
    }),
    prisma.product.create({
      data: {
        name: 'Blueberry Muffin',
        categoryId: categories[1].id,
        description: 'Fresh baked muffin with blueberries',
        basePrice: 3.75,
        costPrice: 1.20,
        preparationTime: 1,
        displayOrder: 2
      }
    })
  ]);

  const beverageProducts = await Promise.all([
    prisma.product.create({
      data: {
        name: 'Orange Juice',
        categoryId: categories[2].id,
        description: 'Freshly squeezed orange juice',
        basePrice: 4.50,
        costPrice: 1.50,
        preparationTime: 1,
        displayOrder: 1
      }
    }),
    prisma.product.create({
      data: {
        name: 'Iced Tea',
        categoryId: categories[2].id,
        description: 'Refreshing iced tea',
        basePrice: 3.25,
        costPrice: 0.75,
        preparationTime: 2,
        displayOrder: 2
      }
    })
  ]);

  console.log(`✅ Created products for all categories`);

  // Create Product Variants (sizes)
  for (const product of [...coffeeProducts, ...beverageProducts]) {
    if (product.name !== 'Espresso') {
      await Promise.all([
        prisma.productVariant.create({
          data: {
            productId: product.id,
            name: 'Small',
            priceModifier: -0.50,
            isDefault: false
          }
        }),
        prisma.productVariant.create({
          data: {
            productId: product.id,
            name: 'Medium',
            priceModifier: 0.00,
            isDefault: true
          }
        }),
        prisma.productVariant.create({
          data: {
            productId: product.id,
            name: 'Large',
            priceModifier: 0.75,
            isDefault: false
          }
        })
      ]);
    }
  }

  console.log(`✅ Created product variants`);

  // Create Customizations for Coffee Products
  for (const product of coffeeProducts) {
    // Milk Type Customization
    const milkCustomization = await prisma.productCustomization.create({
      data: {
        productId: product.id,
        name: 'Milk Type',
        type: 'SINGLE_SELECT',
        isRequired: false,
        displayOrder: 1
      }
    });

    await Promise.all([
      prisma.customizationOption.create({
        data: {
          customizationId: milkCustomization.id,
          name: 'Whole Milk',
          priceModifier: 0.00,
          isDefault: true,
          displayOrder: 1
        }
      }),
      prisma.customizationOption.create({
        data: {
          customizationId: milkCustomization.id,
          name: 'Oat Milk',
          priceModifier: 0.60,
          isDefault: false,
          displayOrder: 2
        }
      }),
      prisma.customizationOption.create({
        data: {
          customizationId: milkCustomization.id,
          name: 'Almond Milk',
          priceModifier: 0.50,
          isDefault: false,
          displayOrder: 3
        }
      }),
      prisma.customizationOption.create({
        data: {
          customizationId: milkCustomization.id,
          name: 'Soy Milk',
          priceModifier: 0.50,
          isDefault: false,
          displayOrder: 4
        }
      })
    ]);

    // Sweetener Customization
    const sweetenerCustomization = await prisma.productCustomization.create({
      data: {
        productId: product.id,
        name: 'Sweetener',
        type: 'SINGLE_SELECT',
        isRequired: false,
        displayOrder: 2
      }
    });

    await Promise.all([
      prisma.customizationOption.create({
        data: {
          customizationId: sweetenerCustomization.id,
          name: 'No Sugar',
          priceModifier: 0.00,
          isDefault: true,
          displayOrder: 1
        }
      }),
      prisma.customizationOption.create({
        data: {
          customizationId: sweetenerCustomization.id,
          name: 'Sugar',
          priceModifier: 0.00,
          isDefault: false,
          displayOrder: 2
        }
      }),
      prisma.customizationOption.create({
        data: {
          customizationId: sweetenerCustomization.id,
          name: 'Honey',
          priceModifier: 0.25,
          isDefault: false,
          displayOrder: 3
        }
      }),
      prisma.customizationOption.create({
        data: {
          customizationId: sweetenerCustomization.id,
          name: 'Stevia',
          priceModifier: 0.00,
          isDefault: false,
          displayOrder: 4
        }
      })
    ]);

    // Extra Shots (for espresso-based drinks)
    if (product.name !== 'Americano') {
      const shotsCustomization = await prisma.productCustomization.create({
        data: {
          productId: product.id,
          name: 'Extra Shots',
          type: 'QUANTITY',
          isRequired: false,
          displayOrder: 3
        }
      });

      await prisma.customizationOption.create({
        data: {
          customizationId: shotsCustomization.id,
          name: 'Extra Shot',
          priceModifier: 0.75,
          isDefault: false,
          displayOrder: 1
        }
      });
    }
  }

  console.log(`✅ Created product customizations`);

  // Create Inventory Items
  const inventoryItems = await Promise.all([
    prisma.inventoryItem.create({
      data: {
        name: 'Coffee Beans - Espresso Blend',
        category: 'beans',
        unit: 'kg',
        currentStock: 25.5,
        minimumStock: 5.0,
        costPerUnit: 18.50,
        supplier: 'Local Roasters Inc'
      }
    }),
    prisma.inventoryItem.create({
      data: {
        name: 'Whole Milk',
        category: 'milk',
        unit: 'liters',
        currentStock: 48.0,
        minimumStock: 10.0,
        costPerUnit: 1.25,
        supplier: 'Dairy Farm Co'
      }
    }),
    prisma.inventoryItem.create({
      data: {
        name: 'Oat Milk',
        category: 'milk',
        unit: 'liters',
        currentStock: 12.0,
        minimumStock: 5.0,
        costPerUnit: 3.50,
        supplier: 'Plant-Based Supplies'
      }
    }),
    prisma.inventoryItem.create({
      data: {
        name: 'Sugar',
        category: 'sweeteners',
        unit: 'kg',
        currentStock: 8.5,
        minimumStock: 2.0,
        costPerUnit: 2.25,
        supplier: 'General Supplies'
      }
    }),
    prisma.inventoryItem.create({
      data: {
        name: 'Croissants - Frozen',
        category: 'pastry',
        unit: 'pieces',
        currentStock: 24.0,
        minimumStock: 12.0,
        costPerUnit: 0.85,
        supplier: 'French Bakery Supply'
      }
    })
  ]);

  console.log(`✅ Created ${inventoryItems.length} inventory items`);

  // Create some sample orders for today
  const waiter = users.find(u => u.role === 'WAITER');
  const occupiedTables = tables.filter(t => t.status === 'OCCUPIED');

  if (waiter && occupiedTables.length > 0) {
    const sampleOrder = await prisma.order.create({
      data: {
        orderNumber: 'CF001',
        tableId: occupiedTables[0].id,
        waiterId: waiter.id,
        status: 'PREPARING',
        subtotal: 12.25,
        taxAmount: 0.98,
        totalAmount: 13.23,
        customerCount: 2,
        notes: 'Customer requested extra hot',
        items: {
          create: [
            {
              productId: coffeeProducts[2].id, // Cappuccino
              quantity: 2,
              unitPrice: 4.50,
              totalPrice: 9.00,
              status: 'PREPARING'
            },
            {
              productId: pastryProducts[0].id, // Croissant
              quantity: 1,
              unitPrice: 3.25,
              totalPrice: 3.25,
              status: 'READY'
            }
          ]
        }
      }
    });

    console.log(`✅ Created sample order: ${sampleOrder.orderNumber}`);
  }

  console.log('🎉 Database seeding completed successfully!');
  
  // Log summary
  console.log('\n📊 SEED DATA SUMMARY:');
  console.log(`👥 Users: ${users.length}`);
  console.log(`🪑 Tables: ${tables.length}`);
  console.log(`📂 Categories: ${categories.length}`);
  console.log(`☕ Products: ${coffeeProducts.length + pastryProducts.length + beverageProducts.length}`);
  console.log(`📦 Inventory Items: ${inventoryItems.length}`);
  console.log('\n🚀 Ready to start the backend server!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });