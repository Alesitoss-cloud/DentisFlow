using Dapper;
using DentisFlow.Models;
using System.Data.SqlClient;
using System.Threading.Tasks;
using Microsoft.Extensions.Configuration;
using System.Linq;

namespace DentisFlow.Repository
{
    public class UsuarioRepository : IUsuarioRepository
    {
        private readonly string cadenaSQL;

        public UsuarioRepository(IConfiguration config)
        {
            cadenaSQL = config.GetConnectionString("CadenaSQL");
        }

        public async Task<Usuario> GetUsuarioByCorreoAsync(string correo)
        {
            using var con = new SqlConnection(cadenaSQL);
            var query = "SELECT * FROM Usuario WHERE correo = @correo";
            var results = await con.QueryAsync<Usuario>(query, new { correo });
            return results.FirstOrDefault();
        }
        public async Task<int> CreateUsuarioAsync(Usuario usuario)
        {
            using var con = new SqlConnection(cadenaSQL);
            var query = "INSERT INTO Usuario (nombre, correo, passwordHash, rol) VALUES (@nombre, @correo, @passwordHash, @rol); SELECT CAST(SCOPE_IDENTITY() as int);";
            return await con.ExecuteScalarAsync<int>(query, usuario);
        }
    }
}
