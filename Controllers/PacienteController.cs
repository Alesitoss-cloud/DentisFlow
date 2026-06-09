using DentisFlow.Models;
using DentisFlow.Service;
using Microsoft.AspNetCore.Mvc;


namespace DentisFlow.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class PacienteController : ControllerBase
    {
        private readonly IPacienteService _service;

        //Constructor de la clase
        public PacienteController(IPacienteService service)
        {
            _service = service;
        }



        [HttpGet]
        public async Task<IEnumerable<Paciente>> GetAll()
        {
            return await _service.GetAll();
        }
        [HttpGet("{id}")]
        public async Task<Paciente?> GetById(int id)
        {
            return await _service.GetById(id);
        }

        [HttpPut("{id}")]
        public async Task Update(int id, [FromBody] Paciente paciente)
        {
            paciente.idPaciente = id;
            await _service.Update(paciente);
        }

        [HttpPost]
        public async Task Create([FromBody] Paciente paciente)
        {
            await _service.Create(paciente);
        }

        [HttpDelete("{id}")]
        public async Task Delete(int id)
        {
            await _service.Delete(id);
        }

    }
}

