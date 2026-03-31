import { PrismaClient, UserRole, HotelStatus, BookingStatus, PaymentMethod, PaymentStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...\n');

  // Clear existing data
  await prisma.payment.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.review.deleteMany();
  await prisma.room.deleteMany();
  await prisma.hotel.deleteMany();
  await prisma.user.deleteMany();

  console.log('✅ Cleared existing data\n');

  // Create users
  const hashedPassword = await bcrypt.hash('password123', 10);

  const admin = await prisma.user.create({
    data: {
      name: 'Admin User',
      email: 'admin@hotelbooking.com',
      password: hashedPassword,
      role: UserRole.ADMIN,
    },
  });
  console.log('👤 Created admin user:', admin.email);

  const hotelOwner1 = await prisma.user.create({
    data: {
      name: 'John Smith',
      email: 'john.smith@grandhotel.com',
      password: hashedPassword,
      role: UserRole.HOTEL_OWNER,
    },
  });
  console.log('👤 Created hotel owner 1:', hotelOwner1.email);

  const hotelOwner2 = await prisma.user.create({
    data: {
      name: 'Sarah Johnson',
      email: 'sarah@seaview.com',
      password: hashedPassword,
      role: UserRole.HOTEL_OWNER,
    },
  });
  console.log('👤 Created hotel owner 2:', hotelOwner2.email);

  const customer1 = await prisma.user.create({
    data: {
      name: 'Michael Brown',
      email: 'michael.brown@email.com',
      password: hashedPassword,
      role: UserRole.CUSTOMER,
    },
  });
  console.log('👤 Created customer 1:', customer1.email);

  const customer2 = await prisma.user.create({
    data: {
      name: 'Emily Davis',
      email: 'emily.davis@email.com',
      password: hashedPassword,
      role: UserRole.CUSTOMER,
    },
  });
  console.log('👤 Created customer 2:', customer2.email);

  console.log('\n');

  // Create hotels
  const grandHotel = await prisma.hotel.create({
    data: {
      name: 'Grand Hotel NYC',
      description: 'A luxurious 5-star hotel in the heart of Manhattan with stunning city views and world-class amenities.',
      location: 'New York',
      address: '123 Broadway, New York, NY 10001',
      status: HotelStatus.APPROVED,
      images: [
        'https://example.com/grand-hotel-1.jpg',
        'https://example.com/grand-hotel-2.jpg',
      ],
      ownerId: hotelOwner1.id,
    },
  });
  console.log('🏨 Created hotel:', grandHotel.name);

  const seaViewResort = await prisma.hotel.create({
    data: {
      name: 'SeaView Resort Miami',
      description: 'Beachfront resort with private beach access, spa, and multiple swimming pools.',
      location: 'Miami',
      address: '456 Ocean Drive, Miami Beach, FL 33139',
      status: HotelStatus.APPROVED,
      images: [
        'https://example.com/seaview-1.jpg',
        'https://example.com/seaview-2.jpg',
      ],
      ownerId: hotelOwner2.id,
    },
  });
  console.log('🏨 Created hotel:', seaViewResort.name);

  const mountainLodge = await prisma.hotel.create({
    data: {
      name: 'Mountain Lodge Aspen',
      description: 'Cozy mountain retreat perfect for skiing and outdoor adventures.',
      location: 'Aspen',
      address: '789 Mountain Road, Aspen, CO 81611',
      status: HotelStatus.PENDING,
      images: [
        'https://example.com/mountain-lodge-1.jpg',
      ],
      ownerId: hotelOwner1.id,
    },
  });
  console.log('🏨 Created hotel:', mountainLodge.name, '(Pending approval)');

  console.log('\n');

  // Create rooms for Grand Hotel NYC
  const grandStandard = await prisma.room.create({
    data: {
      name: 'Standard Room',
      description: 'Comfortable room with city view, queen bed, and modern amenities.',
      pricePerNight: 199.99,
      capacity: 2,
      totalUnits: 10,
      amenities: ['WiFi', 'TV', 'Air Conditioning', 'Mini Bar'],
      images: ['https://example.com/room-standard.jpg'],
      hotelId: grandHotel.id,
    },
  });
  console.log('🛏️ Created room:', grandStandard.name, `($${grandStandard.pricePerNight}/night)`);

  const grandDeluxe = await prisma.room.create({
    data: {
      name: 'Deluxe Suite',
      description: 'Spacious suite with king bed, separate living area, and premium amenities.',
      pricePerNight: 349.99,
      capacity: 3,
      totalUnits: 5,
      amenities: ['WiFi', 'TV', 'Air Conditioning', 'Mini Bar', 'Jacuzzi', 'City View'],
      images: ['https://example.com/room-deluxe.jpg'],
      hotelId: grandHotel.id,
    },
  });
  console.log('🛏️ Created room:', grandDeluxe.name, `($${grandDeluxe.pricePerNight}/night)`);

  const grandPresidential = await prisma.room.create({
    data: {
      name: 'Presidential Suite',
      description: 'Ultimate luxury with panoramic views, private terrace, and butler service.',
      pricePerNight: 999.99,
      capacity: 4,
      totalUnits: 2,
      amenities: ['WiFi', 'TV', 'Air Conditioning', 'Mini Bar', 'Jacuzzi', 'Private Terrace', 'Butler Service'],
      images: ['https://example.com/room-presidential.jpg'],
      hotelId: grandHotel.id,
    },
  });
  console.log('🛏️ Created room:', grandPresidential.name, `($${grandPresidential.pricePerNight}/night)`);

  // Create rooms for SeaView Resort Miami
  const seaViewOceanfront = await prisma.room.create({
    data: {
      name: 'Oceanfront Room',
      description: 'Direct ocean views with private balcony and beach access.',
      pricePerNight: 299.99,
      capacity: 2,
      totalUnits: 8,
      amenities: ['WiFi', 'TV', 'Air Conditioning', 'Private Balcony', 'Beach Access'],
      images: ['https://example.com/seaview-oceanfront.jpg'],
      hotelId: seaViewResort.id,
    },
  });
  console.log('🛏️ Created room:', seaViewOceanfront.name, `($${seaViewOceanfront.pricePerNight}/night)`);

  const seaViewFamily = await prisma.room.create({
    data: {
      name: 'Family Suite',
      description: 'Spacious suite perfect for families with kids area and connecting rooms.',
      pricePerNight: 449.99,
      capacity: 6,
      totalUnits: 4,
      amenities: ['WiFi', 'TV', 'Air Conditioning', 'Kids Area', 'Connecting Rooms', 'Kitchenette'],
      images: ['https://example.com/seaview-family.jpg'],
      hotelId: seaViewResort.id,
    },
  });
  console.log('🛏️ Created room:', seaViewFamily.name, `($${seaViewFamily.pricePerNight}/night)`);

  // Create rooms for Mountain Lodge Aspen
  const mountainCabin = await prisma.room.create({
    data: {
      name: 'Rustic Cabin',
      description: 'Cozy cabin with fireplace and mountain views.',
      pricePerNight: 249.99,
      capacity: 4,
      totalUnits: 6,
      amenities: ['WiFi', 'Fireplace', 'Mountain View', 'Kitchen'],
      images: ['https://example.com/mountain-cabin.jpg'],
      hotelId: mountainLodge.id,
    },
  });
  console.log('🛏️ Created room:', mountainCabin.name, `($${mountainCabin.pricePerNight}/night)`);

  console.log('\n');

  // Create bookings
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const nextWeek = new Date(today);
  nextWeek.setDate(nextWeek.getDate() + 7);
  const nextWeekPlus3 = new Date(nextWeek);
  nextWeekPlus3.setDate(nextWeekPlus3.getDate() + 3);

  const booking1 = await prisma.booking.create({
    data: {
      userId: customer1.id,
      roomId: grandDeluxe.id,
      checkInDate: nextWeek,
      checkOutDate: nextWeekPlus3,
      totalPrice: 1049.97, // 3 nights at $349.99
      status: BookingStatus.CONFIRMED,
      guestCount: 2,
      specialRequests: 'Late check-in, extra pillows',
    },
  });
  console.log('📅 Created booking:', `Booking #${booking1.id}`, `(${customer1.name} at Grand Hotel NYC Deluxe Suite)`);

  // Create payment for booking1
  const payment1 = await prisma.payment.create({
    data: {
      bookingId: booking1.id,
      amount: 1049.97,
      method: PaymentMethod.CREDIT_CARD,
      status: PaymentStatus.COMPLETED,
      transactionId: 'txn_123456789',
    },
  });
  console.log('💳 Created payment:', `Payment #${payment1.id}`, `(Amount: $${payment1.amount})`);

  const booking2 = await prisma.booking.create({
    data: {
      userId: customer2.id,
      roomId: seaViewOceanfront.id,
      checkInDate: nextWeek,
      checkOutDate: nextWeekPlus3,
      totalPrice: 899.97, // 3 nights at $299.99
      status: BookingStatus.CONFIRMED,
      guestCount: 2,
      specialRequests: 'Honeymoon setup, champagne on arrival',
    },
  });
  console.log('📅 Created booking:', `Booking #${booking2.id}`, `(${customer2.name} at SeaView Resort Miami)`);

  // Create pending payment for booking2
  const payment2 = await prisma.payment.create({
    data: {
      bookingId: booking2.id,
      amount: 899.97,
      method: PaymentMethod.CREDIT_CARD,
      status: PaymentStatus.PENDING,
    },
  });
  console.log('💳 Created payment:', `Payment #${payment2.id}`, `(Amount: $${payment2.amount}, Status: PENDING)`);

  console.log('\n');

  // Create reviews
  const review1 = await prisma.review.create({
    data: {
      userId: customer1.id,
      hotelId: grandHotel.id,
      rating: 5,
      comment: 'Absolutely amazing stay! The staff was incredibly helpful and the room was spotless. Will definitely return!',
    },
  });
  console.log('⭐ Created review:', `${review1.rating}/5 stars for ${grandHotel.name}`);

  const review2 = await prisma.review.create({
    data: {
      userId: customer2.id,
      hotelId: seaViewResort.id,
      rating: 4,
      comment: 'Great beachfront location. The room was clean but the check-in process was a bit slow.',
    },
  });
  console.log('⭐ Created review:', `${review2.rating}/5 stars for ${seaViewResort.name}`);

  console.log('\n');
  console.log('✅ Database seed completed successfully!');
  console.log('\n--- Test Accounts ---');
  console.log('Admin: admin@hotelbooking.com / password123');
  console.log('Hotel Owner 1: john.smith@grandhotel.com / password123');
  console.log('Hotel Owner 2: sarah@seaview.com / password123');
  console.log('Customer 1: michael.brown@email.com / password123');
  console.log('Customer 2: emily.davis@email.com / password123');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
