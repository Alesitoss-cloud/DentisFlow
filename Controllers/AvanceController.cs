using DentisFlow.Models;
using DentisFlow.Service;
using Microsoft.AspNetCore.Mvc;

namespace DentisFlow.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AvanceController : ControllerBase
    {
        private readonly IAvanceService _avanceService;

        public AvanceController(IAvanceService avanceService)
        {
            _avanceService = avanceService;
        }

        [HttpGet("Paciente/{idPaciente}")]
        public async Task<IActionResult> GetByPaciente(int idPaciente)
        {
            var avances = await _avanceService.GetAvancesByPacienteAsync(idPaciente);
            return Ok(avances);
        }

        [HttpPost]
        public async Task<IActionResult> Post([FromBody] Avance avance)
        {
            var id = await _avanceService.CreateAvanceAsync(avance);
            return Ok(new { idAvance = id });
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            await _avanceService.DeleteAvanceAsync(id);
            return Ok();
        }
    }
}
