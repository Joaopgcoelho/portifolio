# Portfólio — João Paulo Gonçalves

Portfólio profissional de João Paulo Gonçalves, Design Specialist com foco em Design Systems, Product Design e operações de design em escala.

## Acessar o portfólio

[Ver o site publicado](https://joaopgcoelho.github.io/portifolio/)

[Perfil em dois minutos](https://joaopgcoelho.github.io/portifolio/perfil.html) · [Playground](https://joaopgcoelho.github.io/portifolio/#impact) · [Theme Studio](https://joaopgcoelho.github.io/portifolio/theme-studio.html) · [English](https://joaopgcoelho.github.io/portifolio/en/)

[LinkedIn](https://www.linkedin.com/in/jpgoncalvesc/) · [Contato](mailto:Joaopg.coelho@gmail.com)

O documento principal do portfólio está em [`public/index.html`](public/index.html). As páginas internas, versões em inglês, imagens, estilos e scripts também ficam em [`public/`](public/).

## Projetos apresentados

- Lift 2.0 — Design System multi-brand
- Lumi — Gamificação e jornada acadêmica
- Laboratório Virtual — Eficiência operacional no ensino
- LXD Creator — Ferramenta de autoria visual
- Nova Home da SAVA — Experiência do aluno
- CubiCare — Planejamento de refeições infantis
- Theme Studio — Exploração de temas e tokens multimarcas

## Estrutura do projeto

- `public/`: portfólio completo, páginas, imagens e recursos estáticos
- `app/`: entrada da aplicação e integração com o ambiente de publicação
- `worker/`: roteamento das páginas e recursos estáticos
- `tests/`: validação das rotas, páginas internas e interações essenciais
- `scripts/`: instalação, build e validação do pacote publicável

## Desenvolvimento local

Requisitos: Node.js 22.13 ou superior e ambiente Linux com `flock`, `curl` e GNU `timeout`.

```bash
npm run install:ci
npm run dev
```

## Validação

```bash
npm test
```

Esse comando executa o build, valida o artefato e testa as rotas do portfólio.
