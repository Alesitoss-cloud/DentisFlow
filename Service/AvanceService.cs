using DentisFlow.Models;
using DentisFlow.Repository;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace DentisFlow.Service
{
    public class AvanceService : IAvanceService
    {
        private readonly IAvanceRepository _avanceRepository;

        public AvanceService(IAvanceRepository avanceRepository)
        {
            _avanceRepository = avanceRepository;
        }

        public async Task<IEnumerable<Avance>> GetAvancesByPacienteAsync(int idPaciente)
        {
            return await _avanceRepository.GetAvancesByPacienteAsync(idPaciente);
        }

        public async Task<int> CreateAvanceAsync(Avance avance)
        {
            return await _avanceRepository.CreateAvanceAsync(avance);
        }

        public async Task DeleteAvanceAsync(int idAvance)
        {
            await _avanceRepository.DeleteAvanceAsync(idAvance);
        }
    }
}
