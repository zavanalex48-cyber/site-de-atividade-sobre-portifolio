
const formulario = document.getElementById("form-login");

const senha = document.getElementById("senha");

const mostrarSenha = document.getElementById("mostrar-senha");

const mensagemErro = document.getElementById("mensagem-erro");


// MOSTRAR E OCULTAR SENHA

mostrarSenha.addEventListener("click", function() {

    if (senha.type === "password") {

        senha.type = "text";

        mostrarSenha.classList.remove("bi-eye");
        mostrarSenha.classList.add("bi-eye-slash");

    } else {

        senha.type = "password";

        mostrarSenha.classList.remove("bi-eye-slash");
        mostrarSenha.classList.add("bi-eye");

    }

});


// LOGIN ADMINISTRATIVO

formulario.addEventListener("submit", async function(event) {

    event.preventDefault();

    const usuario = document.getElementById("usuario").value.trim();

    const senhaDigitada = senha.value;

    mensagemErro.classList.remove("mostrar");

    try {

        const resposta = await fetch(
            "http://127.0.0.1:5000/login-admin",
            {
                method: "POST",

                credentials: "include",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    usuario: usuario,
                    senha: senhaDigitada
                })
            }
        );

        const dados = await resposta.json();

        if (resposta.ok) {

            window.location.href = "painel administrador.html";

        } else {

            mensagemErro.textContent =
                dados.erro || "Usuário ou senha incorretos.";

            mensagemErro.classList.add("mostrar");

        }

    } catch (erro) {

        console.error("Erro ao realizar login:", erro);

        mensagemErro.innerHTML =
            '<i class="bi bi-exclamation-circle"></i> Não foi possível conectar ao servidor.';

        mensagemErro.classList.add("mostrar");

    }

});
