
const formulario = document.getElementById("form-login");

formulario.addEventListener("submit", async function(event) {

    event.preventDefault();

    const nome = document.getElementById("nome").value.trim();
    const ra = document.getElementById("ra").value.trim();

    const botao = formulario.querySelector('button[type="submit"]');

    if (botao) {
        botao.disabled = true;
    }

    try {

        const resposta = await fetch("http://127.0.0.1:5000/login", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            credentials: "include",

            body: JSON.stringify({
                nome: nome,
                ra: ra
            })

        });

        const dados = await resposta.json();

        if (!resposta.ok) {
            mostrarAlerta(dados.erro || "Não foi possível realizar o login.", "erro");

            if (botao) botao.disabled = false;
            return;
        }

        localStorage.setItem("nomeAluno", dados.nome);
        localStorage.setItem("raAluno", dados.ra);

        mostrarAlerta(
            "Login realizado com sucesso! Seja bem-vindo, " + dados.nome + "!",
            "sucesso"
        );

        setTimeout(function() {

            // Caminho da página de atividade
            window.location.href = "atividade.html";

        }, 3000);

    } catch (erro) {

        console.error("Erro no login:", erro);

        mostrarAlerta("Não foi possível conectar ao servidor Python.", "erro");

        if (botao) botao.disabled = false;

    }

});


// ALERTA PERSONALIZADO

function mostrarAlerta(mensagem, tipo) {

    const antigo = document.getElementById("alerta-personalizado");

    if (antigo) {
        antigo.remove();
    }

    const alerta = document.createElement("div");

    alerta.id = "alerta-personalizado";
    alerta.className = "alerta-personalizado " + tipo;

    alerta.innerHTML = `
        <div class="alerta-icone">
            <i class="bi ${tipo === "sucesso" ? "bi-check-circle-fill" : "bi-exclamation-circle-fill"}"></i>
        </div>

        <div class="alerta-conteudo">
            <h3>${tipo === "sucesso" ? "Tudo certo!" : "Atenção!"}</h3>
            <p>${mensagem}</p>
        </div>
    `;

    document.body.appendChild(alerta);

    setTimeout(() => {
        alerta.classList.add("mostrar");
    }, 50);

}
