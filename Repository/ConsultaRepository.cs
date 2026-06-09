using Dapper;
using DentisFlow.Models;
using System.Data.SqlClient;

namespace DentisFlow.Repository
{
    public class ConsultaRepository : IConsultaRepository
    {
        //Crear nuestro connection sql
        private readonly string cadenaSQL;

        //crear constructor
        public ConsultaRepository(IConfiguration config)
        {
            cadenaSQL = config.GetConnectionString("CadenaSQL");
        }




        // Get 
        public async Task<IEnumerable<Consulta>> GetAll()
        {
            using var con = new SqlConnection(cadenaSQL);

            var query = "SELECT * FROM Consulta";

            return await con.QueryAsync<Consulta>(query);
        }

        public async Task<Consulta> GetById(int id)
        {
            using var con = new SqlConnection(cadenaSQL);
            var query = "SELECT * FROM Consulta WHERE idConsulta=@idConsulta";

            return await con.QueryFirstOrDefaultAsync<Consulta>(query, new { idConsulta = id });
            //throw new NotImplementedException();
        }

        public async Task Update(Consulta consulta)
        {
            using var con = new SqlConnection(cadenaSQL);

            var query = @"UPDATE Consulta
                          SET idConsulta = @idConsulta,
                              idCita = @idCita,
                              fechaConsulta = @fechaConsulta,
                              motivo = @motivo,
                              diagnostico = @diagnostico,
                              tratamiento = @tratamiento,
                              totalConsulta = @totalConsulta
                          WHERE idConsulta=@idConsulta";

            await con.ExecuteAsync(query, consulta);
            //throw new NotImplementedException();
        }

        public async Task Create(Consulta consulta)
        {
            using var con = new SqlConnection(cadenaSQL);

            var query = @"INSERT INTO Consulta
                    (idConsulta, idCita, fechaConsulta, motivo, diagnostico, tratamiento, totalConsulta)
                    VALUES
                    (@idConsulta, @idCita, @fechaConsulta, @motivo, @diagnostico, @tratamiento, @totalConsulta)";

            await con.ExecuteAsync(query, consulta);
        }

        public async Task Delete(int id)
        {
            using var con = new SqlConnection(cadenaSQL);

            var query = "DELETE FROM Consulta WHERE idConsulta=@idConsulta";

            await con.ExecuteAsync(query, new { idConsulta = id });
            //throw new NotImplementedException();
        }
    }
}
