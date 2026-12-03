
const corpoTabela = document.getElementById("corpo-tabela");

const totalAlunos = document.getElementById("total-alunos");

const totalAtividades = document.getElementById("total-atividades");

const mensagemStatus = document.getElementById("mensagem-status");

const botaoAtualizar = document.getElementById("atualizar");

const botaoSair = document.getElementById("sair");


// CARREGAR RELATÓRIOS

async function carregarRelatorios() {

    corpoTabela.innerHTML = `
        <tr>
            <td colspan="7">Carregando relatórios...</td>
        </tr>
    `;

    mensagemStatus.textContent = "";

    try {

        const resposta = await fetch(
            "http://127.0.0.1:5000/admin/relatorios",
            {
                method: "GET",
                credentials: "include"
            }
        );

        const dados = await resposta.json();

        // VERIFICAR LOGIN ADMINISTRATIVO

        if (resposta.status === 401) {

            window.location.href = "loginadmin.html";
            return;

        }

        if (!resposta.ok) {

            throw new Error(
                dados.erro || "Erro ao carregar relatórios."
            );

        }

        // ATUALIZAR TOTAIS

        totalAlunos.textContent = dados.total_alunos;

        totalAtividades.textContent = dados.total_atividades;

        // LIMPAR TABELA

        corpoTabela.innerHTML = "";

        // VERIFICAR SE EXISTEM RESPOSTAS

        if (!dados.registros || dados.registros.length === 0) {

            corpoTabela.innerHTML = `
                <tr>
                    <td colspan="7">
                        Nenhuma atividade foi enviada ainda.
                    </td>
                </tr>
            `;

            mensagemStatus.textContent =
                "Nenhum registro encontrado.";

            return;

        }

        // PREENCHER TABELA

        dados.registros.forEach(aluno => {

            const linha = document.createElement("tr");

            const valores = [
                aluno.nome,
                aluno.ra,
                aluno.questao1,
                aluno.questao2,
                aluno.questao3,
                aluno.questao4,
                aluno.questao5
            ];

            valores.forEach(valor => {

                const coluna = document.createElement("td");

                coluna.textContent = valor || "-";

                linha.appendChild(coluna);

            });

            corpoTabela.appendChild(linha);

        });

        mensagemStatus.textContent =
            "Relatórios carregados com sucesso!";

    } catch (erro) {

        console.error("Erro ao carregar relatórios:", erro);

        corpoTabela.innerHTML = `
            <tr>
                <td colspan="7">
                    Não foi possível carregar os relatórios.
                </td>
            </tr>
        `;

        mensagemStatus.textContent =
            "Verifique a conexão com o servidor.";

    }

}


// BOTÃO ATUALIZAR

botaoAtualizar.addEventListener("click", function() {

    carregarRelatorios();

});


// BOTÃO SAIR

botaoSair.addEventListener("click", async function() {

    botaoSair.disabled = true;

    botaoSair.innerHTML = `
        <i class="bi bi-hourglass-split"></i>
        Saindo...
    `;

    try {

        const resposta = await fetch(
            "http://127.0.0.1:5000/admin/logout",
            {
                method: "POST",
                credentials: "include"
            }
        );

        if (!resposta.ok) {

            throw new Error("Não foi possível encerrar a sessão.");

        }

        window.location.href = "loginadmin.html";

    } catch (erro) {

        console.error("Erro ao sair:", erro);

        mensagemStatus.textContent =
            "Não foi possível encerrar a sessão. Tente novamente.";

        botaoSair.disabled = false;

        botaoSair.innerHTML = `
            <i class="bi bi-box-arrow-right"></i>
            Sair
        `;

    }

});


// CARREGAR AUTOMATICAMENTE

carregarRelatorios();
