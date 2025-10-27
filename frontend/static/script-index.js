document.getElementById("btnLogin").addEventListener("click", async () => {
    // Tomamos los valores de los inputs
    const identifier = document.getElementById("username").value; // Email del usuario
    const password = document.getElementById("password").value;
    const mensaje = document.getElementById("mensaje");

    // Validación básica
    if(!identifier || !password){
        mensaje.textContent = "Debes poner email y contraseña";
        return;
    }

    try {
        // Enviamos POST al endpoint de login de Strapi
        const response = await fetch("http://localhost:1337/api/auth/local", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                identifier, // Email
                password
            })
        });

        const data = await response.json();

        if (response.ok) {
            // Login exitoso → guardamos token y redirigimos
            console.log("Login exitoso:", data);
            localStorage.setItem("jwt", data.jwt);
            window.location.href = "cards.html"; // Página siguiente
        } else {
            // Login fallido → mostramos mensaje
            console.log(data); // Para debug
            mensaje.textContent = data.error?.message || "Credenciales incorrectas";
        }

    } catch (error) {
        console.error("Error al conectar con el servidor", error);
        mensaje.textContent = "No se pudo conectar con el servidor";
    }
});
