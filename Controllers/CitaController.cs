using DentisFlow.Models;
using DentisFlow.Service;
using Microsoft.AspNetCore.Mvc;


namespace DentisFlow.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class CitaController : ControllerBase
    {
        private readonly ICitaService _service;

        //Constructor de la clase
        public CitaController(ICitaService service)
        {
            _service = service;
        }



        [HttpGet]
        public async Task<IEnumerable<Cita>> GetAll()
        {
            return await _service.GetAll();
        }
        [HttpGet("{id}")]
        public async Task<Cita?> GetById(int id)
        {
            return await _service.GetById(id);
        }

        [HttpPut("{id}")]
        public async Task Update(int id, [FromBody] Cita cita)
        {
            cita.idCita = id;
            await _service.Update(cita);
        }

        [HttpPost]
        public async Task Create([FromBody] Cita cita)
        {
            await _service.Create(cita);
        }

        [HttpDelete("{id}")]
        public async Task Delete(int id)
        {
            await _service.Delete(id);
        }

    }
}
