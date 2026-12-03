import type { Interest } from '../types'

export const INTEREST_STYLE: Record<Interest, { color: string; emoji: string; palette: [string, string] }> = {
  여행: { color: '#c4d9fa', emoji: '✈️', palette: ['#4facfe', '#a8edea'] },
  스포츠: { color: '#a3ecf0', emoji: '🏀', palette: ['#11998e', '#38ef7d'] },
  쇼핑: { color: '#e2cbff', emoji: '🛍️', palette: ['#a18cd1', '#fbc2eb'] },
  음악: { color: '#fbc07a', emoji: '🎧', palette: ['#f7971e', '#ffd200'] },
  게임: { color: '#f9daa0', emoji: '🎮', palette: ['#654ea3', '#eaafc8'] },
  독서: { color: '#bdebb1', emoji: '📚', palette: ['#56ab2f', '#c8e6a0'] },
  요리: { color: '#ffc9d0', emoji: '🍳', palette: ['#ff758c', '#ff7eb3'] },
  영화: { color: '#bcc3ff', emoji: '🎬', palette: ['#30cfd0', '#330867'] },
  반려동물: { color: '#e4b1be', emoji: '🐶', palette: ['#f6d365', '#fda085'] },
}

export const REGIONS: Record<string, string[]> = {
  서울특별시: ['강남구', '강동구', '강북구', '강서구', '관악구', '광진구', '구로구', '마포구', '서초구', '성동구', '송파구', '영등포구', '용산구', '종로구'],
  경기도: ['고양시', '성남시', '수원시', '용인시', '부천시', '안양시', '화성시'],
  인천광역시: ['남동구', '부평구', '연수구', '서구'],
  부산광역시: ['해운대구', '수영구', '부산진구', '동래구'],
  대구광역시: ['수성구', '중구', '달서구'],
  대전광역시: ['유성구', '서구', '중구'],
  광주광역시: ['서구', '북구', '광산구'],
  울산광역시: ['남구', '중구'],
  세종특별자치시: ['세종시'],
  강원도: ['춘천시', '원주시', '강릉시'],
  충청북도: ['청주시', '충주시'],
  충청남도: ['천안시', '아산시'],
  전라북도: ['전주시', '군산시'],
  전라남도: ['여수시', '순천시', '목포시'],
  경상북도: ['포항시', '경주시', '구미시'],
  경상남도: ['창원시', '김해시', '진주시'],
  제주특별자치도: ['제주시', '서귀포시'],
}
