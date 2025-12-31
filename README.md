# Restaurant Ordering System

A production-grade backend service for a simplified Restaurant Ordering System built with Node.js, TypeScript, Express.js, and various modern technologies.

## Features

- JWT-based authentication with role-based access control (Admin, Restaurant Owner, Customer)
- Restaurant and menu management with AWS S3 image upload
- Order flow with payment simulation
- Real-time order status updates using Socket.IO
- Redis caching for menu items
- Rate limiting using Redis
- TypeORM transactions for order creation
- Comprehensive error handling
- Docker containerization

## Tech Stack

- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: MySQL with TypeORM
- **Cache**: Redis
- **Real-time**: Socket.IO
- **Cloud Storage**: AWS S3
- **Testing**: Jest
- **Containerization**: Docker & Docker Compose

## Prerequisites

- Node.js 20+
- Docker and Docker Compose
- AWS account (for S3 bucket)

## Installation

### Using Docker (Recommended)

1. Clone the repository
2. Copy environment variables:
```bash
cp .env.example .env
```

3. Update AWS credentials in `.env`:
```
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
AWS_S3_BUCKET=your-bucket-name
```

4. Start the application:
```bash
docker compose up
```

The API will be available at `http://localhost:3000`

### Local Development

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables (copy `.env.example` to `.env`)

3. Start MySQL and Redis locally

4. Run the development server:
```bash
npm run dev
```

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/refresh` - Refresh access token
- `GET /api/auth/me` - Get current user info

### Restaurants

- `POST /api/restaurants` - Create restaurant (Restaurant Owner, Admin)
- `GET /api/restaurants` - Get all restaurants
- `GET /api/restaurants/:id` - Get restaurant by ID
- `PUT /api/restaurants/:id` - Update restaurant (Owner, Admin)
- `DELETE /api/restaurants/:id` - Delete restaurant (Owner, Admin)

### Menu Items

- `POST /api/restaurants/:restaurantId/menu` - Create menu item with image upload
- `GET /api/restaurants/:restaurantId/menu` - Get menu (cached)
- `PUT /api/restaurants/:restaurantId/menu/:id` - Update menu item
- `DELETE /api/restaurants/:restaurantId/menu/:id` - Delete menu item

### Orders

- `POST /api/orders` - Create order (Customer)
- `GET /api/orders/:id` - Get order details
- `PUT /api/orders/:id/status` - Update order status (Owner, Admin)
- `GET /api/orders/my-orders` - Get customer orders
- `GET /api/orders/restaurant/:restaurantId` - Get restaurant orders (Owner, Admin)

## Socket.IO Events

### Client Events

- `joinOrderRoom` - Join order room for real-time updates
```javascript
socket.emit('joinOrderRoom', orderId);
```

- `leaveOrderRoom` - Leave order room
```javascript
socket.emit('leaveOrderRoom', orderId);
```

### Server Events

- `orderStatusUpdate` - Receive order status updates
```javascript
socket.on('orderStatusUpdate', (data) => {
  console.log(`Order ${data.orderId} status: ${data.status}`);
});
```

## Authentication

Include JWT token in Authorization header:
```
Authorization: Bearer <your-token>
```

## User Roles

### Admin
- Full control over all resources

### Restaurant Owner
- Manage own restaurants
- Manage menu items
- View and update orders for owned restaurants

### Customer
- Browse restaurants and menus
- Place orders
- View own orders

## Testing

Run unit tests:
```bash
npm test
```

Run tests in watch mode:
```bash
npm run test:watch
```

## Project Structure

```
src/
├── auth/               # Authentication logic
├── users/              # User entities
├── restaurants/        # Restaurant management
├── menu/               # Menu item management
├── orders/             # Order processing
├── sockets/            # Socket.IO handlers
├── common/
│   ├── errors/         # Custom error classes
│   ├── middleware/     # Express middleware
│   ├── services/       # Shared services (S3)
│   └── utils/          # Utility functions
└── config/             # Configuration files
```

## Environment Variables

See `.env.example` for all available environment variables.

## Rate Limiting

- 20 requests per minute per authenticated user
- Applied after authentication
- Uses Redis for distributed rate limiting

## Payment Simulation

Orders include a payment simulation:
- 1-3 second artificial delay
- 80% success rate
- Status saved as SUCCESS or FAILED

## Order Status Flow

```
PENDING → PREPARING → READY → DELIVERED
```

## Caching Strategy

Menu items are cached in Redis:
- Cache key: `menu:{restaurantId}`
- TTL: 300 seconds (5 minutes)
- Invalidated on menu updates

## Error Response Format

```json
{
  "success": false,
  "message": "Error message",
  "details": {}
}
```

## Success Response Format

```json
{
  "success": true,
  "data": {}
}
```

## Image Upload

Menu item images:
- Accepted formats: JPG, PNG
- Max size: 2MB
- Stored in AWS S3
- Public read access

## Development

Build the project:
```bash
npm run build
```

Start production server:
```bash
npm start
```

## License

ISC
