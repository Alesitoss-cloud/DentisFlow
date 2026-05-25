using DentisFlow.Models;

namespace DentisFlow.Service
{
    public interface IDoctorService
    {
        Task<IEnumerable<Doctor>> GetAll();

        Task<Doctor?> GetById(int id);

        Task Create(Doctor doctor);

        Task Update(Doctor doctor);

        Task Delete(int id);
    }
}
