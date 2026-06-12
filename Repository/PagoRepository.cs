using Dapper;
using DentisFlow.Models;
using System.Data.SqlClient;

namespace DentisFlow.Repository
{
    public class PagoRepository : IPagoRepository
    {
        private readonly string cadenaSQL;

        public PagoRepository(IConfiguration config)
        {
            cadenaSQL = config.GetConnectionString("CadenaSQL");
        }

        public async Task<IEnumerable<Pago>> GetAll()
        {
            using var con = new SqlConnection(cadenaSQL);
            var query = "SELECT * FROM Pago";
            return await con.QueryAsync<Pago>(query);
        }

        public async Task<Pago> GetById(int id)
        {
            using var con = new SqlConnection(cadenaSQL);
            var query = "SELECT * FROM Pago WHERE idPago=@idPago";
            return await con.QueryFirstOrDefaultAsync<Pago>(query, new { idPago = id });
        }

        public async Task Update(Pago pago)
        {
            using var con = new SqlConnection(cadenaSQL);
            var query = @"UPDATE Pago
                          SET idConsulta = @idConsulta,
                              idTipoPago = @idTipoPago,
                              monto = @monto,
                              fechaPago = @fechaPago,
                              estadoPago = @estadoPago,
                              referencia = @referencia
                          WHERE idPago=@idPago";
            await con.ExecuteAsync(query, pago);
        }

        public async Task Create(Pago pago)
        {
            using var con = new SqlConnection(cadenaSQL);
            var query = @"INSERT INTO Pago
                          (idConsulta, idTipoPago, monto, fechaPago, estadoPago, referencia)
                          VALUES
                          (@idConsulta, @idTipoPago, @monto, @fechaPago, @estadoPago, @referencia)";
            await con.ExecuteAsync(query, pago);
        }

        public async Task Delete(int id)
        {
            using var con = new SqlConnection(cadenaSQL);
            var query = "DELETE FROM Pago WHERE idPago=@idPago";
            await con.ExecuteAsync(query, new { idPago = id });
        }
    }
}
