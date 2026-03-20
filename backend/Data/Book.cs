using System.ComponentModel.DataAnnotations;

namespace Bookstore.API.Data;

// EF Core model for the Books table in SQLite.
public class Book
{
    // Primary key.
    [Key][Required]
    public int BookID { get; set; }

    // Core book details
    [Required]
    public string Title { get; set; }
    [Required]
    public string Author { get; set; }
    [Required]
    public string Publisher { get; set; }
    [Required]
    public string ISBN { get; set; }
    [Required]
    public string Classification { get; set; }
    [Required]
    public string Category { get; set; }

    // Additional data used in the list display.
    [Required]
    public int PageCount { get; set; }
    [Required]
    public decimal Price { get; set; }
    
}