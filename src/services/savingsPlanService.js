import { api } from '../api/axiosClient';

/**
 * Planes de ahorro, participantes y aportes (SAVINGS_MANAGE).
 * Responsable: Persona C
 *
 * Endpoints usados (base: VITE_API_URL = .../finanzas-personales/rest):
 *   GET    /savings-plans                                   → SavingsPlanResponse[]
 *   GET    /savings-plans/{planId}                          → SavingsPlanResponse (404 si no participo)
 *   POST   /savings-plans                                   { name, description, targetAmount, targetDate, shared }
 *   PUT    /savings-plans/{planId}                          mismo body
 *   DELETE /savings-plans/{planId}                          204 (409 con historial o participantes)
 *   GET    /savings-plans/{planId}/progress                 → { targetAmount, accumulatedAmount, percentage, remainingAmount, monthlyRequired, participants[] }
 *   PATCH  /savings-plans/{planId}/close | /archive         sin body
 *   GET    /savings-plans/invitations                       → [{ participantId, planId, planName, ownerName, status }]
 *   PATCH  /savings-plans/{planId}/participants/me/accept | /me/reject | /me/withdraw   sin body
 *   GET    /savings-plans/{planId}/participants             → PlanParticipantResponse[]
 *   POST   /savings-plans/{planId}/participants             { inviteeEmail, individualGoal }
 *   PUT    /savings-plans/{planId}/participants/{id}        { individualGoal }
 *   PATCH  /savings-plans/{planId}/participants/{id}/withdraw                          sin body
 *   GET    /savings-plans/{planId}/contributions[?mine=true] → PlanContributionResponse[]
 *   POST   /savings-plans/{planId}/contributions            { financialAccountId, amount, date }
 *   PATCH  /savings-plans/{planId}/contributions/{id}/withdraw                         sin body
 *
 * No se usan: GET participants/{id} y contributions/{id} (ya vienen en los listados), PUT contributions/{id}
 * (C-04) ni los DELETE de participantes y aportes (los retiros son PATCH, RN-15).
 *
 * SavingsPlanResponse = { id, name, description, targetAmount, targetDate, shared ('S' | 'N'), status ('A' | 'C' | 'R'), ownerName }
 * PlanParticipantResponse = { id, planId, participantName, status, individualGoal }
 * PlanContributionResponse = { id, planId, participantId, participantName, amount, date, status ('A' | 'R') }
 */

/** Planes donde soy participante aceptado. */
export async function getAll() {
  const res = await api.get('/savings-plans');
  return res.data;
}

/** Un plan (404 si no existe o no participo). */
export async function getById(id) {
  const res = await api.get(`/savings-plans/${id}`);
  return res.data;
}

/** Crea un plan; el backend lo deja activo y me hace propietario. */
export async function create(body) {
  const res = await api.post('/savings-plans', body);
  return res.data;
}

/** Actualiza un plan activo (solo el propietario). */
export async function update(id, body) {
  const res = await api.put(`/savings-plans/${id}`, body);
  return res.data;
}

/** Elimina un plan sin historial ni otros participantes. */
export async function remove(id) {
  await api.delete(`/savings-plans/${id}`);
}

/** Meta, acumulado, porcentaje, faltante, aporte mensual y avance por participante. */
export async function getProgress(id) {
  const res = await api.get(`/savings-plans/${id}/progress`);
  return res.data;
}

/** Cierra el plan (400 si la meta no se ha alcanzado). */
export async function close(id) {
  const res = await api.patch(`/savings-plans/${id}/close`);
  return res.data;
}

/** Archiva el plan. */
export async function archive(id) {
  const res = await api.patch(`/savings-plans/${id}/archive`);
  return res.data;
}

/** Invitaciones pendientes del usuario. */
export async function getInvitations() {
  const res = await api.get('/savings-plans/invitations');
  return res.data;
}

/** Acepta la invitación a un plan. */
export async function acceptInvitation(planId) {
  const res = await api.patch(`/savings-plans/${planId}/participants/me/accept`);
  return res.data;
}

/** Rechaza la invitación a un plan. */
export async function rejectInvitation(planId) {
  const res = await api.patch(`/savings-plans/${planId}/participants/me/reject`);
  return res.data;
}

/** Me retiro voluntariamente de un plan (no aplica al propietario). */
export async function leave(planId) {
  const res = await api.patch(`/savings-plans/${planId}/participants/me/withdraw`);
  return res.data;
}

/** Participantes de un plan. */
export async function getParticipants(planId) {
  const res = await api.get(`/savings-plans/${planId}/participants`);
  return res.data;
}

/** Invita por correo a una persona registrada (201 nueva, 200 si reutiliza la fila). */
export async function inviteParticipant(planId, body) {
  const res = await api.post(`/savings-plans/${planId}/participants`, body);
  return res.data;
}

/** Cambia o quita (`null`) la meta individual de un participante. */
export async function updateParticipantGoal(planId, id, body) {
  const res = await api.put(`/savings-plans/${planId}/participants/${id}`, body);
  return res.data;
}

/** Retira a un participante; sus aportes se conservan. */
export async function withdrawParticipant(planId, id) {
  const res = await api.patch(`/savings-plans/${planId}/participants/${id}/withdraw`);
  return res.data;
}

/** Aportes del plan; con `{ mine: true }`, solo los míos (C-02). */
export async function getContributions(planId, params) {
  const res = await api.get(`/savings-plans/${planId}/contributions`, { params });
  return res.data;
}

/** Registra un aporte desde una cuenta activa. */
export async function createContribution(planId, body) {
  const res = await api.post(`/savings-plans/${planId}/contributions`, body);
  return res.data;
}

/** Retira un aporte propio (deja de contar en el acumulado). */
export async function withdrawContribution(planId, id) {
  const res = await api.patch(`/savings-plans/${planId}/contributions/${id}/withdraw`);
  return res.data;
}
