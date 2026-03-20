using DefaultNamespace;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// Register MVC controllers for API endpoints
builder.Services.AddControllers();

// Enable OpenAPI docs in development
builder.Services.AddOpenApi();

// Configure EF Core to use SQLite with the app connection string
builder.Services.AddDbContext<BookDbContext>(options =>
    options.UseSqlite(builder.Configuration.GetConnectionString("BookConnection")));

// Allow frontend app to call this API from a different origin
builder.Services.AddCors();

var app = builder.Build();

// Only expose OpenAPI endpoint while developing
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

// Allow the Vite frontend to access this API
app.UseCors(x => x.WithOrigins("http://localhost:5173").AllowAnyHeader().AllowAnyMethod().AllowCredentials());

//app.UseHttpsRedirection();

app.UseAuthorization();

// Map attribute-routed controllers
app.MapControllers();

app.Run();
