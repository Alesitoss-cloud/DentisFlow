using DentisFlow.Models;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace DentisFlow.Service
{
    public interface IAvanceService
    {
        Task<IEnumerable<Avance>> GetAvancesByPacienteAsync(int idPaciente);
        Task<int> CreateAvanceAsync(Avance avance);
        Task DeleteAvanceAsync(int idAvance);
    }
}
