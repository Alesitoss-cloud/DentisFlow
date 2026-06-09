
using DentisFlow.Repository;
using DentisFlow.Models;

namespace DentisFlow.Service
{
    public class CitaService : ICitaService
    {
        private readonly ICitaRepository _repository;

        public CitaService(ICitaRepository repository)
        {
            _repository = repository;
        }

        public async Task Create(Cita cita)
        {
            await _repository.Create(cita);
        }

        public async Task Delete(int id)
        {
            await _repository.Delete(id);
        }

        public async Task<IEnumerable<Cita>> GetAll()
        {
            return await _repository.GetAll();
        }

        public async Task<Cita?> GetById(int id)
        {
            return await _repository.GetById(id);
        }

        public async Task Update(Cita cita)
        {
            await _repository.Update(cita);
        }


    }
}

