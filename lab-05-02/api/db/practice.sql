-- Lab 4.2 practice queries. Run them one at a time in psql and compare
-- your output with the lesson.

-- 1. Every dish, cheapest first (same price: A to Z)
SELECT name, price FROM dishes ORDER BY price, name;

-- 2. Main dishes we can sell today
SELECT name, price FROM dishes WHERE category = 'mains' AND available;

-- 3. Each order with the customer's name (JOIN)
SELECT o.created_at::date AS day, c.name, o.fulfilment, o.status, o.total
FROM orders o
JOIN customers c ON c.id = o.customer_id
ORDER BY o.created_at;

-- 4. How much each customer has spent (GROUP BY)
SELECT c.name, count(o.id) AS orders, sum(o.total) AS spent
FROM customers c
JOIN orders o ON o.customer_id = c.id
GROUP BY c.name
ORDER BY spent DESC;

-- 5. Best-selling dishes by plates sold
SELECT dish_name, sum(quantity) AS plates, sum(quantity * unit_price) AS revenue
FROM order_items
GROUP BY dish_name
ORDER BY plates DESC;

-- 6. Ofada is back: make it available (UPDATE … RETURNING shows the change)
UPDATE dishes SET available = true WHERE id = 'ofada' RETURNING id, available;

-- 7. The database refuses bad data (each of these fails)
INSERT INTO dishes (id, name, category, price) VALUES ('suya', 'Suya', 'snacks', 2500);
INSERT INTO dishes (id, name, category, price) VALUES ('jollof', 'Jollof again', 'mains', 3000);
INSERT INTO customers (name, phone) VALUES ('Test', '12345');
DELETE FROM dishes WHERE id = 'zobo';
