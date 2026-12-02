import { mountArchive } from './archive.js'

const main = document.querySelector('main')
const menus = [...document.querySelectorAll('nav a')]
let data

const section = (title, html) => `<div class="wrap section"><h1>${title}</h1>${html}</div>`
const notice = '<p class="notice">예시 데이터입니다. 실제 보유 내역과 운용 성과는 공개 승인 후 제공됩니다.</p>'
const fundLink = fund => `<a href="#fund/${fund.id}">${fund.name}</a>`
const meta = () => `<p class="meta">기준 ${data.asOf}<br>출처 ${data.source}</p>`
const fundList = () => `<ul class="fund-list">${data.funds.map(fund => `<li><a href="#fund/${fund.id}"><span><strong>${fund.name}</strong><small>${fund.purpose}</small></span><span>${fund.weight}% →</span></a></li>`).join('')}</ul>`
const percent = n => `${n > 0 ? '+' : ''}${n.toFixed(2)}%`
const decision = report => `<p>AI 권고 <strong>${report.recommendation}</strong><br>사용자 결정 <strong>${report.decision}</strong><br>실제 체결 <strong>${report.execution}</strong></p>`
function chart() {
  const { points } = data
  const path = col => points.map((p, i) => `${52 + i * 130},${160 - p[col] * 43}`).join(' ')
  return `<figure class="chart"><figcaption>설립 이후 누적 수익률 · 공통 시작값 0%</figcaption>
    <svg viewBox="0 0 482 192" aria-hidden="true">
    ${[0, 1, 2, 3].map(n => `<path d="M52 ${160-n*43}H442" stroke="#617687"/><text x="8" y="${165-n*43}" fill="#dce5ea" font-size="15">${n}%</text>`).join('')}
    <polyline points="${path(1)}" fill="none" stroke="#e0bb7d" stroke-width="4"/>
    <polyline points="${path(2)}" fill="none" stroke="#c8d5dc" stroke-width="3" stroke-dasharray="7 5"/>
    <text x="52" y="187" fill="#dce5ea" font-size="15">11.27</text><text x="405" y="187" fill="#dce5ea" font-size="15">11.30</text></svg>
    <p class="meta">실선 포트폴리오 · 점선 가상 비교 지수</p>
    <details><summary>일자별 수익률과 비교 기준</summary><p class="meta">두 계열은 같은 기간을 사용합니다. 가상 비교 지수는 UI 검증용으로 설정했습니다.</p>
    <table><thead><tr><th>일자</th><th>포트폴리오</th><th>가상 비교 지수</th></tr></thead><tbody>${points.map(([date, a, b]) => `<tr><td>${date}</td><td>${percent(a)}</td><td>${percent(b)}</td></tr>`).join('')}</tbody></table></details></figure>`
}
function home() {
  const { report, points } = data
  const [, portfolio, benchmark] = points.at(-1)
  return `<section class="hero"><div class="wrap hero-grid"><div><p class="eyebrow intro">개인 투자 연구 프로젝트</p><h1>운용 현황</h1><p class="gold">예시 데이터 · 실제 성과 아님</p>
  <div>설립 이후 누적 수익률</div><p class="value">${percent(portfolio)}</p><strong class="gold">가상 비교 지수 대비 ${percent(portfolio - benchmark)}p</strong>${meta()}
  <a class="jump" href="#latest">최신 투자 판단 바로 보기 ↓</a></div>${chart()}</div></section>
  <section class="wrap section band"><h2>무엇이 수익률을 움직였나</h2><p>혁신성장 +0.92%p · 장기복리 +0.35%p · 시장기회 −0.22%p</p><p class="meta">예시 기여도 · 일부 요인 · ${data.source}</p><p><strong>주요 위험</strong> · 환율과 금리 변동</p></section>
  <div class="wrap section cols"><div class="stack"><section id="latest" tabindex="-1"><h2>최신 투자 판단</h2><p class="meta">${report.date} ${report.session} · 시장기회 · 예시</p><h3>${report.title}</h3>${decision(report)}<a class="accent" href="#report/${report.id}">운용보고서 보기 →</a></section><section><h2>최근 연구</h2><a href="#instrument/innovation">반도체 수요 가설과 반증 조건 →</a></section></div><section><h2>가상 펀드</h2>${meta()}${fundList()}</section></div>`
}
function reports() {
  const { report } = data
  return section('운용보고서', `<section><h2>공개 승인 보고서</h2><div id="published-archive"><p>공개 보고서 연동 준비 중입니다.</p></div></section><h2>예시 보고서</h2>${notice}<label for="fund-filter">펀드</label><select id="fund-filter"><option value="">전체</option>${data.funds.map(f => `<option value="${f.id}">${f.name}</option>`).join('')}</select><label for="report-date">보고서 날짜</label><input id="report-date" type="date"><div id="report-results" aria-live="polite"><p><a href="#report/${report.id}">${report.date} ${report.session} · ${report.title}</a></p></div><p><a href="#trades">매매 기록 보기 →</a></p>`)
}
function render() {
  if (!data) return
  if (location.hash === '#content') return
  const [route, id] = (location.hash.slice(1) || 'home').split('/')
  const fund = data.funds.find(item => item.id === id)
  const { report } = data
  const missing = () => section('페이지를 찾을 수 없습니다', '<p><a href="#home">운용 현황으로 돌아가기</a></p>')
  const views = {
    home, latest: home, funds: () => section('가상 펀드', notice + meta() + fundList()),
    fund: () => fund ? section(fund.name, `<p class="breadcrumb"><a href="#funds">가상 펀드</a></p>${notice}<p>${fund.purpose}</p>${meta()}<h2>예시 보유 종목</h2><p><a href="#instrument/${fund.id}">${fund.instrument} · 보유 근거 보기 →</a></p>${fund.id === 'risk' ? '<p>위험 감소는 포트폴리오 환율 민감도와 낙폭을 동일 조건으로 비교합니다. 검증 결과는 공개 대기 중입니다.</p>' : ''}`) : missing(),
    instrument: () => fund ? section(fund.instrument, `<p class="breadcrumb">${fundLink(fund)}</p>${notice}<h2>보유 근거와 투자 가설</h2><p>${fund.hypothesis}</p><h2>반증 조건</h2><p>${fund.falsifier}</p>${meta()}<p>가치평가와 변경 이력은 공개 승인 대기 중입니다.</p>`) : missing(),
    research: () => section('투자 연구소', notice + '<h2>예시 가설</h2>' + data.funds.map(f => `<p><a href="#instrument/${f.id}">${f.instrument} 가설과 반증</a></p>`).join('')),
    reports, report: () => id === report.id ? section(report.title, `${notice}<p>${report.date} · ${report.session} · 시장기회</p>${decision(report)}${meta()}<p><a href="#instrument/opportunity">관련 종목 및 가설 →</a></p>`) : missing(),
    trades: () => section('매매 기록', `${notice}<h2>${report.title}</h2>${decision(report)}${meta()}<p>공개 승인된 사후 성과가 없습니다.</p>`),
    verification: () => section('성과 검증', notice + '<h2>공개 승인 대기</h2><p>검증된 성과, 벤치마크, 무거래 대안, AI 권고 실행 가정의 결과가 공개되면 여기서 확인할 수 있습니다.</p><p>최대 낙폭, 위험조정수익률 및 가설 판정 결과도 공개 승인 후 제공됩니다.</p>')
  }
  const view = Object.hasOwn(views, route) ? views[route] : missing
  main.innerHTML = view()
  main.setAttribute('aria-busy', 'false')
  const active = { latest: 'home', fund: 'funds', instrument: 'funds', report: 'reports', trades: 'reports' }[route] || route
  menus.forEach(a => a.hash === '#' + active ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'))
  document.title = `${main.querySelector('h1').textContent} | 신로웰 자산운용`
  if (route === 'reports') {
    mountArchive(document.querySelector('#published-archive'))
    const filter = document.querySelector('#fund-filter')
    const date = document.querySelector('#report-date')
    const results = document.querySelector('#report-results')
    const all = results.innerHTML
    const update = () => {
      results.innerHTML = (!filter.value || filter.value === report.fund) && (!date.value || date.value === report.date) ? all : '<p>선택한 조건에 맞는 보고서가 없습니다.</p>'
    }
    filter.addEventListener('change', update)
    date.addEventListener('change', update)
  }
  const focus = route === 'latest' ? document.querySelector('#latest') : main
  focus.focus({ preventScroll: true })
  if (route === 'latest') focus.scrollIntoView()
  else window.scrollTo(0, 0)
}
async function load() {
  main.setAttribute('aria-busy', 'true')
  main.innerHTML = '<div class="wrap section" role="status">운용 현황을 불러오는 중입니다.</div>'
  try {
    const url = new URL('./public-data.js', import.meta.url)
    url.searchParams.set('attempt', Date.now())
    data = await import(url)
    if (location.hash === '#content') history.replaceState(null, '', '#home')
    render()
  } catch {
    main.setAttribute('aria-busy', 'false')
    main.innerHTML = '<div class="wrap section"><p role="alert">운용 현황을 불러오지 못했습니다.</p><button type="button">다시 시도</button></div>'
    main.querySelector('button').addEventListener('click', load)
  }
}
window.addEventListener('hashchange', render)
load()
