# 📞 Case Técnico Betabit: Agenda Telefônica - Frontend (Vue 3)

## 🎥 Apresentação do Projeto

O vídeo de explicação detalhada do projeto, cobrindo as decisões técnicas, a usabilidade e o fluxo da aplicação, está disponível abaixo:

**[ASSISTA AQUI: VÍDEO DE EXPLICAÇÃO NO YOUTUBE (Tempo: 05:00 - 10:00)] (https://www.youtube.com/watch?v=Ewqf91Y6bbQ)**

---

## ✨ Visão Geral do Projeto

Este repositório contém o **Frontend** da "Agenda Telefônica", desenvolvido como Case Técnico para a vaga de Desenvolvedor Web Full Stack na Betabit.

A aplicação foi construída com o objetivo de atender a todos os requisitos obrigatórios, garantindo uma experiência de usuário (UX) coesa, um código limpo (seguindo boas práticas de programação) e uma integração robusta entre Front e Back-end.

### 🔗 Repositório do Backend (Laravel)

Para rodar a aplicação Full Stack completa, acesse o repositório do Back-end:  
> **[Betabit-Agenda-Backend](https://github.com/feliipenevesnow/Betabit-Agenda-Backend)**

### 💻 Stack Tecnológica

| Camada | Tecnologia | Destaque |
| :--- | :--- | :--- |
| **Frontend** | **Vue.js 3** (com Composition API e Script Setup) | Foco na reatividade e componentização eficiente. |
| **Backend** | **Laravel/PHP** | Gerenciamento de API RESTful, lógica de negócio e autenticação. |
| **Banco de Dados** | **SQL** | Armazenamento de usuários e dados dos contatos. |

---

## ✅ Requisitos Atendidos

Abaixo, um resumo de como os requisitos obrigatórios do case foram implementados:

### ⚙️ Funcionalidades Essenciais

* **CRUD Completo:** Implementação total das operações de **C**adastro, **R**ealização de leitura (listagem/visualização), **U**pdate (edição) e **D**elete (exclusão) de contatos.
* **Visualização Detalhada:** A lista de contatos direciona para uma tela específica contendo **Nome**, **Telefone**, **E-mail** e **Imagem** do contato.
* **Autenticação e Segurança:**
    * Sistema de **Login** funcional.
    * **Validação de Rotas:** Utilização de *guards* (ou lógica de navegação) para impedir o acesso à lista telefônica e a outras rotas privadas sem que o usuário esteja devidamente autenticado.

### 📱 Design e Usabilidade

* **Design Responsivo (Mobile First):** O layout foi pensado para ser totalmente responsivo, garantindo uma boa experiência tanto em **Desktop** quanto em telas de **Mobile**, conforme solicitado.
* **Fluxo Coerente:** O acesso às telas (Login -> Lista -> Detalhes/CRUD) segue um fluxo lógico e intuitivo (boa usabilidade).

---

