using DentisFlow.Models;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace DentisFlow.Repository
{
    public interface IRecetaRepository
    {
        Task<IEnumerable<Receta>> GetAll();
        Task<Receta> GetById(int id);
        Task<IEnumerable<Receta>> GetByConsultaId(int idConsulta);
        Task<int> Create(Receta receta);
        Task Update(Receta receta);
        Task Delete(int id);
    }
}
