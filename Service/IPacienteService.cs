using DentisFlow.Models;

namespace DentisFlow.Service
{
    public interface IPacienteService
    {
        Task<IEnumerable<Paciente>> GetAll();

        Task<Paciente?> GetById(int id);

        Task Create(Paciente paciente);

        Task Update(Paciente paciente);

        Task Delete(int id);
    }
}
