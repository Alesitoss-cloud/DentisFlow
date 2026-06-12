using DentisFlow.Models;
using DentisFlow.Service;
using Microsoft.AspNetCore.Mvc;

namespace DentisFlow.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class RecetaMedicamentoController : ControllerBase
    {
        private readonly IRecetaMedicamentoService _recetaMedicamentoService;

        public RecetaMedicamentoController(IRecetaMedicamentoService recetaMedicamentoService)
        {
            _recetaMedicamentoService = recetaMedicamentoService;
        }

        [HttpGet]
        public async Task<IActionResult> Get()
        {
            var rMeds = await _recetaMedicamentoService.GetAll();
            return Ok(rMeds);
        }

        [HttpGet("Receta/{idReceta}")]
        public async Task<IActionResult> GetByReceta(int idReceta)
        {
            var rMeds = await _recetaMedicamentoService.GetByRecetaId(idReceta);
            return Ok(rMeds);
        }

        [HttpPost]
        public async Task<IActionResult> Post([FromBody] RecetaMedicamento rMed)
        {
            await _recetaMedicamentoService.Create(rMed);
            return Ok();
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Put(int id, [FromBody] RecetaMedicamento rMed)
        {
            rMed.idRecetaMedicamento = id;
            await _recetaMedicamentoService.Update(rMed);
            return Ok();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            await _recetaMedicamentoService.Delete(id);
            return Ok();
        }
    }
}
