using DentisFlow.Models;
namespace DentisFlow.Repository
{
    public interface IDoctorRepository
    {
        Task<IEnumerable<Doctor>> GetAll();

        Task<Doctor?> GetById(int id);

        Task Create(Doctor doctor);

        Task Update(Doctor doctor);

        Task Delete(int id);
    }
}
