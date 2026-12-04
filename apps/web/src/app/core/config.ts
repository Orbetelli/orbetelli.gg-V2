/**
 * Endereço da API do Guia (apps/api).
 * Depois do deploy no Render, troque URL_PRODUCAO pelo endereço do seu serviço.
 */
const URL_LOCAL = 'http://localhost:3000/api';
const URL_PRODUCAO = 'https://orbetelli-gg-api.onrender.com/api';

export const API_URL =
  typeof location !== 'undefined' && location.hostname === 'localhost' ? URL_LOCAL : URL_PRODUCAO;
