export const SAMPLES: Record<string, string> = {
'Quản lý Kho & Bán hàng Đa kênh': `CREATE TABLE channels (
  id INT PRIMARY KEY,
  name VARCHAR(100) NOT NULL
);
CREATE TABLE products (
  id INT PRIMARY KEY,
  sku VARCHAR(50) NOT NULL UNIQUE,
  name NVARCHAR(200) NOT NULL,
  price FLOAT NOT NULL
);
CREATE TABLE warehouses (
  id INT PRIMARY KEY,
  name VARCHAR(100) NOT NULL
);
CREATE TABLE stock (
  id INT PRIMARY KEY,
  product_id INT NOT NULL,
  warehouse_id INT NOT NULL,
  qty INT NOT NULL,
  FOREIGN KEY (product_id) REFERENCES products(id),
  FOREIGN KEY (warehouse_id) REFERENCES warehouses(id)
);
CREATE TABLE orders (
  id INT PRIMARY KEY,
  channel_id INT NOT NULL,
  created_at DATETIME NOT NULL,
  FOREIGN KEY (channel_id) REFERENCES channels(id)
);
CREATE TABLE order_items (
  id INT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  qty INT NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id),
  FOREIGN KEY (product_id) REFERENCES products(id)
);`,
'Đặt sân Thể thao Real-time': `CREATE TABLE users (
  id INT PRIMARY KEY,
  full_name NVARCHAR(100) NOT NULL,
  phone VARCHAR(20) UNIQUE
);
CREATE TABLE venues (
  id INT PRIMARY KEY,
  name NVARCHAR(150) NOT NULL,
  address NVARCHAR(255)
);
CREATE TABLE courts (
  id INT PRIMARY KEY,
  venue_id INT NOT NULL,
  sport VARCHAR(30) NOT NULL,
  hourly_price DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (venue_id) REFERENCES venues(id)
);
CREATE TABLE bookings (
  id INT PRIMARY KEY,
  user_id INT NOT NULL,
  court_id INT NOT NULL,
  start_time DATETIME NOT NULL,
  end_time DATETIME NOT NULL,
  status VARCHAR(20) NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (court_id) REFERENCES courts(id)
);`,
'Ví điện tử Kế toán kép': `CREATE TABLE accounts (
  id INT PRIMARY KEY,
  owner_name NVARCHAR(100) NOT NULL,
  currency VARCHAR(3) NOT NULL,
  balance DECIMAL(18,2) NOT NULL
);
CREATE TABLE transactions (
  id INT PRIMARY KEY,
  created_at DATETIME NOT NULL,
  description NVARCHAR(255)
);
CREATE TABLE ledger_entries (
  id INT PRIMARY KEY,
  transaction_id INT NOT NULL,
  account_id INT NOT NULL,
  debit DECIMAL(18,2) NOT NULL,
  credit DECIMAL(18,2) NOT NULL,
  FOREIGN KEY (transaction_id) REFERENCES transactions(id),
  FOREIGN KEY (account_id) REFERENCES accounts(id)
);`,
}
