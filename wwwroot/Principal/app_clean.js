Created At: 2026-06-12T01:32:14Z
Completed At: 2026-06-12T01:32:26Z
File Path: `file:///C:/Users/lugol/source/repos/DentisFlow/Program.cs`
Total Lines: 97
Total Bytes: 3577
Showing lines 65 to 95
The following code has been modified to include a line number before every line, in the format: <line_number>: <original_line>. Please note that any changes targeting the original code should remove the line number, colon, and leading space.
65:             ValidateIssuerSigningKey = true,
66:             ValidIssuer = builder.Configuration["Jwt:Issuer"] ?? "DentisFlowBackend",
67:             ValidAudience = builder.Configuration["Jwt:Audience"] ?? "DentisFlowFrontend",
68:             IssuerSigningKey = new Microsoft.IdentityModel.Tokens.SymmetricSecurityKey(System.Text.Encoding.UTF8.GetBytes(jwtKey))
69:         };
70:     });
71: 
72: // Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
73: builder.Services.AddOpenApi();
74: 
75: var app = builder.Build();
76: 
77: // Configure the HTTP request pipeline.
78: if (app.Environment.IsDevelopment())
79: {
80:     app.MapOpenApi();
81: }
82: 
83: app.UseHttpsRedirection();
84: 
85: // Habilitar la polÃ­tica de CORS antes de mapear los controladores
86: app.UseCors("PermitirTodo");
87: 
88: // Middleware para servir archivos por defecto (index.html) y archivos estÃ¡ticos (style.css, app.js)
89: // Deben estar ubicados dentro de la carpeta 'wwwroot' de tu proyecto de C#
90: app.UseDefaultFiles();
91: app.UseStaticFiles();
92: 
93: app.UseAuthorization();
94: 
95: app.MapControllers();
The above content does NOT show the entire file contents. If you need to view any lines of the file which were not shown to complete your task, call this tool again to view those lines.

