namespace DentisFlow.Models
{
    public class Paciente
    {
        public int idPaciente { get; set; }
        public string nombre { get; set; }
        public string apellidoP { get; set; }
        public string apellidoM { get; set; }
        public string telefono { get; set; }
        public string direccion { get; set; }
        public string correo { get; set; }
        public DateTime fechaNacimiento { get; set; }

    }
}