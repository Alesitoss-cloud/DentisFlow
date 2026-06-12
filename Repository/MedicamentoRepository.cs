using Dapper;
using DentisFlow.Models;
using System.Data.SqlClient;

namespace DentisFlow.Repository
{
    public class MedicamentoRepository : IMedicamentoRepository
    {
        private readonly string cadenaSQL;

        public MedicamentoRepository(IConfiguration config)
        {
            cadenaSQL = config.GetConnectionString("CadenaSQL");
        }

        public async Task<IEnumerable<Medicamento>> GetAll()
        {
            using var con = new SqlConnection(cadenaSQL);
            var query = "SELECT * FROM Medicamento";
            return await con.QueryAsync<Medicamento>(query);
        }

        public async Task<Medicamento> GetById(int id)
        {
            using var con = new SqlConnection(cadenaSQL);
            var query = "SELECT * FROM Medicamento WHERE idMedicamentos=@id";
            return await con.QueryFirstOrDefaultAsync<Medicamento>(query, new { id = id });
        }

        public async Task Create(Medicamento medicamento)
        {
            using var con = new SqlConnection(cadenaSQL);
            var query = @"INSERT INTO Medicamento (nombre, descripcion, estado, unidad, costo) 
                          VALUES (@nombre, @descripcion, @estado, @unidad, @costo)";
            await con.ExecuteAsync(query, medicamento);
        }

        public async Task Update(Medicamento medicamento)
        {
            using var con = new SqlConnection(cadenaSQL);
            var query = @"UPDATE Medicamento 
                          SET nombre=@nombre, descripcion=@descripcion, estado=@estado, unidad=@unidad, costo=@costo 
                          WHERE idMedicamentos=@idMedicamentos";
            await con.ExecuteAsync(query, medicamento);
        }

        public async Task Delete(int id)
        {
            using var con = new SqlConnection(cadenaSQL);
            var query = "DELETE FROM Medicamento WHERE idMedicamentos=@id";
            await con.ExecuteAsync(query, new { id = id });
        }
    }
}
