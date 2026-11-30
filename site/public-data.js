export const source = '신로웰 디자인 검토용 가상 데이터'
export const asOf = '2026.11.30 09:00 KST'
export const funds = [
  { id: 'innovation', name: '혁신성장', purpose: '미래 혁신 산업에 투자', weight: 28, instrument: '가상 반도체 기업', hypothesis: '데이터센터 투자가 늘면 반도체 수요가 증가할 수 있다.', falsifier: '설비투자 전망과 주문이 동시에 감소하면 가설을 재검토한다.' },
  { id: 'opportunity', name: '시장기회', purpose: '시장의 가격 왜곡과 투자 기회 포착', weight: 17, instrument: '가상 장기국채 ETF', hypothesis: '장기 금리가 하락하면 채권 가격이 상승할 수 있다.', falsifier: '물가 기대와 장기 금리가 함께 오르면 가설을 재검토한다.' },
  { id: 'compound', name: '장기복리', purpose: '지속적인 장기 자산 성장', weight: 36, instrument: '가상 광범위 주식 ETF', hypothesis: '여러 산업에 분산하고 장기 보유하면 특정 기업의 영향을 줄일 수 있다.', falsifier: '지수 집중도가 지속해서 오르면 분산 가정을 재검토한다.' },
  { id: 'risk', name: '위험관리', purpose: '전체 포트폴리오의 위험 상쇄', weight: 9, instrument: '가상 환헤지 자산', hypothesis: '환헤지가 전체 포트폴리오의 환율 민감도를 낮출 수 있다.', falsifier: '동일 기간 비용 반영 후 환율 민감도가 줄지 않으면 가설을 재검토한다.' },
  { id: 'reserve', name: '대기자금', purpose: '유동성 확보 및 신규 투자 준비', weight: 10, instrument: '가상 단기국채 ETF', hypothesis: '만기가 짧은 자산으로 대기자금의 금리 민감도를 낮출 수 있다.', falsifier: '유동성 수요가 커질 때 거래 비용이나 스프레드가 급등하면 재검토한다.' }
]
export const points = [
  ['11.27', 0, 0], ['11.28', 0.82, 0.71], ['11.29', 1.53, 1.32], ['11.30', 2.84, 2.11]
]
export const report = { id: 'sample-morning', date: '2026-11-30', session: '오전', fund: 'opportunity', title: '장기국채 비중 유지 검토', recommendation: '비중 유지', decision: '대기', execution: '없음' }
