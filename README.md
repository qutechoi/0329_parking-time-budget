# 주차 남은 시간 계산기

월 90시간 주차 가능 시간을 관리하기 위한 웹앱입니다. 입차/출차 버튼으로 빠르게 기록할 수 있고, 수동 입력·수정·삭제·CSV 내보내기까지 지원합니다. GitHub Pages에 바로 배포할 수 있도록 localStorage 기반으로 만들었습니다.

## 기능

- 입차 버튼 / 출차 버튼 상태 제어
  - 처음에는 입차 버튼만 활성화
  - 입차 후에는 출차 버튼만 활성화
- 월 90시간 기준 사용량 계산
- 이번 달 사용 시간 / 남은 시간 표시
- 사용률 진행바
- 월 변경 시 기록 자동 분리 안내
- 수동 시간 입력
- 기록 수정 / 삭제
- CSV 내보내기
- 리셋 버튼
- localStorage 저장
- GitHub Pages 자동 배포

## 사용 방식

1. **입차 버튼**을 누르면 입차 시간이 기록됩니다.
2. 입차 상태에서는 **출차 버튼만 활성화**됩니다.
3. **출차 버튼**을 누르면 이용 시간이 계산되어 이번 달 기록에 저장됩니다.
4. 지난 기록이 있으면 **수동 시간 입력**으로 추가할 수 있습니다.
5. 각 기록은 **수정/삭제**할 수 있습니다.
6. **CSV 내보내기**로 이번 달 사용 기록을 파일로 저장할 수 있습니다.
7. 월이 바뀌면 기록은 자동으로 다음 달 키로 분리됩니다.

## 저장 방식

현재 버전은 브라우저의 **localStorage**를 사용합니다. GitHub Pages 같은 정적 배포 환경에서도 별도 서버 없이 바로 사용할 수 있습니다.

DB가 꼭 필요한 기능 범위는 아니라서 이번 버전에서는 GitHub Pages에 가장 잘 맞는 방식으로 구현했습니다. 필요하면 다음 버전에서 GitHub API, Supabase, 혹은 별도 백엔드로 확장할 수 있습니다.

## 개발 실행

```bash
npm install
npm run dev
```

## 빌드

```bash
npm run build
npm run preview
```

## GitHub Pages 자동 배포 설정

이 저장소에는 GitHub Actions 기반 자동 배포 워크플로가 포함되어 있습니다.

1. **Settings → Pages**
2. **Source = GitHub Actions** 선택
3. `main` 브랜치에 push 하면 자동 배포

예상 주소:

```text
https://qutechoi.github.io/0329_parking-time-budget/
```

## 기술 스택

- React
- Vite
- localStorage
- GitHub Actions
- GitHub Pages
