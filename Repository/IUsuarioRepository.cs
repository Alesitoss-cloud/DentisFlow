using DentisFlow.Models;
using System.Threading.Tasks;

namespace DentisFlow.Repository
{
    public interface IUsuarioRepository
    {
        Task<Usuario> GetUsuarioByCorreoAsync(string correo);
        Task<int> CreateUsuarioAsync(Usuario usuario);
    }
}
