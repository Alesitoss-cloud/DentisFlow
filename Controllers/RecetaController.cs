using DentisFlow.Models;
using DentisFlow.Service;
using Microsoft.AspNetCore.Mvc;

namespace DentisFlow.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class RecetaController : ControllerBase
    {
        private readonly IRecetaService _recetaService;

        public RecetaController(IRecetaService recetaService)
        {
            _recetaService = recetaService;
        }

        [HttpGet]
        public async Task<IActionResult> Get()
        {
            var recetas = await _recetaService.GetAll();
            return Ok(recetas);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> Get(int id)
        {
            var receta = await _recetaService.GetById(id);
            if (receta == null) return NotFound();
            return Ok(receta);
        }

        [HttpGet("Consulta/{idConsulta}")]
        public async Task<IActionResult> GetByConsulta(int idConsulta)
        {
            var recetas = await _recetaService.GetByConsultaId(idConsulta);
            return Ok(recetas);
        }

        [HttpPost]
        public async Task<IActionResult> Post([FromBody] Receta receta)
        {
            var id = await _recetaService.Create(receta);
            return Ok(new { idReceta = id });
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Put(int id, [FromBody] Receta receta)
        {
            receta.idReceta = id;
            await _recetaService.Update(receta);
            return Ok();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            await _recetaService.Delete(id);
            return Ok();
        }
    }
}
