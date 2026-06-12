using DentisFlow.Models;
using DentisFlow.Repository;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace DentisFlow.Service
{
    public class RecetaService : IRecetaService
    {
        private readonly IRecetaRepository _recetaRepository;

        public RecetaService(IRecetaRepository recetaRepository)
        {
            _recetaRepository = recetaRepository;
        }

        public async Task<IEnumerable<Receta>> GetAll()
        {
            return await _recetaRepository.GetAll();
        }

        public async Task<Receta> GetById(int id)
        {
            return await _recetaRepository.GetById(id);
        }

        public async Task<IEnumerable<Receta>> GetByConsultaId(int idConsulta)
        {
            return await _recetaRepository.GetByConsultaId(idConsulta);
        }

        public async Task<int> Create(Receta receta)
        {
            return await _recetaRepository.Create(receta);
        }

        public async Task Update(Receta receta)
        {
            await _recetaRepository.Update(receta);
        }

        public async Task Delete(int id)
        {
            await _recetaRepository.Delete(id);
        }
    }
}
