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
var configuredOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [];
// Normalize origins so accidental trailing slashes do not break CORS matching.
var allowedOrigins = configuredOrigins
    .Where(origin => !string.IsNullOrWhiteSpace(origin))
    .Select(origin => origin.Trim().TrimEnd('/'))
    .Distinct(StringComparer.OrdinalIgnoreCase)
    .ToArray();

builder.Services.AddCors(options =>
{
    options.AddPolicy("FrontendPolicy", policy =>
    {
        // Mission deployment uses explicit frontend origins (not wildcard) with credentials.
        policy
            .WithOrigins(allowedOrigins)
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials();
    });
});

var app = builder.Build();

// Only expose OpenAPI endpoint while developing
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

// Allow the Vite frontend to access this API
app.UseCors("FrontendPolicy");

//app.UseHttpsRedirection();

app.UseAuthorization();

// Map attribute-routed controllers
app.MapControllers();

app.Run();
