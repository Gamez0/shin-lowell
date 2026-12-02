import { archiveConfig } from './archive-config.js'

export function mountArchive(container, config = archiveConfig) {
  if (!config) return
  const status = document.createElement('p')
  status.setAttribute('role', 'status')
  const entries = document.createElement('ul')
  const retry = document.createElement('button')
  retry.type = 'button'
  retry.textContent = '다시 시도'
  container.replaceChildren(status, entries, retry)

  async function load() {
    status.textContent = '공개 보고서를 불러오는 중입니다.'
    entries.replaceChildren()
    retry.hidden = true
    try {
      const url = new URL('/rest/v1/rpc/list_shin_lowell_reports', config.url)
      const response = await fetch(url, {
        headers: { apikey: config.publishableKey },
        signal: AbortSignal.timeout(8000)
      })
      if (!response.ok) throw new Error('Archive request failed')
      const reports = await response.json()
      if (!Array.isArray(reports)) throw new Error('Archive response was invalid')
      const items = reports.map(report => {
        const item = document.createElement('li')
        const heading = document.createElement('h3')
        const summary = document.createElement('p')
        const source = document.createElement('p')
        source.className = 'meta'
        heading.textContent = report.title
        summary.textContent = report.summary
        const asOf = new Intl.DateTimeFormat('ko-KR', {
          dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Seoul'
        }).format(new Date(report.as_of))
        source.textContent = `기준 ${asOf} KST · 출처 ${report.source_label}`
        item.append(heading, summary, source)
        return item
      })
      entries.replaceChildren(...items)
      status.textContent = items.length ? `공개 보고서 ${items.length}건` : '공개 승인된 보고서가 없습니다.'
    } catch {
      status.textContent = '공개 보고서를 불러오지 못했습니다.'
      retry.hidden = false
    }
  }
  retry.addEventListener('click', load)
  return load()
}
