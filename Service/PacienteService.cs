
using DentisFlow.Repository;
using DentisFlow.Models;

namespace DentisFlow.Service
{
    public class PacienteService : IPacienteService
    {
        private readonly IPacienteRepository _repository;

        public PacienteService(IPacienteRepository repository)
        {
            _repository = repository;
        }

        public async Task Create(Paciente paciente)
        {
            await _repository.Create(paciente);
        }

        public async Task Delete(int id)
        {
            await _repository.Delete(id);
        }

        public async Task<IEnumerable<Paciente>> GetAll()
        {
            return await _repository.GetAll();
        }

        public async Task<Paciente?> GetById(int id)
        {
            return await _repository.GetById(id);
        }

        public async Task Update(Paciente paciente)
        {
            await _repository.Update(paciente);
        }


    }
}
