using DentisFlow.Models;

namespace DentisFlow.Service
{
    public interface IPagoService
    {
        Task<IEnumerable<Pago>> GetAll();
        Task<Pago> GetById(int id);
        Task Create(Pago pago);
        Task Update(Pago pago);
        Task Delete(int id);
    }
}
