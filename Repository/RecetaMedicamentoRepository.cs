using Dapper;
using DentisFlow.Models;
using System.Data.SqlClient;

namespace DentisFlow.Repository
{
    public class RecetaMedicamentoRepository : IRecetaMedicamentoRepository
    {
        private readonly string cadenaSQL;

        public RecetaMedicamentoRepository(IConfiguration config)
        {
            cadenaSQL = config.GetConnectionString("CadenaSQL");
        }

        public async Task<IEnumerable<RecetaMedicamento>> GetAll()
        {
            using var con = new SqlConnection(cadenaSQL);
            var query = "SELECT * FROM RecetaMedicamento";
            return await con.QueryAsync<RecetaMedicamento>(query);
        }

        public async Task<IEnumerable<RecetaMedicamento>> GetByRecetaId(int idReceta)
        {
            using var con = new SqlConnection(cadenaSQL);
            var query = "SELECT * FROM RecetaMedicamento WHERE idReceta=@idReceta";
            return await con.QueryAsync<RecetaMedicamento>(query, new { idReceta = idReceta });
        }

        public async Task Create(RecetaMedicamento recetaMedicamento)
        {
            using var con = new SqlConnection(cadenaSQL);
            var query = @"INSERT INTO RecetaMedicamento (idReceta, idMedicamento, dosis, frecuencia, duracion, indicaciones) 
                          VALUES (@idReceta, @idMedicamento, @dosis, @frecuencia, @duracion, @indicaciones)";
            await con.ExecuteAsync(query, recetaMedicamento);
        }

        public async Task Update(RecetaMedicamento recetaMedicamento)
        {
            using var con = new SqlConnection(cadenaSQL);
            var query = @"UPDATE RecetaMedicamento 
                          SET idReceta=@idReceta, idMedicamento=@idMedicamento, dosis=@dosis, frecuencia=@frecuencia, duracion=@duracion, indicaciones=@indicaciones 
                          WHERE idRecetaMedicamento=@idRecetaMedicamento";
            await con.ExecuteAsync(query, recetaMedicamento);
        }

        public async Task Delete(int id)
        {
            using var con = new SqlConnection(cadenaSQL);
            var query = "DELETE FROM RecetaMedicamento WHERE idRecetaMedicamento=@id";
            await con.ExecuteAsync(query, new { id = id });
        }
    }
}
