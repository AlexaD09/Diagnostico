// Verifica que el usuario esté logueado
const token = localStorage.getItem("jwt");
if (!token) window.location.href = "index.html";

const contenedor = document.getElementById("contenedorTarjetas");
const btnBuscar = document.getElementById("btnBuscar");
const inputBusqueda = document.getElementById("inputBusqueda");
const mensajeBusqueda = document.getElementById("mensajeBusqueda");

// Cargar Pokémon desde PokéAPI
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

// Mostrar tarjetas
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
                    Habilidades: ${habilidades}
                </div>
            </div>
        `;
    });
}

// Buscador que guarda la búsqueda en Strapi
btnBuscar.addEventListener("click", async () => {
    const query = inputBusqueda.value.trim();
    if (!query) return;

    // Guardar búsqueda en Strapi
    try {
        const res = await fetch("http://localhost:1337/api/busquedas", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}` // token de Strapi
            },
            body: JSON.stringify({ termino: query })
        });

        if (res.ok) {
            mensajeBusqueda.textContent = `Búsqueda "${query}" guardada correctamente`;
            inputBusqueda.value = "";
        } else {
            mensajeBusqueda.textContent = "Error al guardar búsqueda";
        }
    } catch (error) {
        console.error(error);
        mensajeBusqueda.textContent = "No se pudo conectar con el servidor";
    }
});

// Ejecutar al cargar
cargarPokemons();
