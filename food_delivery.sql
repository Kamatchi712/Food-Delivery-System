CREATE DATABASE food_delivery;
USE food_delivery;

CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100),
    email VARCHAR(100),
    phone VARCHAR(15),
    password VARCHAR(50)
);

INSERT INTO users (name,email,phone,password) VALUES
('Arun Kumar','arun1@gmail.com','9000010001','pass123'),
('Vignesh S','vignesh2@gmail.com','9000010002','pass123'),
('Priya R','priya3@gmail.com','9000010003','pass123'),
('Karthik M','karthik4@gmail.com','9000010004','pass123'),
('Divya P','divya5@gmail.com','9000010005','pass123'),
('Sathish K','sathish6@gmail.com','9000010006','pass123'),
('Anitha R','anitha7@gmail.com','9000010007','pass123'),
('Ravi Kumar','ravi8@gmail.com','9000010008','pass123'),
('Meena S','meena9@gmail.com','9000010009','pass123'),
('Surya V','surya10@gmail.com','9000010010','pass123'),
('Ajith R','ajith11@gmail.com','9000010011','pass123'),
('Deepa M','deepa12@gmail.com','9000010012','pass123'),
('Naveen K','naveen13@gmail.com','9000010013','pass123'),
('Harini S','harini14@gmail.com','9000010014','pass123'),
('Lokesh P','lokesh15@gmail.com','9000010015','pass123'),
('Swathi R','swathi16@gmail.com','9000010016','pass123'),
('Gokul V','gokul17@gmail.com','9000010017','pass123'),
('Keerthi M','keerthi18@gmail.com','9000010018','pass123'),
('Manoj K','manoj19@gmail.com','9000010019','pass123'),
('Nisha P','nisha20@gmail.com','9000010020','pass123'),
('Rahul S','rahul21@gmail.com','9000010021','pass123'),
('Sneha T','sneha22@gmail.com','9000010022','pass123'),
('Kiran V','kiran23@gmail.com','9000010023','pass123'),
('Lavanya R','lavanya24@gmail.com','9000010024','pass123'),
('Prakash M','prakash25@gmail.com','9000010025','pass123'),
('Dinesh K','dinesh26@gmail.com','9000010026','pass123'),
('Revathi S','revathi27@gmail.com','9000010027','pass123'),
('Aravind P','aravind28@gmail.com','9000010028','pass123'),
('Sanjay R','sanjay29@gmail.com','9000010029','pass123'),
('Pooja M','pooja30@gmail.com','9000010030','pass123'),
('Vimal K','vimal31@gmail.com','9000010031','pass123'),
('Reshma S','reshma32@gmail.com','9000010032','pass123'),
('Ganesh V','ganesh33@gmail.com','9000010033','pass123'),
('Nandhini P','nandhini34@gmail.com','9000010034','pass123'),
('Rakesh T','rakesh35@gmail.com','9000010035','pass123'),
('Anu R','anu36@gmail.com','9000010036','pass123'),
('Saravanan M','saravanan37@gmail.com','9000010037','pass123'),
('Sangeetha K','sangeetha38@gmail.com','9000010038','pass123'),
('Pradeep V','pradeep39@gmail.com','9000010039','pass123'),
('Uma S','uma40@gmail.com','9000010040','pass123'),
('Karthika R','karthika41@gmail.com','9000010041','pass123'),
('Rohit P','rohit42@gmail.com','9000010042','pass123'),
('Monika S','monika43@gmail.com','9000010043','pass123'),
('Ashwin K','ashwin44@gmail.com','9000010044','pass123'),
('Shalini V','shalini45@gmail.com','9000010045','pass123'),
('Kishore R','kishore46@gmail.com','9000010046','pass123'),
('Neha P','neha47@gmail.com','9000010047','pass123'),
('Bharath M','bharath48@gmail.com','9000010048','pass123'),
('Yamini S','yamini49@gmail.com','9000010049','pass123'),
('Arjun K','arjun50@gmail.com','9000010050','pass123');

