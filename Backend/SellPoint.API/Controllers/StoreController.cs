using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SellPoint.API.Services;

namespace SellPoint.API.Controllers
{
    [Route("api/stores")]
    [ApiController]
    public class StoreController : ControllerBase
    {
        private readonly CustomerMarketplaceService _service;

        public StoreController(CustomerMarketplaceService service) => _service = service;

        [HttpGet]
        [AllowAnonymous]
        public async Task<IActionResult> GetStores()
        {
            try { return Ok(await _service.GetPublicStoresAsync()); }
            catch (Exception) { return StatusCode(500, new { message = "Unable to load stores." }); }
        }

        [HttpGet("{id:int}")]
        [AllowAnonymous]
        public async Task<IActionResult> GetStore(int id)
        {
            try
            {
                var store = await _service.GetPublicStoreAsync(id);
                return store == null ? NotFound() : Ok(store);
            }
            catch (Exception) { return StatusCode(500, new { message = "Unable to load this store." }); }
        }
    }
}