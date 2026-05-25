using DentisFlow.Models;
using DentisFlow.Service;
using Microsoft.AspNetCore.Mvc;


namespace DentisFlow.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class DoctorController : ControllerBase
    {
        private readonly IDoctorService _service;

        //Constructor de la clase
        public DoctorController(IDoctorService service)
        {
            _service = service;
        }



        [HttpGet]
        public async Task<IEnumerable<Doctor>> GetAll()
        {
            return await _service.GetAll();
        }
        [HttpGet("{id}")]
        public async Task<Doctor?> GetById(int id)
        {
            return await _service.GetById(id);
        }

        [HttpPut("{id}")]
        public async Task Update(int id, [FromBody] Doctor doctor)
        {
            doctor.idDoctor = id;
            await _service.Update(doctor);
        }

        [HttpPost]
        public async Task Create([FromBody] Doctor doctor)
        {
            await _service.Create(doctor);
        }

        [HttpDelete("{id}")]
        public async Task Delete(int id)
        {
            await _service.Delete(id);
        }

    }
}
