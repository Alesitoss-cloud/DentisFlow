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
                         SET  idDoctor = @idDoctor,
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
        // Modificacion en delete a cita, porque para eliminar cita, si hay un pago asociado no se podria eliminar
        public async Task Delete(int id)
        {
            using var con = new SqlConnection(cadenaSQL);

            var query = @"
                -- Primero eliminar pagos asociados a las consultas de esta cita
                DELETE FROM Pago WHERE idConsulta IN (SELECT idConsulta FROM Consulta WHERE idCita = @idCita);
                
                -- Luego eliminar las consultas de esta cita
                DELETE FROM Consulta WHERE idCita = @idCita;
                
                -- Finalmente eliminar la cita
                DELETE FROM Cita WHERE idCita=@idCita;
            ";

            await con.ExecuteAsync(query, new { idCita = id });
        }
    }
}
