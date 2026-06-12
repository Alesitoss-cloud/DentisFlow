using DentisFlow.Models;
using DentisFlow.Service;
using Microsoft.AspNetCore.Mvc;

namespace DentisFlow.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class MedicamentoController : ControllerBase
    {
        private readonly IMedicamentoService _medicamentoService;

        public MedicamentoController(IMedicamentoService medicamentoService)
        {
            _medicamentoService = medicamentoService;
        }

        [HttpGet]
        public async Task<IActionResult> Get()
        {
            var medicamentos = await _medicamentoService.GetAll();
            return Ok(medicamentos);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> Get(int id)
        {
            var medicamento = await _medicamentoService.GetById(id);
            if (medicamento == null) return NotFound();
            return Ok(medicamento);
        }

        [HttpPost]
        public async Task<IActionResult> Post([FromBody] Medicamento medicamento)
        {
            await _medicamentoService.Create(medicamento);
            return Ok();
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Put(int id, [FromBody] Medicamento medicamento)
        {
            medicamento.idMedicamentos = id;
            await _medicamentoService.Update(medicamento);
            return Ok();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            await _medicamentoService.Delete(id);
            return Ok();
        }
    }
}
