# Sopa de Letras – Transmissão de Dados

**Curso Profissional de Técnico de Eletrónica, Automação e Computadores**
**UFCD 6127: Redes – Comunicação de dados**
**Tema:** Características Físicas e Tipos de Transmissão de Dados
**Recurso:** Ficha de Trabalho, opção 8 (Sopa de letras)

Jogo web (HTML + CSS + JavaScript, sem bibliotecas externas) para 1 a 6 jogadores.

## Estrutura de ficheiros

```
sopa-de-letras/
├── index.html            Página principal (estrutura e identificação do trabalho)
├── css/
│   └── style.css         Aspeto visual (tema claro/escuro automático)
├── js/
│   ├── app.js            Lógica: configuração, grelha, turnos, pontos, dicas
│   └── audio.js          Efeitos sonoros e música de fundo (3 temas com tensão crescente)
├── data/
│   ├── termos.json       Banco de 52 termos (chave, termo, definição)
│   └── modos.json        Modos de jogo (Calmo, Fast paced, Insane, Personalizado)
├── assets/
│   ├── logo-poch.jpg     Logótipos PESSOAS 2030, Portugal 2030 e UE
│   └── logo-aert3.jpg    Logótipo do Agrupamento
├── iniciar-servidor.bat  Servidor local (Windows)
├── iniciar-servidor.sh   Servidor local (Linux/macOS)
└── README.md             Este ficheiro
```

## Como executar

Os dados são carregados a partir de ficheiros JSON, por isso o jogo tem de ser aberto através de um servidor web (abrir o `index.html` com duplo clique não chega, porque o navegador bloqueia a leitura dos JSON).

- **Localmente:** corre `iniciar-servidor.bat` (Windows) ou `./iniciar-servidor.sh` e abre http://localhost:8000 (requer Python 3).
- **Na Web (entrega):** envia a pasta inteira para um alojamento estático (GitHub Pages, Netlify, Cloudflare Pages, etc.) e entrega o link na tarefa do Teams.

## Regras do jogo

- Escolhe o número de jogadores (1 a 6) e escreve os nomes.
- Cada jogador joga à vez e tem um tempo limite por vez. Cada termo encontrado dá pontos e tempo extra. Há um botão para passar à frente.
- Cada dica custa pontos e só se pode pedir com pontos suficientes. Os pontos podem ficar negativos por erros (modo Insane).
- Há sempre **1 palavra secreta**, sem pista (só o número de letras).
- Jogar sozinho não tem limite de tempo, exceto se a opção "Limitar o tempo" estiver ativa (Fast paced e Insane).
- Como marcar: tocar nas letras pela ordem, começando na primeira. A cor só aparece depois da segunda letra certa. Com a **Escolha rápida**, bastam as duas primeiras letras.
- Os termos podem estar na horizontal, vertical ou diagonal, cruzar-se e partilhar letras, mas dois termos com a mesma direção nunca ficam colados.
- O número de termos cresce com os jogadores (12 + 4 por jogador extra, máximo 29, mais a secreta).

## Modos (`data/modos.json`)

| Modo | Tempo por vez | Tempo extra por palavra | Dica | Letra errada |
|---|---|---|---|---|
| Calmo | 180 s | +20 s | −2 pts | 0 |
| Fast paced | 30 s | +20 s | −2 pts | 0 |
| Insane | 30 s | +20 s | −3 pts | −0,1 pts |
| Personalizado | à escolha | à escolha | à escolha | à escolha |

Campos: `time` (s por vez), `bonus` (s extra por palavra), `ppw` (pontos por palavra), `hint` (custo da dica), `pen` (penalização por letra errada), `cnt` (n.º de termos, 0 = automático), `sl` (limitar tempo a solo).

## Como editar os termos (`data/termos.json`)

Cada termo tem este formato:

```json
{ "chave": "ATENUACAO", "termo": "atenuação", "definicao": "Perda de potência do sinal durante a propagação." }
```

- `chave`: o que aparece na grelha. **Só letras A–Z maiúsculas, sem acentos, espaços nem hífen** (ex.: `FULLDUPLEX`).
- `termo`: como é mostrado ao jogador depois de encontrado.
- `definicao`: a pista.
- Recomenda-se mais de 30 termos no banco, para o jogo variar e suportar o máximo de 29 + 1 secreta.

## Música

`js/audio.js` contém 3 temas gerados no próprio navegador (sem ficheiros de áudio). Quando o tempo do jogador está a acabar, a música acelera, sobe de tonalidade e fica dissonante.

## Antes de entregar

1. Confirmar o rigor técnico das definições com os materiais da aula.
2. Pedir a outro grupo que teste e fazer os ajustes.
3. Preencher a turma e confirmar os nomes dos alunos no cabeçalho.
4. Publicar na Web e entregar o link na tarefa do Teams.
