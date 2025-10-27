// Validación de login: si no hay token, regresa al login
const token = localStorage.getItem("jwt");
if (!token) window.location.href = "index.html";

const contenedor = document.getElementById("contenedorTarjetas");
const btnBuscar = document.getElementById("btnBuscar");
const inputBusqueda = document.getElementById("inputBusqueda");
const mensajeBusqueda = document.getElementById("mensajeBusqueda");

// Cargar Pokémon desde PokéAPI (primeras 20)
async function cargarPokemons() {
    try {
        const res = await fetch("https://pokeapi.co/api/v2/pokemon?limit=20");
        const data = await res.json();

        const listaDetalles = await Promise.all(
            data.results.map(async (pokemon) => {
                const resDetalle = await fetch(pokemon.url);
                return await resDetalle.json();
            })
        );

        mostrar(listaDetalles);
    } catch (error) {
        console.error("Error al cargar Pokémon:", error);
        contenedor.innerHTML = "<p>Error al cargar Pokémon</p>";
    }
}

// Mostrar tarjetas con estilo: imagen + texto corto a la derecha + texto largo abajo
function mostrar(lista) {
    contenedor.innerHTML = ""; // Limpiar tarjetas previas
    lista.forEach(p => {
        const tipos = p.types.map(t => t.type.name).join(", ");
        const habilidades = p.abilities.map(a => a.ability.name).join(", ");

        contenedor.innerHTML += `
            <div class="card">
                <div class="card-header">
                    <img src="${p.sprites.front_default}" alt="${p.name}">
                    <div class="info-corto">
                        <strong>${p.name}</strong>
                        <span>${tipos}</span>
                    </div>
                </div>
                <div class="card-body">
                    Habilidades: ${habilidades} | Altura: ${p.height} | Peso: ${p.weight}
                </div>
            </div>
        `;
    });
}

// Buscar Pokémon y guardar búsqueda en Strapi
btnBuscar.addEventListener("click", async () => {
    const query = inputBusqueda.value.trim().toLowerCase();
    if (!query) return;

    // Guardar búsqueda en Strapi
    try {
        await fetch("http://localhost:1337/api/busquedas", {
    method: "POST",
    headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
    },
    body: JSON.stringify({
        data: { termino: query } // ✅ cuerpo correcto según Strapi
    })
});

        mensajeBusqueda.textContent = `Búsqueda "${query}" guardada correctamente`;
    } catch (error) {
        console.error(error);
        mensajeBusqueda.textContent = "No se pudo guardar la búsqueda";
    }

    // Mostrar Pokémon buscado desde PokéAPI
    try {
        const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${query}`);
        if (!res.ok) {
            contenedor.innerHTML = "<p>No se encontró ese Pokémon</p>";
            return;
        }
        const p = await res.json();
        contenedor.innerHTML = ""; // limpiar antes de mostrar el buscado
        mostrar([p]);
    } catch (error) {
        console.error(error);
        contenedor.innerHTML = "<p>Error al buscar Pokémon</p>";
    }
});

cargarPokemons();


