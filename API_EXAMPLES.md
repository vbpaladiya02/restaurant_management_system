# API Testing Examples

## 1. Register Users

### Register Restaurant Owner
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "owner@restaurant.com",
    "password": "password123",
    "name": "John Owner",
    "role": "RESTAURANT_OWNER"
  }'
```

### Register Customer
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "customer@example.com",
    "password": "password123",
    "name": "Jane Customer",
    "role": "CUSTOMER"
  }'
```

## 2. Login

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "owner@restaurant.com",
    "password": "password123"
  }'
```

Response:
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "owner@restaurant.com",
      "name": "John Owner",
      "role": "RESTAURANT_OWNER"
    },
    "accessToken": "eyJhbGc...",
    "refreshToken": "eyJhbGc..."
  }
}
```

## 3. Get Current User

```bash
curl -X GET http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

## 4. Create Restaurant

```bash
curl -X POST http://localhost:3000/api/restaurants \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "name": "Pizza Palace",
    "description": "Best pizza in town",
    "address": "123 Main St",
    "phone": "+1234567890"
  }'
```

## 5. Get All Restaurants

```bash
curl -X GET http://localhost:3000/api/restaurants
```

## 6. Create Menu Item (with image)

```bash
curl -X POST http://localhost:3000/api/restaurants/RESTAURANT_ID/menu \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -F "name=Margherita Pizza" \
  -F "description=Classic pizza with tomato and mozzarella" \
  -F "price=12.99" \
  -F "image=@/path/to/pizza.jpg"
```

## 7. Get Restaurant Menu (Cached)

```bash
curl -X GET http://localhost:3000/api/restaurants/RESTAURANT_ID/menu
```

## 8. Create Order

```bash
curl -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer CUSTOMER_ACCESS_TOKEN" \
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

## 9. Get Order Details

```bash
curl -X GET http://localhost:3000/api/orders/ORDER_ID \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

## 10. Update Order Status

```bash
curl -X PUT http://localhost:3000/api/orders/ORDER_ID/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer OWNER_ACCESS_TOKEN" \
  -d '{
    "status": "PREPARING"
  }'
```

Valid statuses: PENDING, PREPARING, READY, DELIVERED

## 11. Get My Orders (Customer)

```bash
curl -X GET http://localhost:3000/api/orders/my-orders \
  -H "Authorization: Bearer CUSTOMER_ACCESS_TOKEN"
```

## 12. Get Restaurant Orders

```bash
curl -X GET http://localhost:3000/api/orders/restaurant/RESTAURANT_ID \
  -H "Authorization: Bearer OWNER_ACCESS_TOKEN"
```

## 13. Refresh Token

```bash
curl -X POST http://localhost:3000/api/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{
    "refreshToken": "YOUR_REFRESH_TOKEN"
  }'
```

## Socket.IO Connection (JavaScript)

```javascript
import io from 'socket.io-client';

const socket = io('http://localhost:3000', {
  auth: {
    token: 'YOUR_ACCESS_TOKEN'
  }
});

socket.on('connect', () => {
  console.log('Connected to server');

  socket.emit('joinOrderRoom', 'ORDER_ID');
});

socket.on('orderStatusUpdate', (data) => {
  console.log('Order status updated:', data);
});

socket.on('disconnect', () => {
  console.log('Disconnected from server');
});
```

## Testing Workflow

1. Register restaurant owner and customer
2. Login as restaurant owner
3. Create restaurant
4. Add menu items with images
5. Login as customer
6. Browse restaurants and menu
7. Create order (payment simulation happens)
8. Connect via Socket.IO and join order room
9. Login as restaurant owner
10. Update order status
11. Customer receives real-time notification

## Rate Limiting Test

Make more than 20 requests within 1 minute to test rate limiting:

```bash
for i in {1..25}; do
  curl -X GET http://localhost:3000/api/auth/me \
    -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
  echo "Request $i"
done
```

After 20 requests, you should receive:
```json
{
  "success": false,
  "message": "Too many requests, please try again later",
  "details": {}
}
```
