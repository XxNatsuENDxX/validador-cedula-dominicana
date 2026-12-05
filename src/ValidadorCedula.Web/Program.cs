using System.Text.Json;
using ValidadorCedula.Web.Models;
using ValidadorCedula.Web.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddSingleton<CedulaModulo10Validator>();
builder.Services.ConfigureHttpJsonOptions(options =>
{
    options.SerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.CamelCase;
});

builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

var app = builder.Build();

app.UseCors();
app.UseDefaultFiles();
app.UseStaticFiles();

app.MapGet("/api/health", () => Results.Ok(new
{
    status = "ok",
    servicio = "Validador de Cédula Dominicana (Módulo 10)",
    timestampUtc = DateTime.UtcNow
}));

app.MapGet("/api/cedula/validar", (string? cedula, CedulaModulo10Validator validator) =>
{
    var resultado = validator.Validar(cedula);
    return Results.Ok(resultado);
});

app.MapGet("/api/cedula/validar/{cedula}", (string cedula, CedulaModulo10Validator validator) =>
{
    var resultado = validator.Validar(cedula);
    return Results.Ok(resultado);
});

app.MapPost("/api/cedula/validar", (ValidarCedulaRequest? request, CedulaModulo10Validator validator) =>
{
    if (request is null)
    {
        return Results.BadRequest(new
        {
            codigoEstado = "SOLICITUD_INVALIDA",
            mensaje = "Debe enviar un cuerpo JSON válido con el campo 'cedula'."
        });
    }

    var resultado = validator.Validar(request.Cedula);
    return Results.Ok(resultado);
});

app.Run();

public partial class Program { }
