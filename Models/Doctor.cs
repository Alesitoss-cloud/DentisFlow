namespace DentisFlow.Models
{
    public class Doctor
    {
        public int idDoctor { get; set; }
        public int idEspecialidad { get; set; }
        public string nombre { get; set; }
        public string apellidoP { get; set; }
        public string apellidoM { get; set; }
        public string telefono { get; set; }
        public string direccion { get; set; }
        public string correo { get; set; }
        public DateTime? fechaNacimiento { get; set; }
        public string? licencia { get; set; }

    }
}
