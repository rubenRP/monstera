import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { createPlant } from '../../../test/factories'
import HomePlantSummary from './HomePlantSummary.vue'

describe('HomePlantSummary', () => {
  it('does not render when there are no plants', async () => {
    const wrapper = await mountSuspended(HomePlantSummary, {
      props: { plants: [] }
    })

    expect(wrapper.find('h1').exists()).toBe(false)
  })

  it('greets and says all is done when there is nothing pending', async () => {
    const plants = [
      createPlant({ id: 'p1', name: 'Monstera', health_status: 'healthy' }),
      createPlant({ id: 'p2', name: 'Pothos', health_status: 'healthy' })
    ]
    const wrapper = await mountSuspended(HomePlantSummary, {
      props: { plants, todayTaskCount: 0, overdueTaskCount: 0 }
    })

    expect(wrapper.get('h1').text()).toMatch(/^Good (morning|afternoon|evening)\./)
    expect(wrapper.get('h1').text()).toContain('All caught up')
    expect(wrapper.text()).toContain('2 plants total · all healthy')
  })

  it('emphasises the task counts in one sentence', async () => {
    const plants = [createPlant({ health_status: 'healthy' })]
    const wrapper = await mountSuspended(HomePlantSummary, {
      props: { plants, todayTaskCount: 2, overdueTaskCount: 1 }
    })

    expect(wrapper.get('h1').text()).toContain('You have 1 overdue task and 2 tasks for today.')
    expect(wrapper.findAll('h1 em').map(em => em.text())).toEqual(['1 overdue task', '2 tasks'])
  })

  it('mentions only today\'s tasks when nothing is overdue', async () => {
    const wrapper = await mountSuspended(HomePlantSummary, {
      props: { plants: [createPlant()], todayTaskCount: 3, overdueTaskCount: 0 }
    })

    expect(wrapper.get('h1').text()).toContain('You have 3 tasks for today.')
  })

  it('links the plants that need attention', async () => {
    const plants = [
      createPlant({ id: 'p1', name: 'Monstera', health_status: 'sick' }),
      createPlant({ id: 'p2', name: 'Ficus', health_status: 'healthy' })
    ]
    const wrapper = await mountSuspended(HomePlantSummary, {
      props: { plants }
    })

    expect(wrapper.get('h1').text()).toContain('1 plant needs attention.')
    expect(wrapper.text()).toContain('Need attention')
    expect(wrapper.find('a[href="/plants/p1"]').text()).toBe('Monstera')
    expect(wrapper.text()).not.toContain('Ficus')
  })

  it('lists health problems after the total', async () => {
    const plants = [
      createPlant({ health_status: 'healthy' }),
      createPlant({ id: 'p2', health_status: 'fair' })
    ]
    const wrapper = await mountSuspended(HomePlantSummary, {
      props: { plants }
    })

    expect(wrapper.text()).toContain('2 plants total · 1 fair')
  })
})
