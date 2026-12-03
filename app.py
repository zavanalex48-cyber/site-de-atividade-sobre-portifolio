
from flask import Flask, request, jsonify, session
from flask_cors import CORS
from openpyxl import Workbook, load_workbook
import os

app = Flask(__name__)

# CONFIGURAÇÕES
app.secret_key = os.environ.get(
    "SECRET_KEY",
    "chave-local-do-projeto"
)

# IMPORTANTE: ajuste a porta 5500 se seu Live Server usar outra.
CORS(
    app,
    supports_credentials=True,
    origins=["http://127.0.0.1:5500"]
)

app.config.update(
    SESSION_COOKIE_SAMESITE="Lax",
    SESSION_COOKIE_SECURE=False
)

ARQUIVO_EXCEL = "Banco_de_Dados.xlsx"

USUARIO_ADMIN = "Admin"
SENHA_ADMIN = "Admin@2026"


# CRIAR PLANILHA AUTOMATICAMENTE
def criar_banco():

    if not os.path.exists(ARQUIVO_EXCEL):

        planilha = Workbook()

        alunos = planilha.active
        alunos.title = "Alunos"
        alunos.append(["RA", "Nome"])

        atividades = planilha.create_sheet("Atividades")
        atividades.append([
            "RA",
            "Questão 01",
            "Questão 02",
            "Questão 03",
            "Questão 04",
            "Questão 05"
        ])

        planilha.save(ARQUIVO_EXCEL)


# PÁGINA INICIAL
@app.route("/")
def inicio():
    return "Sistema de atividades funcionando!"


# LOGIN DO ALUNO
@app.route("/login", methods=["POST"])
def login():

    dados = request.get_json() or {}

    nome = dados.get("nome", "").strip()
    ra = dados.get("ra", "").strip()

    if not nome or not ra:
        return jsonify({"erro": "Preencha o nome e o RA."}), 400

    if not ra.isdigit():
        return jsonify({"erro": "O RA deve conter somente números."}), 400

    planilha = load_workbook(ARQUIVO_EXCEL)
    alunos = planilha["Alunos"]

    aluno_encontrado = False

    for linha in alunos.iter_rows(min_row=2):

        ra_planilha = str(linha[0].value).strip()

        if ra_planilha == ra:
            linha[1].value = nome
            aluno_encontrado = True
            break

    if not aluno_encontrado:
        alunos.append([ra, nome])

    planilha.save(ARQUIVO_EXCEL)
    planilha.close()

    session["ra"] = ra
    session["nome"] = nome

    return jsonify({
        "mensagem": "Login realizado com sucesso!",
        "nome": nome,
        "ra": ra
    }), 200


# LOGIN ADMINISTRATIVO
@app.route("/login-admin", methods=["POST"])
def login_admin():

    dados = request.get_json() or {}

    usuario = dados.get("usuario", "").strip()
    senha = dados.get("senha", "")

    if usuario == USUARIO_ADMIN and senha == SENHA_ADMIN:

        session["administrador"] = True

        return jsonify({
            "mensagem": "Login administrativo realizado com sucesso!"
        }), 200

    return jsonify({
        "erro": "Usuário ou senha incorretos."
    }), 401


# RELATÓRIOS DOS ALUNOS
@app.route("/admin/relatorios", methods=["GET"])
def relatorios_admin():

    if session.get("administrador") is not True:

        return jsonify({
            "erro": "Acesso não autorizado."
        }), 401

    try:

        planilha = load_workbook(
            ARQUIVO_EXCEL,
            read_only=True,
            data_only=True
        )

        alunos = planilha["Alunos"]
        atividades = planilha["Atividades"]

        nomes_alunos = {}

        for linha in alunos.iter_rows(
            min_row=2,
            values_only=True
        ):

            ra = str(linha[0]).strip() if linha[0] is not None else ""
            nome = str(linha[1]).strip() if linha[1] is not None else ""

            if ra:
                nomes_alunos[ra] = nome

        registros = []

        for linha in atividades.iter_rows(
            min_row=2,
            values_only=True
        ):

            ra = str(linha[0]).strip() if linha[0] is not None else ""

            if not ra:
                continue

            registros.append({
                "nome": nomes_alunos.get(ra, "Aluno não encontrado"),
                "ra": ra,
                "questao1": linha[1] or "",
                "questao2": linha[2] or "",
                "questao3": linha[3] or "",
                "questao4": linha[4] or "",
                "questao5": linha[5] or ""
            })

        total_alunos = len(nomes_alunos)
        total_atividades = len(registros)

        planilha.close()

        return jsonify({
            "total_alunos": total_alunos,
            "total_atividades": total_atividades,
            "registros": registros
        }), 200

    except Exception as erro:

        print("Erro ao buscar relatórios:", erro)

        return jsonify({
            "erro": "Não foi possível carregar os relatórios."
        }), 500


# SAIR DO ADMINISTRADOR
@app.route("/admin/logout", methods=["POST"])
def logout_admin():

    session.pop("administrador", None)

    return jsonify({
        "mensagem": "Sessão encerrada."
    }), 200


# ENVIAR ATIVIDADE
@app.route("/enviar-atividade", methods=["POST"])
def enviar_atividade():

    try:

        dados = request.get_json() or {}

        ra = str(dados.get("ra", "")).strip()

        if not ra:
            return jsonify({
                "erro": "RA não encontrado. Faça login novamente."
            }), 401

        planilha = load_workbook(ARQUIVO_EXCEL)
        alunos = planilha["Alunos"]

        aluno_encontrado = False

        for linha in alunos.iter_rows(min_row=2, values_only=True):

            if linha[0] is not None and str(linha[0]).strip() == ra:
                aluno_encontrado = True
                break

        if not aluno_encontrado:
            planilha.close()

            return jsonify({
                "erro": "Aluno não encontrado."
            }), 404

        respostas = [
            dados.get("questao1", "").strip(),
            dados.get("questao2", "").strip(),
            dados.get("questao3", "").strip(),
            dados.get("questao4", "").strip(),
            dados.get("questao5", "").strip()
        ]

        if not all(respostas):
            planilha.close()

            return jsonify({
                "erro": "Preencha todas as questões."
            }), 400

        atividades = planilha["Atividades"]
        atividades.append([ra] + respostas)

        planilha.save(ARQUIVO_EXCEL)
        planilha.close()

        return jsonify({
            "mensagem": "Respostas enviadas com sucesso!"
        }), 200

    except Exception as erro:

        print("Erro ao salvar atividade:", erro)

        return jsonify({
            "erro": "Erro ao salvar as respostas no Excel."
        }), 500


if __name__ == "__main__":

    criar_banco()

    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True
    )
