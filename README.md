# Hotel Booking Platform

A production-ready multi-vendor hotel booking platform built with NestJS, MySQL, and Prisma.

## Features

- **Multi-vendor**: Multiple hotel owners can register and list their properties
- **Role-based access**: Admin, Hotel Owner, and Customer roles
- **Double-booking prevention**: Critical booking logic using database transactions
- **Instant bookings**: No approval required, immediate confirmation
- **Search & Filter**: Search hotels by location, price range, availability
- **Payment tracking**: Mock payment processing system
- **Reviews**: Customers can leave ratings and reviews

## Tech Stack

- **Backend**: NestJS (TypeScript)
- **Database**: MySQL
- **ORM**: Prisma
- **Authentication**: JWT
- **Validation**: class-validator
- **Documentation**: Swagger/OpenAPI

## Quick Start

### Prerequisites

- Node.js (v18+)
- MySQL (v8+)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd hotel-booking-platform
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your database credentials
```

4. Set up the database:
```bash
npx prisma migrate dev
npx prisma generate
```

5. Seed the database with test data:
```bash
npm run db:seed
```

6. Start the development server:
```bash
npm run start:dev
```

The API will be available at `http://localhost:3000`
Swagger documentation at `http://localhost:3000/api`

## Test Accounts

After running the seed script:

- **Admin**: `admin@hotelbooking.com` / `password123`
- **Hotel Owner**: `john.smith@grandhotel.com` / `password123`
- **Customer**: `michael.brown@email.com` / `password123`

## API Endpoints

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login and get JWT token

### Users (Protected)
- `GET /users` - List all users (Admin)
- `GET /users/profile` - Get current user profile
- `GET /users/:id` - Get user by ID
- `PATCH /users/:id` - Update user
- `DELETE /users/:id` - Delete user (Admin)

### Hotels
- `GET /hotels` - List all hotels with filters
- `GET /hotels/:id` - Get hotel details
- `GET /hotels/my-hotels` - Get owner's hotels (Hotel Owner)
- `POST /hotels` - Create hotel (Hotel Owner/Admin)
- `PATCH /hotels/:id` - Update hotel (Owner/Admin)
- `DELETE /hotels/:id` - Delete hotel (Owner/Admin)
- `POST /hotels/:id/approve` - Approve hotel (Admin)

### Rooms
- `GET /rooms` - List all rooms
- `GET /rooms/:id` - Get room details
- `GET /rooms/hotel/:hotelId` - Get rooms by hotel
- `POST /rooms/:hotelId` - Create room (Hotel Owner/Admin)
- `PATCH /rooms/:id` - Update room (Owner/Admin)
- `DELETE /rooms/:id` - Delete room (Owner/Admin)

### Bookings (Protected)
- `GET /bookings` - List bookings
- `GET /bookings/:id` - Get booking details
- `POST /bookings` - Create booking (prevents double booking)
- `PATCH /bookings/:id` - Update booking
- `POST /bookings/:id/cancel` - Cancel booking
- `GET /bookings/availability/:roomId` - Check availability

### Payments (Protected)
- `GET /payments` - List all payments (Admin)
- `GET /payments/:id` - Get payment details
- `GET /payments/booking/:bookingId` - Get payment by booking
- `POST /payments` - Create payment
- `PATCH /payments/:id` - Update payment (Admin)
- `POST /payments/:id/process` - Process payment (Mock)
- `POST /payments/:id/refund` - Refund payment (Admin)

### Reviews
- `GET /reviews` - List all reviews
- `GET /reviews/hotel/:hotelId` - Get reviews for hotel
- `GET /reviews/:id` - Get review by ID
- `POST /reviews` - Create review (Authenticated)
- `PATCH /reviews/:id` - Update review
- `DELETE /reviews/:id` - Delete review

### Search
- `GET /search/hotels` - Search hotels with availability
- `GET /search/hotels/:hotelId/availability` - Check hotel room availability

## Critical Feature: Double Booking Prevention

The booking system prevents double bookings through:

1. **Database Transactions**: All booking operations use Prisma transactions with `Serializable` isolation level
2. **Row-level Locking**: Uses `FOR UPDATE` to lock room records during booking
3. **Overlapping Query**: Checks for existing bookings that overlap with requested dates
4. **Atomic Operations**: Booking creation and payment record are created atomically

See `src/bookings/bookings.service.ts` for the implementation details.

## Database Schema

### Entities

- **User**: id, name, email, password, role (ADMIN/HOTEL_OWNER/CUSTOMER)
- **Hotel**: id, ownerId, name, description, location, address, status (PENDING/APPROVED)
- **Room**: id, hotelId, name, pricePerNight, capacity, totalUnits
- **Booking**: id, userId, roomId, checkInDate, checkOutDate, totalPrice, status
- **Payment**: id, bookingId, amount, method, status
- **Review**: id, userId, hotelId, rating, comment

### Relationships

- User → Hotels (1-to-many)
- Hotel → Rooms (1-to-many)
- Room → Bookings (1-to-many)
- User → Bookings (1-to-many)
- Hotel → Reviews (1-to-many)
- User → Reviews (1-to-many)

## Scripts

```bash
# Development
npm run start:dev      # Start with hot reload
npm run build          # Build for production
npm run start:prod     # Start production build

# Database
npm run db:migrate     # Run migrations
npm run db:generate    # Generate Prisma client
npm run db:seed        # Seed database
npm run db:studio      # Open Prisma Studio

# Testing
npm run test           # Run unit tests
npm run test:e2e       # Run e2e tests

# Linting
npm run lint           # Run ESLint
npm run format         # Format with Prettier
```

## Project Structure

```
src/
├── auth/              # Authentication module
│   ├── guards/        # JWT and Roles guards
│   ├── decorators/    # Custom decorators
│   └── dto/           # DTOs
├── users/             # Users module
├── hotels/            # Hotels module
├── rooms/             # Rooms module
├── bookings/          # Bookings module (critical logic)
├── payments/          # Payments module
├── reviews/           # Reviews module
├── search/            # Search module
├── prisma/            # Prisma service
├── common/            # Shared utilities
│   ├── enums/         # Enums
│   └── filters/       # Exception filters
└── main.ts            # Application entry
```

## License

MIT
