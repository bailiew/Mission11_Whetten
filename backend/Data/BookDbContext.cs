using Bookstore.API.Data;
using Microsoft.EntityFrameworkCore;

namespace DefaultNamespace;

// EF Core database context for bookstore entities
public class BookDbContext : DbContext
{
    // Injects configured DbContext options from Program.cs
    public BookDbContext(DbContextOptions<BookDbContext> options) : base(options)
    {
        
    }
    
    // Represents the Books table in the database
    public DbSet<Book> Books { get; set; }
}