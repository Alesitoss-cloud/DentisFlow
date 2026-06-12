using DentisFlow.Models;
using DentisFlow.Repository;

namespace DentisFlow.Service
{
    public class PagoService : IPagoService
    {
        private readonly IPagoRepository _repository;

        public PagoService(IPagoRepository repository)
        {
            _repository = repository;
        }

        public async Task Create(Pago pago)
        {
            await _repository.Create(pago);
        }

        public async Task Delete(int id)
        {
            await _repository.Delete(id);
        }

        public async Task<IEnumerable<Pago>> GetAll()
        {
            return await _repository.GetAll();
        }

        public async Task<Pago?> GetById(int id)
        {
            return await _repository.GetById(id);
        }

        public async Task Update(Pago pago)
        {
            await _repository.Update(pago);
        }
    }
}
