using Dapper;
using DentisFlow.Models;
using System.Data.SqlClient;

namespace DentisFlow.Repository
{
    public class CitaRepository : ICitaRepository
    {
        //Crear nuestro connection sql
        private readonly string cadenaSQL;

        //crear constructor
        public CitaRepository(IConfiguration config)
        {
            cadenaSQL = config.GetConnectionString("CadenaSQL");
        }




        // Get 
        public async Task<IEnumerable<Cita>> GetAll()
        {
            using var con = new SqlConnection(cadenaSQL);

            var query = "SELECT * FROM Cita";

            return await con.QueryAsync<Cita>(query);
        }

        public async Task<Cita> GetById(int id)
        {
            using var con = new SqlConnection(cadenaSQL);
            var query = "SELECT * FROM Cita WHERE idCita=@idCita";

            return await con.QueryFirstOrDefaultAsync<Cita>(query, new { idCita = id });
            //throw new NotImplementedException();
        }

        public async Task Update(Cita cita)
        {
            using var con = new SqlConnection(cadenaSQL);

            var query = @"UPDATE Cita
                          SET idCita = @idCita,
                              idDoctor = @idDoctor,
                              idPaciente = @idPaciente,
                              fecha = @fecha,
                              hora = @hora,
                              estado = @estado
                          WHERE idCita=@idCita";

            await con.ExecuteAsync(query, cita);
            //throw new NotImplementedException();
        }

        public async Task Create(Cita cita)
        {
            using var con = new SqlConnection(cadenaSQL);

            var query = @"INSERT INTO Cita
                    (idDoctor, idPaciente, fecha, hora, estado)
                    VALUES
                    (@idDoctor, @idPaciente, @fecha, @hora, @estado)";

            await con.ExecuteAsync(query, cita);
        }

        public async Task Delete(int id)
        {
            using var con = new SqlConnection(cadenaSQL);

            var query = "DELETE FROM Cita WHERE idCita=@idCita";

            await con.ExecuteAsync(query, new { idCita = id });
            //throw new NotImplementedException();
        }
    }
}
