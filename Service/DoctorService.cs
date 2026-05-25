
using DentisFlow.Repository;
using DentisFlow.Models;

namespace DentisFlow.Service
{
    public class MaestroService : IDoctorService
    {
        private readonly IDoctorRepository _repository;

        public MaestroService(IDoctorRepository repository)
        {
            _repository = repository;
        }

        public async Task Create(Doctor doctor)
        {
            await _repository.Create(doctor);
        }

        public async Task Delete(int id)
        {
            await _repository.Delete(id);
        }

        public async Task<IEnumerable<Doctor>> GetAll()
        {
            return await _repository.GetAll();
        }

        public async Task<Doctor?> GetById(int id)
        {
            return await _repository.GetById(id);
        }

        public async Task Update(Doctor doctor)
        {
            await _repository.Update(doctor);
        }


    }
}