CREATE TABLE addresses (
    address_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    address TEXT,
    city VARCHAR(50),
    pincode VARCHAR(10)
);

INSERT INTO addresses (user_id,address,city,pincode) VALUES
(1,'Anna Nagar','Chennai','600040'),
(2,'KK Nagar','Madurai','625020'),
(3,'RS Puram','Coimbatore','641002'),
(4,'Fairlands','Salem','636016'),
(5,'Thillai Nagar','Trichy','620018'),
(6,'Velachery','Chennai','600042'),
(7,'Gandhipuram','Coimbatore','641012'),
(8,'Anna Salai','Chennai','600002'),
(9,'Simmakkal','Madurai','625001'),
(10,'Hasthampatti','Salem','636007'),
(11,'Porur','Chennai','600116'),
(12,'Tambaram','Chennai','600045'),
(13,'Saibaba Colony','Coimbatore','641011'),
(14,'Town Hall','Coimbatore','641001'),
(15,'Mattuthavani','Madurai','625007'),
(16,'Bibikulam','Madurai','625002'),
(17,'Ammapet','Salem','636003'),
(18,'Gugai','Salem','636006'),
(19,'Srirangam','Trichy','620006'),
(20,'Cantonment','Trichy','620001'),
(21,'Adyar','Chennai','600020'),
(22,'Besant Nagar','Chennai','600090'),
(23,'Singanallur','Coimbatore','641005'),
(24,'Peelamedu','Coimbatore','641004'),
(25,'Anna Nagar West','Chennai','600101'),
(26,'Madipakkam','Chennai','600091'),
(27,'Race Course','Coimbatore','641018'),
(28,'RS Colony','Madurai','625016'),
(29,'Alagapuram','Salem','636004'),
(30,'Woraiyur','Trichy','620003'),
(31,'Kodambakkam','Chennai','600024'),
(32,'Nanganallur','Chennai','600061'),
(33,'Ukkadam','Coimbatore','641001'),
(34,'Perur','Coimbatore','641010'),
(35,'Tirunagar','Madurai','625006'),
(36,'Ellis Nagar','Madurai','625010'),
(37,'Shevapet','Salem','636002'),
(38,'Attur','Salem','636102'),
(39,'Golden Rock','Trichy','620004'),
(40,'Puthur','Trichy','620017'),
(41,'Guindy','Chennai','600032'),
(42,'T Nagar','Chennai','600017'),
(43,'Kalapatti','Coimbatore','641048'),
(44,'Ondipudur','Coimbatore','641016'),
(45,'Vilakkuthoon','Madurai','625001'),
(46,'Koodal Nagar','Madurai','625018'),
(47,'Suramangalam','Salem','636005'),
(48,'Omalur','Salem','636455'),
(49,'Kattur','Trichy','620019'),
(50,'Thiruverumbur','Trichy','620013');

CREATE TABLE restaurants (
    restaurant_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100),
    city VARCHAR(50),
    email VARCHAR(100),
    password VARCHAR(50)
);

INSERT INTO restaurants (name,city,email,password) VALUES
('A2B','Chennai','a2b@shop.com','shop123'),
('Saravana Bhavan','Chennai','',''),
('SS Biryani','Coimbatore','',''),
('Annapoorna','Coimbatore','',''),
('Murugan Idli','Madurai','',''),
('Sangeetha','Chennai','',''),
('Dominos','Chennai','',''),
('KFC','Madurai','',''),
('Pizza Hut','Coimbatore','',''),
('Subway','Chennai','','');

CREATE TABLE menu_items (
    item_id INT AUTO_INCREMENT PRIMARY KEY,
    restaurant_id INT,
    name VARCHAR(100),
    price DECIMAL(10,2)
);

INSERT INTO menu_items (restaurant_id,name,price) VALUES
(1,'Mini Meals',120),(1,'Full Meals',180),
(2,'Idli',50),(2,'Dosa',80),
(3,'Chicken Biryani',220),(3,'Mutton Biryani',280),
(4,'Veg Meals',150),(5,'Podi Idli',90),
(6,'Paneer Butter Masala',180),
(7,'Veg Pizza',250),(8,'Chicken Bucket',350),
(9,'Cheese Pizza',300),(10,'Veg Sandwich',150);

