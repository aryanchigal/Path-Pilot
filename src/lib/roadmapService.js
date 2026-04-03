import { roadmapTemplates } from './roadmapTemplates'

// MVP placeholder for AI roadmap generation.
// Later replace this with Claude/OpenAI API call.
export function generateRoadmapForGoal(goalName) {
  const steps = roadmapTemplates[goalName] ?? []

  return steps.map((step) => ({
    ...step,
    goal: goalName,
  }))
}
