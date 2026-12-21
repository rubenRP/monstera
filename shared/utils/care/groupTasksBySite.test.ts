import { describe, expect, it } from 'vitest'
import type { CareTask, CareTaskType } from '#shared/types/database'
import { groupTasksBySite, tasksHaveSites } from './groupTasksBySite'

function task(id: string, type: CareTaskType, plantName: string, site: { id: string, name: string } | null): CareTask {
  return {
    id,
    plant_id: `plant-${plantName}`,
    user_id: 'user',
    type,
    due_at: '2026-12-21T09:00:00Z',
    completed_at: null,
    status: 'pending',
    skip_reason: null,
    created_at: '2026-12-01T00:00:00Z',
    plant: {
      id: `plant-${plantName}`,
      name: plantName,
      species: null,
      photo_path: null,
      health_status: 'healthy',
      archived_at: null,
      site_id: site?.id ?? null,
      last_watered_at: null,
      site
    }
  }
}

const salon = { id: 's1', name: 'Salón' }
const despacho = { id: 's2', name: 'Despacho' }

describe('groupTasksBySite', () => {
  it('groups by site sorted by name, with plants without a site last', () => {
    const groups = groupTasksBySite([
      task('t1', 'water', 'Kentia', null),
      task('t2', 'water', 'Crassula', salon),
      task('t3', 'water', 'Sansevieria', despacho)
    ])

    expect(groups.map(g => g.siteName)).toEqual(['Despacho', 'Salón', null])
    expect(groups[2]!.siteId).toBeNull()
  })

  it('keeps a plant\'s tasks together, water before fertilize before check-in', () => {
    const [group] = groupTasksBySite([
      task('t1', 'check_in', 'Costilla', salon),
      task('t2', 'water', 'Santa Teresa', salon),
      task('t3', 'fertilize', 'Costilla', salon),
      task('t4', 'water', 'Costilla', salon)
    ])

    expect(group!.tasks.map(t => t.id)).toEqual(['t4', 't3', 't1', 't2'])
  })

  it('does not mutate the input order', () => {
    const input = [task('t1', 'water', 'Zamia', salon), task('t2', 'water', 'Aloe', salon)]
    groupTasksBySite(input)
    expect(input.map(t => t.id)).toEqual(['t1', 't2'])
  })
})

describe('tasksHaveSites', () => {
  it('is false when no plant has a site', () => {
    expect(tasksHaveSites([task('t1', 'water', 'Kentia', null)])).toBe(false)
    expect(tasksHaveSites([task('t1', 'water', 'Kentia', null), task('t2', 'water', 'Aloe', salon)])).toBe(true)
  })
})
