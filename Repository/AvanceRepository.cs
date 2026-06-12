using Dapper;
using DentisFlow.Models;
using System.Collections.Generic;
using System.Data.SqlClient;
using System.Threading.Tasks;

namespace DentisFlow.Repository
{
    public class AvanceRepository : IAvanceRepository
    {
        private readonly string cadenaSQL;

        public AvanceRepository(IConfiguration config)
        {
            cadenaSQL = config.GetConnectionString("CadenaSQL");
        }

        public async Task<IEnumerable<Avance>> GetAvancesByPacienteAsync(int idPaciente)
        {
            using var con = new SqlConnection(cadenaSQL);
            var query = "SELECT * FROM Avance WHERE idPaciente = @idPaciente ORDER BY fecha DESC";
            return await con.QueryAsync<Avance>(query, new { idPaciente });
        }

        public async Task<int> CreateAvanceAsync(Avance avance)
        {
            using var con = new SqlConnection(cadenaSQL);
            var query = @"
                INSERT INTO Avance (idPaciente, fecha, descripcion, foto)
                VALUES (@idPaciente, @fecha, @descripcion, @foto);
                SELECT CAST(SCOPE_IDENTITY() as int);
            ";
            return await con.ExecuteScalarAsync<int>(query, avance);
        }

        public async Task DeleteAvanceAsync(int idAvance)
        {
            using var con = new SqlConnection(cadenaSQL);
            var query = "DELETE FROM Avance WHERE idAvance = @idAvance";
            await con.ExecuteAsync(query, new { idAvance });
        }
    }
}
