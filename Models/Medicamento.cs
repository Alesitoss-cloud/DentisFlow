namespace DentisFlow.Models
{
    public class Medicamento
    {
        public int idMedicamentos { get; set; }
        public string? nombre { get; set; }
        public string? descripcion { get; set; }
        public string? estado { get; set; }
        public string? unidad { get; set; }
        public decimal costo { get; set; }
    }
}
