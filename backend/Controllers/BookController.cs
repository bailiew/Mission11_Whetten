using DefaultNamespace;
using Bookstore.API.Data;
using Microsoft.AspNetCore.Mvc;

namespace Bookstore.API.Controllers;

[Route("[controller]")]
[ApiController]

// Handles CRUD operations for bookstore data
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
            .OrderBy(c => c)
            .ToList();

        return Ok(categories);
    }

    [HttpGet("{id}")]
    public IActionResult GetBookById(int id)
    {
        var book = _bookContext.Books.FirstOrDefault(b => b.BookID == id);

        if (book == null)
        {
            return NotFound($"Book with id {id} was not found.");
        }

        return Ok(book);
    }

    // Adds a new book record from the admin page form.
    [HttpPost("AddBook")]
    public IActionResult AddBook([FromBody] Book newBook)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        _bookContext.Books.Add(newBook);
        _bookContext.SaveChanges();

        return CreatedAtAction(nameof(GetBookById), new { id = newBook.BookID }, newBook);
    }

    // Updates an existing book selected in the admin table.
    [HttpPut("UpdateBook/{id}")]
    public IActionResult UpdateBook(int id, [FromBody] Book updatedBook)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var existingBook = _bookContext.Books.FirstOrDefault(b => b.BookID == id);

        if (existingBook == null)
        {
            return NotFound($"Book with id {id} was not found.");
        }

        existingBook.Title = updatedBook.Title;
        existingBook.Author = updatedBook.Author;
        existingBook.Publisher = updatedBook.Publisher;
        existingBook.ISBN = updatedBook.ISBN;
        existingBook.Classification = updatedBook.Classification;
        existingBook.Category = updatedBook.Category;
        existingBook.PageCount = updatedBook.PageCount;
        existingBook.Price = updatedBook.Price;

        _bookContext.SaveChanges();

        return Ok(existingBook);
    }

    // Removes a book from the catalog by id.
    [HttpDelete("DeleteBook/{id}")]
    public IActionResult DeleteBook(int id)
    {
        var existingBook = _bookContext.Books.FirstOrDefault(b => b.BookID == id);

        if (existingBook == null)
        {
            return NotFound($"Book with id {id} was not found.");
        }

        _bookContext.Books.Remove(existingBook);
        _bookContext.SaveChanges();

        return NoContent();
    }
}