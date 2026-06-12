namespace DentisFlow.Models
{
    public class Pago
    {
        public int idPago { get; set; }
        public int idConsulta { get; set; }
        public int idTipoPago { get; set; }
        public decimal monto { get; set; }
        public DateTime fechaPago { get; set; }
        public string estadoPago { get; set; }
        public string? referencia { get; set; }
    }
}
