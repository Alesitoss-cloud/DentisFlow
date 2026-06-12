using DentisFlow.Models;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace DentisFlow.Repository
{
    public interface IRecetaMedicamentoRepository
    {
        Task<IEnumerable<RecetaMedicamento>> GetAll();
        Task<IEnumerable<RecetaMedicamento>> GetByRecetaId(int idReceta);
        Task Create(RecetaMedicamento recetaMedicamento);
        Task Update(RecetaMedicamento recetaMedicamento);
        Task Delete(int id);
    }
}
