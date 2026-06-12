namespace DentisFlow.Models
{
    public class Usuario
    {
        public int idUsuario { get; set; }
        public string nombre { get; set; }
        public string correo { get; set; }
        public string passwordHash { get; set; }
        public string rol { get; set; }
    }

    public class LoginRequest
    {
        public string correo { get; set; }
        public string password { get; set; }
    }

    public class LoginResponse
    {
        public string token { get; set; }
        public string nombre { get; set; }
        public string rol { get; set; }
    }

    public class RegisterDoctorRequest
    {
        public string nombre { get; set; }
        public string apellido { get; set; }
        public int especialidad { get; set; }
        public string licencia { get; set; }
        public string password { get; set; }
        public string telefono { get; set; }
        public string correo { get; set; }
    }
}
