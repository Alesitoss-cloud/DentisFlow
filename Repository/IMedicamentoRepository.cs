using DentisFlow.Models;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace DentisFlow.Repository
{
    public interface IMedicamentoRepository
    {
        Task<IEnumerable<Medicamento>> GetAll();
        Task<Medicamento> GetById(int id);
        Task Create(Medicamento medicamento);
        Task Update(Medicamento medicamento);
        Task Delete(int id);
    }
}
