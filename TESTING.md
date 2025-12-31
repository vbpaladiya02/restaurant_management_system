# Testing Guide

## Running Tests

### All Tests
```bash
npm test
```

### Watch Mode
```bash
npm run test:watch
```

### With Coverage
```bash
npm test -- --coverage
```

## Test Structure

Tests are located alongside the code they test in `__tests__` directories:

```
src/
├── common/
│   ├── utils/
│   │   ├── __tests__/
│   │   │   ├── date.utils.test.ts
│   │   │   └── json.utils.test.ts
│   └── errors/
│       └── __tests__/
│           └── AppError.test.ts
```

## Manual API Testing

### Prerequisites
1. Start the application:
```bash
docker compose up
```

2. Seed the database:
```bash
npm run seed
```

### Test Credentials
- **Admin**: admin@restaurant.com / password123
- **Owner**: owner@restaurant.com / password123
- **Customer**: customer@example.com / password123

### Testing Workflow

#### 1. Authentication Flow

**Register a new user:**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "newuser@test.com",
    "password": "password123",
    "name": "Test User",
    "role": "CUSTOMER"
  }'
```

**Login:**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "customer@example.com",
    "password": "password123"
  }'
```

Save the `accessToken` from the response.

**Get current user:**
```bash
curl -X GET http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN"
```

#### 2. Restaurant Management

**Get all restaurants:**
```bash
curl -X GET http://localhost:3000/api/restaurants
```

**Login as owner:**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "owner@restaurant.com",
    "password": "password123"
  }'
```

**Create a restaurant:**
```bash
curl -X POST http://localhost:3000/api/restaurants \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer OWNER_TOKEN" \
  -d '{
    "name": "Sushi Bar",
    "description": "Fresh sushi and Japanese cuisine",
    "address": "789 Sushi Lane",
    "phone": "+1-555-0103"
  }'
```

#### 3. Menu Management

**Get restaurant menu (check caching):**
```bash
# First request - hits database
curl -X GET http://localhost:3000/api/restaurants/RESTAURANT_ID/menu

# Second request - hits cache (should be faster)
curl -X GET http://localhost:3000/api/restaurants/RESTAURANT_ID/menu
```

**Add menu item with image:**
```bash
curl -X POST http://localhost:3000/api/restaurants/RESTAURANT_ID/menu \
  -H "Authorization: Bearer OWNER_TOKEN" \
  -F "name=California Roll" \
  -F "description=Crab, avocado, and cucumber" \
  -F "price=8.99" \
  -F "image=@/path/to/sushi.jpg"
```

**Update menu item:**
```bash
curl -X PUT http://localhost:3000/api/restaurants/RESTAURANT_ID/menu/MENU_ITEM_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer OWNER_TOKEN" \
  -d '{
    "price": 9.99,
    "available": true
  }'
```

#### 4. Order Flow

**Login as customer:**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "customer@example.com",
    "password": "password123"
  }'
```

**Create order:**
```bash
curl -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer CUSTOMER_TOKEN" \
  -d '{
    "restaurantId": "RESTAURANT_ID",
    "items": [
      {
        "menuItemId": "MENU_ITEM_ID_1",
        "quantity": 2
      },
      {
        "menuItemId": "MENU_ITEM_ID_2",
        "quantity": 1
      }
    ]
  }'
```

**Get order details:**
```bash
curl -X GET http://localhost:3000/api/orders/ORDER_ID \
  -H "Authorization: Bearer CUSTOMER_TOKEN"
```

**Get my orders:**
```bash
curl -X GET http://localhost:3000/api/orders/my-orders \
  -H "Authorization: Bearer CUSTOMER_TOKEN"
```

**Update order status (as owner):**
```bash
curl -X PUT http://localhost:3000/api/orders/ORDER_ID/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer OWNER_TOKEN" \
  -d '{
    "status": "PREPARING"
  }'
```

#### 5. Real-time Testing

Create an HTML file for Socket.IO testing:

