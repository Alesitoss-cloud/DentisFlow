using DentisFlow.Models;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace DentisFlow.Service
{
    public interface IRecetaMedicamentoService
    {
        Task<IEnumerable<RecetaMedicamento>> GetAll();
        Task<IEnumerable<RecetaMedicamento>> GetByRecetaId(int idReceta);
        Task Create(RecetaMedicamento recetaMedicamento);
        Task Update(RecetaMedicamento recetaMedicamento);
        Task Delete(int id);
    }
}
