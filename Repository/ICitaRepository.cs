using DentisFlow.Models;
namespace DentisFlow.Repository
{
    public interface ICitaRepository
    {
        Task<IEnumerable<Cita>> GetAll();

        Task<Cita?> GetById(int id);

        Task Create(Cita cita);

        Task Update(Cita cita);

        Task Delete(int id);
    }
}