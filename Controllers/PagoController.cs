using DentisFlow.Models;
using DentisFlow.Service;
using Microsoft.AspNetCore.Mvc;

namespace DentisFlow.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class PagoController : ControllerBase
    {
        private readonly IPagoService _service;

        public PagoController(IPagoService service)
        {
            _service = service;
        }

        [HttpGet]
        public async Task<IEnumerable<Pago>> GetAll()
        {
            return await _service.GetAll();
        }

        [HttpGet("{id}")]
        public async Task<Pago?> GetById(int id)
        {
            return await _service.GetById(id);
        }

        [HttpPost]
        public async Task Create([FromBody] Pago pago)
        {
            await _service.Create(pago);
        }

        [HttpPut("{id}")]
        public async Task Update(int id, [FromBody] Pago pago)
        {
            pago.idPago = id;
            await _service.Update(pago);
        }

        [HttpDelete("{id}")]
        public async Task Delete(int id)
        {
            await _service.Delete(id);
        }
    }
}
