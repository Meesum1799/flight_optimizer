Flight Optimizer Command Line (Part 1)
=============================

Install Dependencies
--------------------
- pip install requests

Command Syntax
--------------
- python3 flight-optimizer_part1.py --from <DEPARTURE_CITY> --to <DEST1> <DEST2> ...

Example
-------
python3 flight-optimizer_part1.py --from "New York" --to "London" "Paris" "Tokyo" "Dubai"


Flight Optimizer Web Application (Part 2)
================================

A full-stack web application that helps users find the most cost-effective flights based on price per kilometer.

Project Structure
-----------------
- backend/: Node.js/Express server with flight optimization API  
- frontend/: React web application with user interface  

Features
--------
- User-friendly web interface for flight optimization  
- Real-time flight search using Kiwi.com APIs  
- Best value calculation based on cost per kilometer  
- Responsive design for mobile and desktop  

API Integration
---------------
- Uses Kiwi.com Tequila API for flight data  
- Authenticates with provided API key stored in .env  
- Searches for flights in the next 24 hours  
- Calculates distances between airports  

Technology Stack
----------------
Backend:
- Node.js  
- Express.js  
- dotenv for environment variables  
- node-fetch for API calls  

Frontend:
- React 18  
- Webpack for bundling  
- Modern ES6+ JavaScript  
- CSS3 with responsive design  

Setup and Installation
----------------------
See run-app.txt for detailed setup and running instructions.
