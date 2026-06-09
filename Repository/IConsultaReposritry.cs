using DentisFlow.Models;
namespace DentisFlow.Repository
{
    public interface IConsultaRepository
    {
        Task<IEnumerable<Consulta>> GetAll();

        Task<Consulta?> GetById(int id);

        Task Create(Consulta consulta);

        Task Update(Consulta consulta);

        Task Delete(int id);
    }
}
