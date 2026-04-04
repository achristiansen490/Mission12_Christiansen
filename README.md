# Bookstore Application

This is a full-stack application with a React frontend and a .NET backend, displaying a list of books from a SQLite database with pagination and sorting.

## Prerequisites

- .NET 10.0 SDK
- Node.js 24+
- SQLite (for database inspection, optional)

## Setup and Running

### Backend (.NET)

1. Navigate to the `backend` directory:
   ```
   cd backend
   ```

2. Restore dependencies:
   ```
   dotnet restore
   ```

3. Build the project:
   ```
   dotnet build
   ```

4. Run the backend:
   ```
   dotnet run
   ```
   The API will be available at `https://localhost:7291` (HTTPS) and `http://localhost:5122` (HTTP).

### Frontend (React + TypeScript + Vite)

1. Navigate to the `frontend` directory:
   ```
   cd frontend
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Start the development server:
   ```
   npm run dev
   ```
   The app will be available at `http://localhost:5173`.

## Features

- Display books with pagination (5, 10, or 20 books per page)
- Sort books by title
- Filter books by category
- Full CRUD for books (add, edit, delete)
- Shopping cart with quantity summary and total
- Styled with Bootstrap

## API Endpoints

- `GET /books?page=1&pageSize=5&sortBy=Title` - Fetch paginated and sorted books
- `GET /books/categories` - Fetch distinct categories
- `GET /books/{id}` - Fetch a single book by id
- `POST /books` - Create a new book
- `PUT /books/{id}` - Update an existing book
- `DELETE /books/{id}` - Delete a book

## Production Deployment (Azure)

- Frontend (Azure Static Web Apps): `https://orange-wave-08a7e851e.7.azurestaticapps.net`
- Backend (Azure App Service): `https://mission13-christiansen-bhaebjf3h9bubyfr.francecentral-01.azurewebsites.net`

### Production Configuration Notes

- Frontend uses `VITE_API_BASE_URL` to target the deployed backend.
- Backend App Service CORS allows the frontend origin:
  `https://orange-wave-08a7e851e.7.azurestaticapps.net`
- SQLite database (`Bookstore.sqlite`) is included in backend publish output.

## Database

The application uses `Bookstore.sqlite` located in the root directory. The database contains a `Books` table with the following columns:
- BookID (Primary Key)
- Title
- Author
- Publisher
- ISBN
- Classification
- Category
- PageCount
- Price

## Technologies Used

- Frontend: React, TypeScript, Vite, Bootstrap
- Backend: .NET 10, Entity Framework Core, SQLite
- Code Formatting: Prettier
