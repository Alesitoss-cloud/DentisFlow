using DentisFlow.Models;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace DentisFlow.Repository
{
    public interface IAvanceRepository
    {
        Task<IEnumerable<Avance>> GetAvancesByPacienteAsync(int idPaciente);
        Task<int> CreateAvanceAsync(Avance avance);
        Task DeleteAvanceAsync(int idAvance);
    }
}
