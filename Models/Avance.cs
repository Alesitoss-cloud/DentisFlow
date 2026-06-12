using System;

namespace DentisFlow.Models
{
    public class Avance
    {
        public int idAvance { get; set; }
        public int idPaciente { get; set; }
        public DateTime fecha { get; set; }
        public string descripcion { get; set; }
        public string foto { get; set; } // Base64 string for the image
    }
}
