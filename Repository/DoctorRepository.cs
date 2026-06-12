using Dapper;
using DentisFlow.Models;
using System.Data.SqlClient;

namespace DentisFlow.Repository
{
    public class DoctorRepository : IDoctorRepository
    {
        //Crear nuestro connection sql
        private readonly string cadenaSQL;

        //crear constructor
        public DoctorRepository(IConfiguration config)
        {
            cadenaSQL = config.GetConnectionString("CadenaSQL");
        }




        // Get 
        public async Task<IEnumerable<Doctor>> GetAll()
        {
            using var con = new SqlConnection(cadenaSQL);

            var query = "SELECT * FROM Doctor";

            return await con.QueryAsync<Doctor>(query);
        }

        public async Task<Doctor> GetById(int id)
        {
            using var con = new SqlConnection(cadenaSQL);
            var query = "SELECT * FROM Doctor WHERE idDoctor=@idDoctor";

            return await con.QueryFirstOrDefaultAsync<Doctor>(query, new { idDoctor = id });
            //throw new NotImplementedException();
        }

        public async Task Update(Doctor doctor)
        {
            using var con = new SqlConnection(cadenaSQL);

            var query = @"UPDATE Doctor
                          SET idEspecialidad = @idEspecialidad,
                              nombre = @nombre,
                              apellidoP = @apellidoP,
                              apellidoM = @apellidoM,
                              telefono = @telefono,
                              direccion = @direccion,
                              correo = @correo,
                              fechaNacimiento = @fechaNacimiento,
                              licencia = @licencia
                          WHERE idDoctor=@idDoctor";

            await con.ExecuteAsync(query, doctor);
        }

        public async Task Create(Doctor doctor)
        {
            using var con = new SqlConnection(cadenaSQL);

            var query = @"INSERT INTO Doctor
                    (idEspecialidad, nombre, apellidoP, apellidoM, telefono, direccion, correo, fechaNacimiento, licencia)
                    VALUES
                    (@idEspecialidad, @nombre, @apellidoP, @apellidoM, @telefono, @direccion, @correo, @fechaNacimiento, @licencia)";

            await con.ExecuteAsync(query, doctor);
        }

        public async Task Delete(int id)
        {
            using var con = new SqlConnection(cadenaSQL);

            var query = "DELETE FROM Doctor WHERE idDoctor=@idDoctor";

            await con.ExecuteAsync(query, new { idDoctor = id });
            //throw new NotImplementedException();
        }
    }
}
