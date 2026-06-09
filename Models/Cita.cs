namespace DentisFlow.Models
{
    public class Cita
    {
        public int idCita { get; set; }
        public int idDoctor { get; set; }
        public int idPaciente { get; set; }
        public DateTime fecha { get; set; }
        public TimeSpan hora { get; set; }
        public string estado { get; set; } = "Programada";


    }
}