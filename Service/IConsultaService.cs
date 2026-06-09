using DentisFlow.Models;

namespace DentisFlow.Service
{
    public interface IConsultaService
    {
        Task<IEnumerable<Consulta>> GetAll();

        Task<Consulta?> GetById(int id);

        Task Create(Consulta consulta);

        Task Update(Consulta consulta);

        Task Delete(int id);
    }
}
