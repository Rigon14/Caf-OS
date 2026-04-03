# Debugging Order Creation Flow

## Step-by-Step Testing

### Step 1: Open DevTools
- Press **F12** (or Cmd+Option+i on Mac)
- Go to **Network** tab
- Clear the network log (trash icon)

### Step 2: Add Item to Cart
- Go to Menu page
- Click on any product card (e.g., "Cappuccino")
- You should see toast: "Cappuccino added"
- **Check Network tab:** Should be EMPTY - adding to cart is LOCAL ONLY, no API call

### Step 3: Open Cart Modal  
- Click the "Cart" button (top right, shows item count)
- You should see your item in the cart
- Check the "Place Order" button is visible and enabled

### Step 4: Submit Order
- Click "Place Order" button
- **Check Network tab IMMEDIATELY:**
  - Look for request to `/api/orders`
  - Should be POST method
  - Status should be 201
  - Response should have an order with `orderNumber` and `status: CONFIRMED`

### If NO API request appears:
1. **Check Console tab:**
   - Are there any red errors?
   - Any messages about failed mutations?
   
2. **Check MenuPage state:**
   - Is `user` defined? (You must be logged in)
   - Is `cart.items.length > 0`?
   - Is `tableId` selected? (should not be required per backend, but check)

3. **Check Zustand store:**
   - Open DevTools → Application/Storage → LocalStorage
   - Look for `cafeos_token` - should exist
   - Look for `cafeos_user` - should exist and contain user object with `id`

### Expected Flow:
```
Menu Page
  ↓
Add Item → Local Cart (toast shows)
  ↓
Click Cart Button → Modal shows
  ↓
Click "Place Order" → API call to /api/orders (POST)
  ↓
Backend returns 201 → shows "Order placed successfully!" (green toast)
  ↓
Navigate to Orders page → Should see new order
```

## What to Report
If the API isn't being called, please provide:
1. **What error (if any) appears in Console?**
2. **Is the user logged in?** (Check if username appears in header)
3. **Did you add items to cart?** (Does cart show item count > 0?)
4. **What does Network tab show when you click "Place Order"?** (Any request at all?)
5. **What's the response in the console if there's an error?**

