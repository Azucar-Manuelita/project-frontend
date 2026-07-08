import { httpClient } from './httpClient'

export function fetchGoalsCatalog() {
  return httpClient.get('/api/catalog/goals/').then((res) => res.data)
}

export function fetchAreasCatalog() {
  return httpClient.get('/api/catalog/areas/').then((res) => res.data)
}

export function fetchFitnessLevelsCatalog() {
  return httpClient.get('/api/catalog/fitness-levels/').then((res) => res.data)
}

export function classifyUser({ areaId, levelId }) {
  return httpClient
    .post('/api/users/classify/', { area_id: areaId, level_id: levelId })
    .then((res) => res.data)
}

export function generateTrainingPlan({ goalId, weeklyFrequency, durationWeeks, startDate }) {
  return httpClient
    .post('/api/workouts/generate/', {
      goal_id: goalId,
      weekly_frequency: weeklyFrequency,
      duration_weeks: durationWeeks,
      start_date: startDate,
    })
    .then((res) => res.data)
}

export function adjustTrainingPlan({ planId, weeklyFrequency, durationWeeks }) {
  return httpClient
    .patch('/api/workouts/adjust/', {
      plan_id: planId,
      weekly_frequency: weeklyFrequency,
      duration_weeks: durationWeeks,
    })
    .then((res) => res.data)
}

export function regeneratePlanRoutines(planId) {
  return httpClient
    .post('/api/workouts/regenerate/', { plan_id: planId })
    .then((res) => res.data)
}
