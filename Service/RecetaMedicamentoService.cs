using DentisFlow.Models;
using DentisFlow.Repository;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace DentisFlow.Service
{
    public class RecetaMedicamentoService : IRecetaMedicamentoService
    {
        private readonly IRecetaMedicamentoRepository _recetaMedicamentoRepository;

        public RecetaMedicamentoService(IRecetaMedicamentoRepository recetaMedicamentoRepository)
        {
            _recetaMedicamentoRepository = recetaMedicamentoRepository;
        }

        public async Task<IEnumerable<RecetaMedicamento>> GetAll()
        {
            return await _recetaMedicamentoRepository.GetAll();
        }

        public async Task<IEnumerable<RecetaMedicamento>> GetByRecetaId(int idReceta)
        {
            return await _recetaMedicamentoRepository.GetByRecetaId(idReceta);
        }

        public async Task Create(RecetaMedicamento recetaMedicamento)
        {
            await _recetaMedicamentoRepository.Create(recetaMedicamento);
        }

        public async Task Update(RecetaMedicamento recetaMedicamento)
        {
            await _recetaMedicamentoRepository.Update(recetaMedicamento);
        }

        public async Task Delete(int id)
        {
            await _recetaMedicamentoRepository.Delete(id);
        }
    }
}