CREATE TABLE orders (
    order_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    restaurant_id INT,
    delivery_id INT DEFAULT NULL,
    total_amount DECIMAL(10,2),
    status VARCHAR(50),
    items TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO orders (user_id,restaurant_id,total_amount,status) VALUES
(1,1,180,'Delivered'),
(2,3,220,'On the way'),
(3,2,80,'Delivered'),
(4,5,150,'Preparing'),
(5,7,250,'Delivered'),
(6,8,350,'Cancelled'),
(7,4,150,'Delivered'),
(8,3,280,'On the way'),
(9,6,180,'Delivered'),
(10,2,80,'Delivered'),
(11,7,250,'Delivered'),
(12,8,350,'Cancelled'),
(13,1,120,'Delivered'),
(14,3,220,'On the way'),
(15,5,150,'Preparing'),
(16,2,80,'Delivered'),
(17,4,150,'Delivered'),
(18,6,180,'Delivered'),
(19,7,250,'Delivered'),
(20,8,350,'Cancelled'),
(21,1,180,'Delivered'),
(22,3,220,'On the way'),
(23,2,80,'Delivered'),
(24,5,150,'Preparing'),
(25,7,250,'Delivered'),
(26,8,350,'Cancelled'),
(27,4,150,'Delivered'),
(28,3,280,'On the way'),
(29,6,180,'Delivered'),
(30,2,80,'Delivered'),
(31,7,250,'Delivered'),
(32,8,350,'Cancelled'),
(33,1,120,'Delivered'),
(34,3,220,'On the way'),
(35,5,150,'Preparing'),
(36,2,80,'Delivered'),
(37,4,150,'Delivered'),
(38,6,180,'Delivered'),
(39,7,250,'Delivered'),
(40,8,350,'Cancelled'),
(41,1,180,'Delivered'),
(42,3,220,'On the way'),
(43,2,80,'Delivered'),
(44,5,150,'Preparing'),
(45,7,250,'Delivered'),
(46,8,350,'Cancelled'),
(47,4,150,'Delivered'),
(48,3,280,'On the way'),
(49,6,180,'Delivered'),
(50,2,80,'Delivered');

CREATE TABLE admin (
    admin_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100),
    email VARCHAR(100),
    password VARCHAR(50)
);

INSERT INTO admin (name,email,password) VALUES
('QuickBite Admin','admin@quickbite.com','admin123');

CREATE TABLE delivery_boy (
    delivery_boy_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100),
    email VARCHAR(100),
    password VARCHAR(50),
    status VARCHAR(50) DEFAULT 'available'
);

INSERT INTO delivery_boy (name,email,password,status) VALUES
('Ravi Kumar','ravi@delivery.com','del123','available');

CREATE TABLE reviews (
    review_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    order_id INT,
    rating INT CHECK (rating >= 1 AND rating <= 5),
    review_text TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id),
    FOREIGN KEY (order_id) REFERENCES orders(order_id)
);

INSERT INTO reviews (user_id, order_id, rating, review_text) VALUES
(1, 1, 5, 'Excellent food and fast delivery!'),
(3, 3, 4, 'Good taste, but delivery was a bit late.'),
(5, 5, 5, 'Amazing pizza, will order again!'),
(7, 7, 4, 'Nice food, good packaging.'),
(9, 9, 5, 'Best biryani in town!'),
(13, 13, 4, 'Tasty meals, reasonable price.'),
(16, 16, 5, 'Fresh and delicious idli.'),
(17, 17, 4, 'Good vegetarian options.'),
(18, 18, 5, 'Authentic South Indian food.'),
(19, 19, 5, 'Great pizza quality.');

CREATE TABLE restaurant_owner (
    owner_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100),
    email VARCHAR(100),
    password VARCHAR(50)
);

INSERT INTO restaurant_owner (name,email,password) VALUES
('A2B Owner','a2b@shop.com','shop123');