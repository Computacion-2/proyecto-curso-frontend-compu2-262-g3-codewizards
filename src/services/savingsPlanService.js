// eslint-disable-next-line no-unused-vars -- se elimina al implementar el primer método
import { api } from '../api/axiosClient';

/**
 * Planes de ahorro, participantes y aportes (SAVINGS_MANAGE)
 * Responsable: Persona C
 *
 * Endpoints (base: VITE_API_URL = .../finanzas-personales/rest):
 *   GET|POST /savings-plans
 *   GET|PUT|DELETE /savings-plans/{planId}
 *   GET /savings-plans/{planId}/progress
 *   PATCH /savings-plans/{planId}/close | /archive
 *   GET /savings-plans/invitations
 *   GET|POST /savings-plans/{planId}/participants
 *   GET|PUT|DELETE /savings-plans/{planId}/participants/{id}
 *   PATCH /savings-plans/{planId}/participants/me/accept | /me/reject | /me/withdraw
 *   PATCH /savings-plans/{planId}/participants/{id}/withdraw
 *   GET|POST /savings-plans/{planId}/contributions
 *   GET|PUT|DELETE /savings-plans/{planId}/contributions/{id}
 *   PATCH /savings-plans/{planId}/contributions/{id}/withdraw
 *
 * TODO: una función async por endpoint que devuelva res.data.
 */
