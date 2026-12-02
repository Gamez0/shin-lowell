import { archiveConfig } from './archive-config.js'

const form = document.querySelector('#login')
const status = document.querySelector('#admin-status')
const panel = document.querySelector('#private-reports')
const list = document.querySelector('#report-list')
let request
let accessToken
let expiry

function clearSession() {
  request?.abort()
  clearTimeout(expiry)
  accessToken = undefined
  list.replaceChildren()
  panel.hidden = true
  form.reset()
  form.hidden = !archiveConfig
}

async function releaseToken(token) {
  if (!token) return
  try {
    await fetch(new URL('/auth/v1/logout?scope=local', archiveConfig.url), {
      method: 'POST',
      headers: { apikey: archiveConfig.publishableKey, Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(5000)
    })
  } catch {
    // The browser session and report contents were already cleared.
  }
}

function renderReports(reports) {
  const rows = reports.map(report => {
    const row = document.createElement('li')
    const heading = document.createElement('summary')
    const detail = document.createElement('details')
    const payload = document.createElement('pre')
    payload.style.whiteSpace = 'pre-wrap'
    payload.style.overflowWrap = 'anywhere'
    heading.textContent = `${report.as_of} · ${report.fund_id} · 개정 ${report.revision}`
    payload.textContent = JSON.stringify(report.payload, null, 2)
    detail.append(heading, payload)
    row.append(detail)
    return row
  })
  list.replaceChildren(...rows)
  return rows.length
}

if (!archiveConfig) {
  status.textContent = '관리자 인증 연결을 준비 중입니다.'
} else {
  form.hidden = false
  status.textContent = ''
  form.addEventListener('submit', async event => {
    event.preventDefault()
    const fields = new FormData(form)
    clearSession()
    const sessionRequest = new AbortController()
    request = sessionRequest
    const signal = AbortSignal.any([sessionRequest.signal, AbortSignal.timeout(15000)])
    const headers = { apikey: archiveConfig.publishableKey, 'Content-Type': 'application/json' }
    const submit = form.querySelector('button')
    submit.disabled = true
    status.textContent = '관리자 권한을 확인하는 중입니다.'
    try {
      const auth = await fetch(new URL('/auth/v1/token?grant_type=password', archiveConfig.url), {
        method: 'POST', headers, signal,
        body: JSON.stringify({ email: fields.get('email'), password: fields.get('password') })
      })
      if (!auth.ok) throw new Error('Login failed')
      const session = await auth.json()
      signal.throwIfAborted()
      if (typeof session.access_token !== 'string' || !(session.expires_in > 0)) throw new Error('Invalid session')
      accessToken = session.access_token
      const response = await fetch(new URL('/rest/v1/rpc/list_shin_lowell_admin_reports', archiveConfig.url), {
        headers: { ...headers, Authorization: `Bearer ${accessToken}` }, signal,
        cache: 'no-store'
      })
      if (!response.ok) throw new Error('Access denied')
      const reports = await response.json()
      signal.throwIfAborted()
      const count = renderReports(reports)
      panel.hidden = false
      form.hidden = true
      status.textContent = count ? `비공개 보고서 ${count}건` : '비공개 보고서가 없습니다.'
      expiry = setTimeout(() => {
        clearSession()
        status.textContent = '로그인 시간이 만료됐습니다.'
      }, Math.min(session.expires_in, 3600) * 1000)
    } catch {
      if (sessionRequest.signal.aborted) return
      const token = accessToken
      clearSession()
      status.textContent = '로그인 또는 관리자 권한 확인에 실패했습니다.'
      void releaseToken(token)
    } finally {
      submit.disabled = false
    }
  })
  document.querySelector('#logout').addEventListener('click', () => {
    const token = accessToken
    clearSession()
    status.textContent = '로그아웃했습니다.'
    void releaseToken(token)
  })
  window.addEventListener('pagehide', () => {
    clearSession()
    status.textContent = ''
  })
}
