# 64 CHAT

6학년 4반 온라인 교실 및 채팅 사이트.

## Cloudflare 배포 전 필수 설정

이 프로젝트는 Cloudflare Worker + Durable Objects를 사용합니다.

1. Cloudflare Worker에 GitHub 저장소를 연결하고 빌드/배포 설정에서 Wrangler를 사용합니다.
2. Worker 설정에서 Durable Object 바인딩 `ROOM` (class `Room`)이 wrangler.toml 설정대로 생성되었는지 확인합니다.
3. Worker의 Secret `CLASS_CONFIG`에 아래 형태의 JSON 배열을 등록합니다. **실제 이름과 개인 코드는 공개 저장소에 넣지 마세요.**
   
   `[{"name":"학생 이름","seat":"A1","code":"길고 무작위인 개인 코드"},{"name":"남채현 선생님","seat":"TEACHER","code":"별도의 관리자 코드","teacher":true}]`

4. 개인 코드는 각자 한 명에게만 전달합니다. 코드를 공개 채팅방이나 저장소에 올리지 마세요.

## 기능

- 개인 코드 로그인 및 고정 좌석
- 접속 중인 학생의 프로필 이미지와 최근 메시지 말풍선
- 고정 이름, 본인 표시
- 채팅 기록 저장 및 이름/내용 검색
- 모바일 대응 교실 화면

프로필 이미지는 1.5MB 이하로 제한됩니다. 현재 온라인 표시는 20초 이내 요청을 기준으로 하며 화면은 3초마다 갱신됩니다.
