namespace DentisFlow.Models
{
    public class RecetaMedicamento
    {
        public int idRecetaMedicamento { get; set; }
        public int idReceta { get; set; }
        public int idMedicamento { get; set; }
        public string? dosis { get; set; }
        public string? frecuencia { get; set; }
        public string? duracion { get; set; }
        public string? indicaciones { get; set; }
    }
}
