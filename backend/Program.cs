using Microsoft.EntityFrameworkCore;
using backend.Models;
using System.IO;

var builder = WebApplication.CreateBuilder(args);

// Enables generated OpenAPI docs in development.
builder.Services.AddOpenApi();

// Allow frontend requests during development (Cors baby!)
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        // kind of suspicious - In production, you should be more restrictive with CORS. For development, this is fine.
        policy.AllowAnyOrigin().AllowAnyHeader().AllowAnyMethod();
    });
});

var databasePath = Path.Combine(builder.Environment.ContentRootPath, "Bookstore.sqlite");

builder.Services.AddDbContext<BookstoreContext>(options =>
    options.UseSqlite($"Data Source={databasePath}"));

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();
app.UseCors();

// Returns paginated books and supports optional category filtering.
app.MapGet("/books", async (
    BookstoreContext db,
    int page = 1,
    int pageSize = 5,
    string sortBy = "",
    string[]? categories = null) =>
{
    // Start with a queryable so filters/sorting stay in SQL.
    var query = db.Books.AsQueryable();

    if (categories is { Length: > 0 })
    {
        // Include books that match any selected category.
        query = query.Where(b => categories.Contains(b.Category));
    }

    if (string.Equals(sortBy, "Title", StringComparison.OrdinalIgnoreCase))
    {
        query = query.OrderBy(b => b.Title);
    }

    // Count after filters so pagination reflects the filtered result set.
    var total = await query.CountAsync();

    var books = await query
        .Skip((page - 1) * pageSize)
        .Take(pageSize)
        .ToListAsync();

    return Results.Ok(new { books, total, page, pageSize });
});

// Returns category values for the filter checkbox list.
app.MapGet("/books/categories", async (BookstoreContext db) =>
{
    var categories = await db.Books
        .Select(b => b.Category)
        .Distinct()
        .OrderBy(c => c)
        .ToListAsync();

    return Results.Ok(categories);
});

// Returns a single book by id.
app.MapGet("/books/{id:int}", async (BookstoreContext db, int id) =>
{
    var book = await db.Books.FindAsync(id);

    if (book is null)
    {
        return Results.NotFound(new { message = $"Book with id {id} was not found." });
    }

    return Results.Ok(book);
});

// Creates a new book record.
app.MapPost("/books", async (BookstoreContext db, Book book) =>
{
    db.Books.Add(book);
    await db.SaveChangesAsync();

    return Results.Created($"/books/{book.BookID}", book);
});

// Updates an existing book record.
app.MapPut("/books/{id:int}", async (BookstoreContext db, int id, Book updatedBook) =>
{
    var existingBook = await db.Books.FindAsync(id);

    if (existingBook is null)
    {
        return Results.NotFound(new { message = $"Book with id {id} was not found." });
    }

    existingBook.Title = updatedBook.Title;
    existingBook.Author = updatedBook.Author;
    existingBook.Publisher = updatedBook.Publisher;
    existingBook.ISBN = updatedBook.ISBN;
    existingBook.Classification = updatedBook.Classification;
    existingBook.Category = updatedBook.Category;
    existingBook.PageCount = updatedBook.PageCount;
    existingBook.Price = updatedBook.Price;

    await db.SaveChangesAsync();

    return Results.Ok(existingBook);
});

// Deletes an existing book record.
app.MapDelete("/books/{id:int}", async (BookstoreContext db, int id) =>
{
    var existingBook = await db.Books.FindAsync(id);

    if (existingBook is null)
    {
        return Results.NotFound(new { message = $"Book with id {id} was not found." });
    }

    db.Books.Remove(existingBook);
    await db.SaveChangesAsync();

    return Results.NoContent();
});

app.Run();
