namespace DentisFlow.Models
{
    public class Consulta
    {
        public int idConsulta { get; set; }
        public int idCita { get; set; }
        public DateTime fechaConsulta { get; set; }
        public string motivo { get; set; }
        public string diagnostico { get; set; }
        public string tratamiento { get; set; }
        public float totalConsulta { get; set; }

    }
}

