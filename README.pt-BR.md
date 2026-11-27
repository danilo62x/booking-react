# Agendamento / React

[Read in English](./README.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE) ![Free](https://img.shields.io/badge/price-free-brightgreen)

App de agendamento (clínicas, salões, consultórios) em React 19 + Tailwind: site público com serviços, wizard de agendamento (serviço → profissional → data/horário → dados → confirmação), meus agendamentos, e painel admin com dashboard, agenda (dia/semana), gestão de serviços, profissionais e clientes. i18n pt-BR/en/es, PWA, dark mode.

## Destaques

- Wizard de agendamento (serviço, profissional, data/horário)
- Geração de horários por agenda e duração do serviço
- Meus agendamentos: remarcar e cancelar
- Agenda dia/semana + dashboard com gráficos
- i18n pt-BR/en/es, PWA, dark mode

## Telas em destaque

- Home: Serviços e profissionais
- Agendar: Wizard com calendário e slots
- Agenda: Visão dia/semana
- Dashboard: KPIs e gráficos

## Stack

- React 19
- TypeScript
- Vite 6
- Tailwind CSS v4
- Zustand
- React Router 7
- ApexCharts
- Formik

## Requisitos

- Node.js 20 ou mais novo, com npm

## Como rodar

```bash
npm install
npm run dev
```

O servidor de desenvolvimento mostra a URL local para abrir.

Conta de demonstração:

- `admin@agenda.com` / `demo123`

## Build de produção

```bash
npm run build
```

Gera o pacote de produção em `dist/`; para conferir localmente, `npm run preview`. Qualquer hospedagem estática serve; para as rotas no cliente, redirecione caminhos desconhecidos para `index.html`.

## Estrutura do projeto

```
src/
├── assets/  styles
├── components/  app, bk, layout, ui
├── data/
├── hooks/
├── i18n/  locales
├── lib/
├── pages/  app, public
├── stores/
```

## Outras tecnologias

Este template também existe em outras 4 tecnologias, com as mesmas telas e a mesma identidade visual. Todas são gratuitas:

- Vue 3: https://github.com/danilo62x/booking-vue3
- Angular 19: https://github.com/danilo62x/booking-angular
- Laravel 11: https://github.com/danilo62x/booking-laravel
- HTML estático: https://github.com/danilo62x/booking-html

Mais templates gratuitos (painéis admin, sistemas por segmento e apps Flutter): https://github.com/danilo62x?tab=repositories

## Licença

[MIT](./LICENSE), copyright 2026 Danilo Quinelato.
