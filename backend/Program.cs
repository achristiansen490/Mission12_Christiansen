using Microsoft.EntityFrameworkCore;
using backend.Models;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddOpenApi();

builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.AllowAnyOrigin().AllowAnyHeader().AllowAnyMethod();
    });
});

builder.Services.AddDbContext<BookstoreContext>(options =>
    options.UseSqlite("Data Source=../Bookstore.sqlite"));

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
    var query = db.Books.AsQueryable();

    if (categories is { Length: > 0 })
    {
        query = query.Where(b => categories.Contains(b.Category));
    }

    if (string.Equals(sortBy, "Title", StringComparison.OrdinalIgnoreCase))
    {
        query = query.OrderBy(b => b.Title);
    }

    var total = await query.CountAsync();

    var books = await query
        .Skip((page - 1) * pageSize)
        .Take(pageSize)
        .ToListAsync();

    return Results.Ok(new { books, total, page, pageSize });
});

app.MapGet("/books/categories", async (BookstoreContext db) =>
{
    var categories = await db.Books
        .Select(b => b.Category)
        .Distinct()
        .OrderBy(c => c)
        .ToListAsync();

    return Results.Ok(categories);
});

app.Run();
