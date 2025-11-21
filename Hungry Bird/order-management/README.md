# Order Management

Simple project showing CRUD for customers, orders and order items with Node.js, Express and MySQL.

Quick start:

1. Copy `.env.example` to `.env` and set DB credentials.
2. Run SQL to create the database and tables:

   ```powershell
   mysql -u root -p < db_init.sql
   ```

3. Install dependencies:

   ```powershell
   npm install
   ```

4. Start the server:

   ```powershell
   npm start
   ```

5. Open http://localhost:3000 in your browser.

Notes:
- Orders are created in a transaction; items and order rows are inserted atomically.
- Discount is treated as an absolute amount (not percent) and applied to total.
- This is a minimal example intended for learning and extension.
