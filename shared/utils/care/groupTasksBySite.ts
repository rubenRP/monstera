import type { CareTask, CareTaskType } from '#shared/types/database'

export interface TaskSiteGroup {
  /** site id, or null for plants without a site */
  siteId: string | null
  siteName: string | null
  tasks: CareTask[]
}

const TYPE_ORDER: Record<CareTaskType, number> = { water: 0, fertilize: 1, check_in: 2 }

function siteIdOf(task: CareTask): string | null {
  return task.plant?.site_id ?? task.plant?.site?.id ?? null
}

/** True when at least one task belongs to a plant placed in a site. */
export function tasksHaveSites(tasks: CareTask[]): boolean {
  return tasks.some(task => siteIdOf(task) !== null)
}

/**
 * Groups tasks by the plant's site (room), so the day reads as a walk around the house.
 * Sites are sorted by name with "no site" last; inside a site, a plant's tasks stay together
 * (by plant name, then water → fertilize → check-in).
 */
export function groupTasksBySite(tasks: CareTask[]): TaskSiteGroup[] {
  const groups = new Map<string, TaskSiteGroup>()
  for (const task of tasks) {
    const siteId = siteIdOf(task)
    const key = siteId ?? ''
    if (!groups.has(key)) {
      groups.set(key, { siteId, siteName: task.plant?.site?.name ?? null, tasks: [] })
    }
    groups.get(key)!.tasks.push(task)
  }

  const byPlantThenType = (a: CareTask, b: CareTask) =>
    (a.plant?.name ?? '').localeCompare(b.plant?.name ?? '', undefined, { sensitivity: 'base' })
    || TYPE_ORDER[a.type] - TYPE_ORDER[b.type]

  return [...groups.values()]
    .map(group => ({ ...group, tasks: [...group.tasks].sort(byPlantThenType) }))
    .sort((a, b) => {
      if (!a.siteId) return 1
      if (!b.siteId) return -1
      return (a.siteName ?? '').localeCompare(b.siteName ?? '', undefined, { sensitivity: 'base' })
    })
}
