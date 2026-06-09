using Dapper;
using DentisFlow.Models;
using System.Data.SqlClient;

namespace DentisFlow.Repository
{
    public class PacienteRepository : IPacienteRepository
    {
        //Crear nuestro connection sql
        private readonly string cadenaSQL;

        //crear constructor
        public PacienteRepository(IConfiguration config)
        {
            cadenaSQL = config.GetConnectionString("CadenaSQL");
        }




        // Get 
        public async Task<IEnumerable<Paciente>> GetAll()
        {
            using var con = new SqlConnection(cadenaSQL);

            var query = "SELECT * FROM Paciente";

            return await con.QueryAsync<Paciente>(query);
        }

        public async Task<Paciente> GetById(int id)
        {
            using var con = new SqlConnection(cadenaSQL);
            var query = "SELECT * FROM Paciente WHERE idPaciente=@idPaciente";

            return await con.QueryFirstOrDefaultAsync<Paciente>(query, new { idPaciente = id });
            //throw new NotImplementedException();
        }

        public async Task Update(Paciente paciente)
        {
            using var con = new SqlConnection(cadenaSQL);

            var query = @"UPDATE Paciente
                          SET nombre = @nombre,
                              apellidoP = @apellidoP,
                              apellidoM = @apellidoM,
                              telefono = @telefono,
                              direccion = @direccion,
                              correo = @correo,
                              fechaNacimiento = @fechaNacimiento
                          WHERE idPaciente=@idPaciente";

            await con.ExecuteAsync(query, paciente);
            //throw new NotImplementedException();
        }

        public async Task Create(Paciente paciente)
        {
            using var con = new SqlConnection(cadenaSQL);

            var query = @"INSERT INTO Paciente
                    (nombre, apellidoP, apellidoM, telefono, direccion, correo, fechaNacimiento)
                    VALUES
                    (@nombre, @apellidoP, @apellidoM, @telefono, @direccion, @correo, @fechaNacimiento)";

            await con.ExecuteAsync(query, paciente);
        }

        public async Task Delete(int id)
        {
            using var con = new SqlConnection(cadenaSQL);

            var query = "DELETE FROM Paciente WHERE idPaciente=@idPaciente";

            await con.ExecuteAsync(query, new { idPaciente = id });
            //throw new NotImplementedException();
        }
    }
}
