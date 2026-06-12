using DentisFlow.Models;
using DentisFlow.Repository;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace DentisFlow.Service
{
    public class MedicamentoService : IMedicamentoService
    {
        private readonly IMedicamentoRepository _medicamentoRepository;

        public MedicamentoService(IMedicamentoRepository medicamentoRepository)
        {
            _medicamentoRepository = medicamentoRepository;
        }

        public async Task<IEnumerable<Medicamento>> GetAll()
        {
            return await _medicamentoRepository.GetAll();
        }

        public async Task<Medicamento> GetById(int id)
        {
            return await _medicamentoRepository.GetById(id);
        }

        public async Task Create(Medicamento medicamento)
        {
            await _medicamentoRepository.Create(medicamento);
        }

        public async Task Update(Medicamento medicamento)
        {
            await _medicamentoRepository.Update(medicamento);
        }

        public async Task Delete(int id)
        {
            await _medicamentoRepository.Delete(id);
        }
    }
}
