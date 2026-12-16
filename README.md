# Food Delivery System

## Project Overview
The Food Delivery System is a DBMS-based web application designed to manage online food ordering and delivery operations. It provides separate functionalities for customers, restaurant owners, delivery personnel, and administrators.

## Features
- User registration and login
- Restaurant and menu management
- Food ordering and order tracking
- Customer order management
- Restaurant owner dashboard
- Delivery personnel dashboard
- Admin dashboard
- MySQL database integration

## Technologies Used
- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Node.js, Express.js
- **Database:** MySQL
- **Database Driver:** mysql2

## Project Structure
- `index.html` – Main page
- `pages/` – Application pages
- `css/` – Stylesheets
- `js/` – JavaScript files
- `server.js` – Backend server
- `db.js` – Database connection
- `food_delivery.sql` – Database schema and sample data

## Installation and Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/Kamatchi712/Food-Delivery-System.git
   ```

2. Navigate into the project folder:
   ```bash
   cd "food devliery system"
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

4. Create a `.env` file in the project root:
   ```env
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=food_delivery
   ```

5. Import `food_delivery.sql` into MySQL.

6. Start the application:
   ```bash
   npm start
   ```

## Security
Database credentials are stored in `.env`. Do not upload `.env` to GitHub.

## Author
Project developed as a DBMS academic project.
