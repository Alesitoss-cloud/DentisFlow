using Dapper;
using DentisFlow.Models;
using System.Data.SqlClient;

namespace DentisFlow.Repository
{
    public class RecetaRepository : IRecetaRepository
    {
        private readonly string cadenaSQL;

        public RecetaRepository(IConfiguration config)
        {
            cadenaSQL = config.GetConnectionString("CadenaSQL");
        }

        public async Task<IEnumerable<Receta>> GetAll()
        {
            using var con = new SqlConnection(cadenaSQL);
            var query = "SELECT * FROM Receta";
            return await con.QueryAsync<Receta>(query);
        }

        public async Task<Receta> GetById(int id)
        {
            using var con = new SqlConnection(cadenaSQL);
            var query = "SELECT * FROM Receta WHERE idReceta=@id";
            return await con.QueryFirstOrDefaultAsync<Receta>(query, new { id = id });
        }

        public async Task<IEnumerable<Receta>> GetByConsultaId(int idConsulta)
        {
            using var con = new SqlConnection(cadenaSQL);
            var query = "SELECT * FROM Receta WHERE idConsulta=@idConsulta";
            return await con.QueryAsync<Receta>(query, new { idConsulta = idConsulta });
        }

        public async Task<int> Create(Receta receta)
        {
            using var con = new SqlConnection(cadenaSQL);
            var query = @"INSERT INTO Receta (idConsulta, fechaReceta, observaciones) 
                          VALUES (@idConsulta, @fechaReceta, @observaciones);
                          SELECT CAST(SCOPE_IDENTITY() as int);";
            return await con.QuerySingleAsync<int>(query, receta);
        }

        public async Task Update(Receta receta)
        {
            using var con = new SqlConnection(cadenaSQL);
            var query = @"UPDATE Receta 
                          SET idConsulta=@idConsulta, fechaReceta=@fechaReceta, observaciones=@observaciones 
                          WHERE idReceta=@idReceta";
            await con.ExecuteAsync(query, receta);
        }

        public async Task Delete(int id)
        {
            using var con = new SqlConnection(cadenaSQL);
            var query = "DELETE FROM Receta WHERE idReceta=@id";
            await con.ExecuteAsync(query, new { id = id });
        }
    }
}
