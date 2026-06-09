using DentisFlow.Models;
using DentisFlow.Service;
using Microsoft.AspNetCore.Mvc;


namespace DentisFlow.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ConsultaController : ControllerBase
    {
        private readonly IConsultaService _service;

        //Constructor de la clase
        public ConsultaController(IConsultaService service)
        {
            _service = service;
        }



        [HttpGet]
        public async Task<IEnumerable<Consulta>> GetAll()
        {
            return await _service.GetAll();
        }
        [HttpGet("{id}")]
        public async Task<Consulta?> GetById(int id)
        {
            return await _service.GetById(id);
        }

        [HttpPut("{id}")]
        public async Task Update(int id, [FromBody] Consulta consulta)
        {
            consulta.idConsulta = id;
            await _service.Update(consulta);
        }

        [HttpPost]
        public async Task Create([FromBody] Consulta consulta)
        {
            await _service.Create(consulta);
        }

        [HttpDelete("{id}")]
        public async Task Delete(int id)
        {
            await _service.Delete(id);
        }

    }
}