```html
<!DOCTYPE html>
<html>
<head>
  <title>Order Status Test</title>
  <script src="https://cdn.socket.io/4.5.4/socket.io.min.js"></script>
</head>
<body>
  <h1>Order Status Monitor</h1>
  <div id="status"></div>

  <script>
    const token = 'YOUR_CUSTOMER_TOKEN';
    const orderId = 'YOUR_ORDER_ID';

    const socket = io('http://localhost:3000', {
      auth: { token }
    });

    socket.on('connect', () => {
      console.log('Connected');
      document.getElementById('status').innerHTML += '<p>Connected to server</p>';

      socket.emit('joinOrderRoom', orderId);
      document.getElementById('status').innerHTML += `<p>Joined order room: ${orderId}</p>`;
    });

    socket.on('orderStatusUpdate', (data) => {
      console.log('Status update:', data);
      document.getElementById('status').innerHTML +=
        `<p><strong>Order ${data.orderId} status: ${data.status}</strong></p>`;
    });

    socket.on('disconnect', () => {
      console.log('Disconnected');
      document.getElementById('status').innerHTML += '<p>Disconnected</p>';
    });
  </script>
</body>
</html>
```

#### 6. Rate Limiting Test

```bash
# Script to test rate limiting
for i in {1..25}; do
  echo "Request $i"
  curl -X GET http://localhost:3000/api/auth/me \
    -H "Authorization: Bearer YOUR_TOKEN"
  sleep 0.1
done
```

Expected: First 20 requests succeed, remaining fail with 429 status.

#### 7. Cache Invalidation Test

```bash
# 1. Get menu (creates cache)
curl -X GET http://localhost:3000/api/restaurants/RESTAURANT_ID/menu

# 2. Update a menu item (invalidates cache)
curl -X PUT http://localhost:3000/api/restaurants/RESTAURANT_ID/menu/MENU_ITEM_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer OWNER_TOKEN" \
  -d '{"price": 19.99}'

# 3. Get menu again (rebuilds cache)
curl -X GET http://localhost:3000/api/restaurants/RESTAURANT_ID/menu
```

#### 8. Payment Simulation Test

Create multiple orders and observe:
- 1-3 second delay
- ~80% success rate
- Payment status in response

```bash
for i in {1..10}; do
  echo "Order $i"
  curl -X POST http://localhost:3000/api/orders \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer CUSTOMER_TOKEN" \
    -d '{
      "restaurantId": "RESTAURANT_ID",
      "items": [{"menuItemId": "MENU_ITEM_ID", "quantity": 1}]
    }'
  echo ""
done
```

#### 9. Transaction Rollback Test

Try to create an order with invalid menu item:
```bash
curl -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer CUSTOMER_TOKEN" \
  -d '{
    "restaurantId": "RESTAURANT_ID",
    "items": [
      {
        "menuItemId": "invalid-uuid",
        "quantity": 1
      }
    ]
  }'
```

Expected: Error response, no order or order items created in database.

## Integration Testing with Postman

1. Import the API collection
2. Set environment variables:
   - `base_url`: http://localhost:3000
   - `customer_token`: (from login)
   - `owner_token`: (from login)
   - `restaurant_id`: (from create restaurant)
   - `order_id`: (from create order)

3. Run the collection with the test runner

## Database Inspection

Connect to MySQL:
```bash
docker exec -it pm_solution_task-mysql-1 mysql -u root -prootpassword restaurant_db
```

Useful queries:
```sql
-- Check users
SELECT id, email, name, role FROM users;

-- Check restaurants
SELECT id, name, ownerId FROM restaurants;

-- Check orders
SELECT id, status, paymentStatus, totalAmount FROM orders;

-- Check order items
SELECT * FROM order_items WHERE orderId = 'ORDER_ID';
```

## Redis Inspection

Connect to Redis:
```bash
docker exec -it pm_solution_task-redis-1 redis-cli
```

Useful commands:
```
# List all keys
KEYS *

# Get menu cache
GET menu:RESTAURANT_ID

# Check rate limit
KEYS rl:*

# Clear all cache
FLUSHALL
```

## Performance Testing

Use Apache Bench for load testing:
```bash
# Test menu endpoint (should hit cache)
ab -n 1000 -c 10 http://localhost:3000/api/restaurants/RESTAURANT_ID/menu
```

## Common Issues

### 1. Database Connection Failed
- Ensure MySQL container is running
- Check DB credentials in .env

### 2. Redis Connection Error
- Ensure Redis container is running
- Check Redis host/port in .env

### 3. JWT Token Expired
- Token expires after 1 hour
- Use refresh token endpoint
- Or login again

### 4. File Upload Fails
- Check AWS credentials
- Verify S3 bucket exists
- Check file size (<2MB)
- Verify file type (JPG/PNG)

### 5. Rate Limit Hit
- Wait 1 minute
- Or flush Redis cache

## Test Coverage Goals

- Unit tests: >80%
- Integration tests: Critical paths covered
- E2E tests: Main user workflows
