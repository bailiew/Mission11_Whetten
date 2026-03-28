using DefaultNamespace;
using Microsoft.AspNetCore.Mvc;

namespace Bookstore.API.Controllers;

[Route("[controller]")]
[ApiController]

// Handles read operations for bookstore data
public class BookController : ControllerBase
{
    private BookDbContext _bookContext;

    public BookController(BookDbContext temp) => _bookContext = temp;
    
    // Returns a page of books with optional title sort direction
    [HttpGet("AllBooks")]
    public IActionResult GetBooks(int pageSize = 5, int pageNum = 1, string sortOrder = "asc", [FromQuery] List<string>? categories = null)
    {
        var query = _bookContext.Books.AsQueryable();

        if (categories != null && categories.Any())
        {
            query = query.Where(b => categories.Contains(b.Category));
        }

        // Sort by title for consistent page ordering
        query = sortOrder.ToLower() == "desc"
            ? query.OrderByDescending(b => b.Title)
            : query.OrderBy(b => b.Title);
        
        // Apply pagination
        var allBooks = query
            .Skip((pageNum - 1) * pageSize)
            .Take(pageSize)
            .ToList();

        // Send total count so the frontend can build page buttons
        var totalNumBooks = query.Count();

        var someObject = new
        {
            books = allBooks,
            totalNumBooks = totalNumBooks
        };
        
        return Ok(someObject);
    }

    [HttpGet("GetCategories")]
    public IActionResult GetCategories()
    {
        var categories = _bookContext.Books
            .Select(b => b.Category)
            .Distinct()
            .ToList();

        return Ok(categories);
    }
}