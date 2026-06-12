using DentisFlow.Repository;
using DentisFlow.Service;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllers();

// Configurar CORS (Permitir peticiones del frontend desde cualquier origen, útil si abres el HTML localmente)
builder.Services.AddCors(options =>
{
    options.AddPolicy("PermitirTodo", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

// Para Consulta
builder.Services.AddScoped<IConsultaRepository, ConsultaRepository>();
builder.Services.AddScoped<IConsultaService, ConsultaService>();

// Para paciente
builder.Services.AddScoped<IPacienteRepository, PacienteRepository>();
builder.Services.AddScoped<IPacienteService, PacienteService>();

// Para cita
builder.Services.AddScoped<ICitaRepository, CitaRepository>();
builder.Services.AddScoped<ICitaService, CitaService>();

// Para doctor
builder.Services.AddScoped<IDoctorRepository, DoctorRepository>();
builder.Services.AddScoped<IDoctorService, DoctorService>();

// Para pago
builder.Services.AddScoped<IPagoRepository, PagoRepository>();
builder.Services.AddScoped<IPagoService, PagoService>();

// Para receta y medicamentos
builder.Services.AddScoped<IMedicamentoRepository, MedicamentoRepository>();
builder.Services.AddScoped<IMedicamentoService, MedicamentoService>();
builder.Services.AddScoped<IRecetaRepository, RecetaRepository>();
builder.Services.AddScoped<IRecetaService, RecetaService>();
builder.Services.AddScoped<IRecetaMedicamentoRepository, RecetaMedicamentoRepository>();
builder.Services.AddScoped<IRecetaMedicamentoService, RecetaMedicamentoService>();

// Para avance de pacientes
builder.Services.AddScoped<IAvanceRepository, AvanceRepository>();
builder.Services.AddScoped<IAvanceService, AvanceService>();

// Para usuarios/login
builder.Services.AddScoped<IUsuarioRepository, UsuarioRepository>();

// Configurar JWT Authentication
var jwtKey = builder.Configuration["Jwt:Key"] ?? "DentisFlowSecretKeyForJwtAuthenticationVerySecure12345!!!";
builder.Services.AddAuthentication(Microsoft.AspNetCore.Authentication.JwtBearer.JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new Microsoft.IdentityModel.Tokens.TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"] ?? "DentisFlowBackend",
            ValidAudience = builder.Configuration["Jwt:Audience"] ?? "DentisFlowFrontend",
            IssuerSigningKey = new Microsoft.IdentityModel.Tokens.SymmetricSecurityKey(System.Text.Encoding.UTF8.GetBytes(jwtKey))
        };
    });

// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();

// Habilitar la política de CORS antes de mapear los controladores
app.UseCors("PermitirTodo");

// Middleware para servir archivos por defecto (index.html) y archivos estáticos (style.css, app.js)
// Deben estar ubicados dentro de la carpeta 'wwwroot' de tu proyecto de C#
app.UseDefaultFiles();
app.UseStaticFiles();

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();