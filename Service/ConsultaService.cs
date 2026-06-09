
using DentisFlow.Repository;
using DentisFlow.Models;

namespace DentisFlow.Service
{
    public class ConsultaService : IConsultaService
    {
        private readonly IConsultaRepository _repository;

        public ConsultaService(IConsultaRepository repository)
        {
            _repository = repository;
        }

        public async Task Create(Consulta consulta)
        {
            await _repository.Create(consulta);
        }

        public async Task Delete(int id)
        {
            await _repository.Delete(id);
        }

        public async Task<IEnumerable<Consulta>> GetAll()
        {
            return await _repository.GetAll();
        }

        public async Task<Consulta?> GetById(int id)
        {
            return await _repository.GetById(id);
        }

        public async Task Update(Consulta consulta)
        {
            await _repository.Update(consulta);
        }


    }
}