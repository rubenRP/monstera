import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import type { CareTask, CareTaskType } from '#shared/types/database'
import { createCareTask } from '../../../test/factories'
import HomeTaskList from './HomeTaskList.vue'

function taskFor(id: string, type: CareTaskType, name: string, site: { id: string, name: string } | null): CareTask {
  return createCareTask({
    id,
    type,
    due_at: new Date().toISOString(),
    plant: {
      id: `plant-${id}`,
      name,
      species: null,
      photo_path: null,
      health_status: 'healthy',
      archived_at: null,
      last_watered_at: null,
      site_id: site?.id ?? null,
      site
    }
  })
}

function mountList(tasks: CareTask[]) {
  return mountSuspended(HomeTaskList, {
    props: {
      tasks,
      completed: [],
      contextTasks: tasks,
      showUpcoming: false,
      acting: null,
      loading: false,
      photoFor: () => null
    }
  })
}

const salon = { id: 's1', name: 'Salón' }
const despacho = { id: 's2', name: 'Despacho' }

describe('HomeTaskList', () => {
  it('groups today\'s tasks by site, sorted by name', async () => {
    const wrapper = await mountList([
      taskFor('t1', 'water', 'Crassula', salon),
      taskFor('t2', 'water', 'Sansevieria', despacho),
      taskFor('t3', 'water', 'Santa Teresa', salon)
    ])

    const headings = wrapper.findAll('h2').map(h => h.text())
    expect(headings[0]).toContain('Despacho')
    expect(headings[1]).toContain('Salón')
    // The task type moves to each row once the group is a site
    expect(wrapper.text()).toContain('Water · Not watered yet')
  })

  it('waters a whole site in one go', async () => {
    const crassula = taskFor('t1', 'water', 'Crassula', salon)
    const teresa = taskFor('t2', 'water', 'Santa Teresa', salon)
    const wrapper = await mountList([crassula, teresa])

    const waterAll = wrapper.findAll('button').find(b => b.text() === 'Water all')
    expect(waterAll).toBeDefined()
    await waterAll!.trigger('click')

    expect(wrapper.emitted('doneGroup')?.[0]?.[0]).toEqual([crassula, teresa])
  })

  it('leaves check-ins out of the bulk action', async () => {
    const wrapper = await mountList([
      taskFor('t1', 'water', 'Crassula', salon),
      taskFor('t2', 'check_in', 'Santa Teresa', salon)
    ])

    expect(wrapper.findAll('button').some(b => /Water all|Complete all/.test(b.text()))).toBe(false)
  })

  it('falls back to grouping by task type when no plant has a site', async () => {
    const wrapper = await mountList([
      taskFor('t1', 'water', 'Crassula', null),
      taskFor('t2', 'fertilize', 'Kentia', null)
    ])

    const headings = wrapper.findAll('h2').map(h => h.text())
    expect(headings[0]).toContain('Water')
    expect(headings[1]).toContain('Fertilize')
  })
})
