# Architecture Overview

## System Design

This Restaurant Ordering System follows a layered architecture pattern with clear separation of concerns.

## Layers

### 1. Presentation Layer (Routes/Controllers)
- Handle HTTP requests and responses
- Input validation
- Route definitions
- Delegate business logic to services

### 2. Business Logic Layer (Services)
- Core application logic
- Business rules validation
- Transaction management
- External service integration

### 3. Data Access Layer (Repositories)
- TypeORM repositories
- Database queries
- Entity management

### 4. Infrastructure Layer
- Database configuration
- Redis configuration
- AWS S3 integration
- Socket.IO setup

## Key Components

### Authentication & Authorization
- JWT-based authentication
- Role-based access control (RBAC)
- Middleware for route protection
- Token refresh mechanism

### Caching Strategy
- Redis for menu caching
- Cache invalidation on updates
- 5-minute TTL for menu items
- Cache key pattern: `menu:{restaurantId}`

### Real-time Communication
- Socket.IO for bidirectional communication
- JWT authentication for socket connections
- Room-based architecture for order updates
- Room naming: `order_{orderId}`

### File Upload
- AWS S3 integration
- File type validation (JPG/PNG only)
- Size limit (2MB)
- Unique file naming with UUIDs
- Public read access

### Rate Limiting
- Redis-based distributed rate limiting
- 20 requests per minute per user
- Applied after authentication
- User-specific limits

### Error Handling
- Global error handler middleware
- Custom AppError class
- Consistent error response format
- Environment-specific error details

### Database Design

#### Users Table
- id (UUID, PK)
- email (unique)
- password (hashed)
- name
- role (ADMIN, RESTAURANT_OWNER, CUSTOMER)
- timestamps

#### Restaurants Table
- id (UUID, PK)
- name
- description
- address
- phone
- ownerId (FK to Users)
- timestamps

#### Menu Items Table
- id (UUID, PK)
- name
- description
- price (decimal)
- imageUrl
- available (boolean)
- restaurantId (FK to Restaurants)
- timestamps

#### Orders Table
- id (UUID, PK)
- customerId (FK to Users)
- restaurantId (FK to Restaurants)
- status (enum)
- paymentStatus (enum)
- totalAmount (decimal)
- timestamps

#### Order Items Table
- id (UUID, PK)
- orderId (FK to Orders)
- menuItemId (FK to Menu Items)
- quantity
- priceAtOrder (decimal)

### Order Flow

```
1. Customer creates order
   ↓
2. Validate menu items and availability
   ↓
3. Calculate total amount
   ↓
4. Begin transaction
   ↓
5. Create order record
   ↓
6. Create order items
   ↓
7. Simulate payment (1-3 second delay)
   ↓
8. Update payment status
   ↓
9. Commit transaction or rollback on failure
   ↓
10. Return order details
```

### Order Status Update Flow

```
1. Restaurant owner updates order status
   ↓
2. Validate ownership
   ↓
3. Update order in database
   ↓
4. Emit Socket.IO event to order room
   ↓
5. Customer receives real-time notification
```

### Caching Flow

```
Menu Request:
1. Check Redis cache
   ↓
2a. If cached → Return cached data
   ↓
2b. If not cached → Query database
   ↓
3. Store in Redis (5 min TTL)
   ↓
4. Return data

Menu Update:
1. Update database
   ↓
2. Invalidate Redis cache
   ↓
3. Next request will repopulate cache
```

## Security Measures

1. **Password Security**
   - bcrypt hashing with salt rounds
   - No plain text passwords

2. **JWT Security**
   - Short-lived access tokens (1 hour)
   - Refresh token support (7 days)
   - Secret key from environment variables

3. **Input Validation**
   - Request body validation
   - File type and size validation
   - SQL injection prevention (TypeORM parameterized queries)

4. **Authorization**
   - Role-based middleware guards
   - Resource ownership verification
   - Granular permission checks

5. **Rate Limiting**
   - Prevent brute force attacks
   - DDoS protection
   - Per-user limits

## Scalability Considerations

1. **Horizontal Scaling**
   - Stateless application design
   - External session storage (Redis)
   - Load balancer ready

2. **Caching**
   - Reduce database load
   - Improve response times
   - Distributed cache with Redis

3. **Database Optimization**
   - Indexed foreign keys
   - Query optimization with TypeORM
   - Connection pooling

4. **File Storage**
   - Offload to S3
   - CDN capability
   - No local file storage

## Testing Strategy

1. **Unit Tests**
   - Utility functions
   - Error classes
   - Business logic

2. **Integration Tests**
   - API endpoints
   - Database operations
   - Authentication flow

3. **E2E Tests**
   - Complete user workflows
   - Order creation to delivery
   - Real-time updates

## Deployment Architecture

```
┌─────────────┐
│ Load Balancer│
└──────┬──────┘
       │
   ┌───┴───┐
   │       │
┌──▼──┐ ┌──▼──┐
│App 1│ │App 2│  (Node.js instances)
└──┬──┘ └──┬──┘
   │       │
   └───┬───┘
       │
   ┌───┴────────┬──────────┐
   │            │          │
┌──▼──┐    ┌───▼───┐  ┌──▼──┐
│MySQL│    │ Redis │  │  S3 │
└─────┘    └───────┘  └─────┘
```

## Environment Configuration

- Development: Local services, debug logging
- Production: Managed services, minimal logging
- Docker: Containerized with compose
- CI/CD: GitHub Actions for automated testing
