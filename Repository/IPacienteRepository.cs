using DentisFlow.Models;
namespace DentisFlow.Repository
{
    public interface IPacienteRepository
    {
        Task<IEnumerable<Paciente>> GetAll();

        Task<Paciente?> GetById(int id);

        Task Create(Paciente paciente);

        Task Update(Paciente paciente);

        Task Delete(int id);
    }
}

