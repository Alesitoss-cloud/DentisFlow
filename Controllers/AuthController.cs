using DentisFlow.Models;
using DentisFlow.Repository;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using System;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using System.Threading.Tasks;
using BCrypt.Net;

namespace DentisFlow.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly IUsuarioRepository _usuarioRepository;
        private readonly IDoctorRepository _doctorRepository;
        private readonly IConfiguration _config;

        public AuthController(IUsuarioRepository usuarioRepository, IDoctorRepository doctorRepository, IConfiguration config)
        {
            _usuarioRepository = usuarioRepository;
            _doctorRepository = doctorRepository;
            _config = config;
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequest request)
        {
            // 1. Buscar el usuario en la BD por correo
            var usuario = await _usuarioRepository.GetUsuarioByCorreoAsync(request.correo);

            if (usuario == null)
            {
                return Unauthorized(new { message = "Correo o contraseña incorrectos." });
            }

            // 2. Verificar la contraseña encriptada usando BCrypt
            bool isPasswordValid = BCrypt.Net.BCrypt.Verify(request.password, usuario.passwordHash);

            if (!isPasswordValid)
            {
                return Unauthorized(new { message = "Correo o contraseña incorrectos." });
            }

            // 3. Generar el Token JWT
            var tokenString = GenerateJwtToken(usuario);

            return Ok(new LoginResponse
            {
                token = tokenString,
                nombre = usuario.nombre,
                rol = usuario.rol
            });
        }

        private string GenerateJwtToken(Usuario user)
        {
            var securityKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_config["Jwt:Key"]));
            var credentials = new SigningCredentials(securityKey, SecurityAlgorithms.HmacSha256);

            var claims = new[]
            {
                new Claim(JwtRegisteredClaimNames.Sub, user.correo),
                new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
                new Claim(ClaimTypes.NameIdentifier, user.idUsuario.ToString()),
                new Claim(ClaimTypes.Name, user.nombre),
                new Claim(ClaimTypes.Role, user.rol)
            };

            var token = new JwtSecurityToken(
                issuer: _config["Jwt:Issuer"],
                audience: _config["Jwt:Audience"],
                claims: claims,
                expires: DateTime.Now.AddHours(24),
                signingCredentials: credentials);

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
        [HttpGet("hash")]
        public IActionResult GetHash(string pass)
        {
            return Ok(BCrypt.Net.BCrypt.HashPassword(pass));
        }

        [HttpPost("registerDoctor")]
        // [Microsoft.AspNetCore.Authorization.Authorize(Roles = "Admin")] // Descomentar para proteger después de probar
        public async Task<IActionResult> RegisterDoctor([FromBody] RegisterDoctorRequest request)
        {
            try
            {
                // 1. Verificar si el correo ya existe
                var existingUser = await _usuarioRepository.GetUsuarioByCorreoAsync(request.correo);
                if (existingUser != null)
                {
                    return BadRequest(new { message = "El correo electrónico ya está registrado." });
                }

                // 2. Crear el Usuario
                var usuario = new Usuario
                {
                    nombre = request.nombre + " " + request.apellido,
                    correo = request.correo,
                    passwordHash = BCrypt.Net.BCrypt.HashPassword(request.password),
                    rol = "Doctor"
                };

                await _usuarioRepository.CreateUsuarioAsync(usuario);

                // 3. Crear el Doctor
                var doctor = new Doctor
                {
                    idEspecialidad = request.especialidad,
                    nombre = request.nombre,
                    apellidoP = request.apellido,
                    apellidoM = "", // vacío como acordamos
                    telefono = request.telefono,
                    direccion = "", // vacío
                    correo = request.correo,
                    fechaNacimiento = null,
                    licencia = request.licencia
                };

                await _doctorRepository.Create(doctor);

                return Ok(new { message = "Doctor registrado exitosamente." });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Ocurrió un error al registrar el doctor.", error = ex.Message });
            }
        }
    }
}
