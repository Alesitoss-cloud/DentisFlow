using System;

namespace DentisFlow.Models
{
    public class Receta
    {
        public int idReceta { get; set; }
        public int idConsulta { get; set; }
        public DateTime fechaReceta { get; set; }
        public string? observaciones { get; set; }
    }
}
