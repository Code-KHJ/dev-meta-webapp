# Vercel + Railway + Supabase

## 구성

- Vercel: Vite가 빌드한 정적 웹앱. Three.js 렌더링은 사용자 브라우저에서 수행합니다.
- Railway (또는 Render Web Service): Node.js WebSocket 서버. 지속 연결과 방 상태를 관리합니다.
- Supabase (선택): 이메일 로그인과 본인 프로필 저장. 캐릭터 위치를 DB에 매번 저장하지 않습니다.

Vercel Functions를 WebSocket 서버로 사용하지 않습니다. Supabase Realtime Broadcast/Presence만으로도 작은 소셜 공간은 만들 수 있지만, 현재 구현의 이동·좌석 검증은 중앙 Node 서버가 담당합니다. 따라서 이 코드에는 별도 상시 실행 서버가 필요합니다.

## 1. 소스 등록

저장소 파일을 GitHub에 커밋하고 푸시합니다. `.env.local`, 서비스 역할 키, 비밀값은 커밋하지 않습니다. 이 작업에서 실제 클라우드 배포나 GitHub 푸시는 수행하지 않았습니다.

## 2. Vercel 프로젝트 생성

GitHub 저장소를 Import합니다. Framework는 Vite, Build Command는 `npm run build`, Output Directory는 `dist`입니다. 설정은 `vercel.json`에도 들어 있습니다. 첫 배포로 실제 프런트엔드 도메인을 확보한 뒤 아래 서버를 연결합니다. 서버 주소가 설정되기 전에는 실시간 연결이 되지 않는 것이 정상입니다.

## 3. Railway 서버

같은 저장소를 Railway 서비스로 연결합니다. 루트 `Dockerfile`을 사용합니다. Public Networking에서 도메인을 발급하고 대상 포트는 플랫폼이 주입한 `PORT` 또는 기본 3000을 사용합니다.

환경 변수:

```
NODE_ENV=production
ALLOWED_ORIGINS=https://YOUR-PROJECT.vercel.app,https://YOUR-CUSTOM-DOMAIN
```

`ALLOWED_ORIGINS`는 실제 도메인만 쉼표로 나열하며 끝의 `/`는 넣지 않습니다. 프리뷰 도메인을 쓸 때도 해당 정확한 Origin을 추가해야 합니다. 임의 Origin은 서버가 거절합니다. Origin 검사는 사용자 인증을 대신하지 않습니다.

Health Check 경로는 `/health`. Replica는 **1개**로 시작하세요. 현재 방 상태는 메모리에 있어 서버 재시작 시 초기화되고 사용자는 재연결합니다. 여러 Replica로 늘리려면 방 라우팅과 공유 상태 설계를 먼저 해야 합니다. 단순히 Replica만 늘리면 서로 다른 서버의 사용자들이 만나지 못합니다.

Render를 사용할 경우 Docker 기반 Web Service로 생성하고 동일한 변수와 `/health`를 사용합니다. 휴면이 있는 플랜에서는 접속 지연과 연결 종료를 고려하세요. 제공사 요금과 제한은 배포 시 확인하세요.

## 4. 프런트엔드 연결

Vercel 환경 변수에 추가하고 **Redeploy**합니다:

```
VITE_WS_URL=wss://YOUR-REALTIME-DOMAIN/ws
```

`VITE_` 값은 빌드 결과에 공개됩니다. HTTPS 웹앱에서는 반드시 `wss://`를 사용하세요. `/ws` 경로를 포함해야 합니다.

## 5. Supabase 선택 연동

1. Supabase SQL Editor에서 `supabase/migrations/001_profiles.sql`을 한 번 실행합니다.
2. Auth URL Configuration의 Site URL과 Redirect URLs에 실제 웹앱 주소를 추가합니다. 로컬 개발은 `http://localhost:3000`도 등록합니다.
3. 이메일 로그인을 활성화하고 실제 서비스에서는 발송용 SMTP와 이메일 발송 제한을 점검합니다.
4. Vercel에 `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`를 넣고 재배포합니다. 프로젝트의 공개 anon 키를 사용하며 service_role 키는 넣지 않습니다.

RLS는 본인 프로필만 조회·수정하도록 구성되어 있습니다. 키가 없으면 게스트 모드로 정상 실행됩니다. 현재 Supabase 로그인은 프로필 저장 목적이며 WebSocket 입장 인증에 연결되어 있지 않습니다. 초대 전용 교회나 어린이 공간을 공개 운영하려면 서버 JWT 검증과 멤버십 권한, 운영자 신고·제재 기능을 추가해야 합니다.

## 배포 확인

- 서버 `/health`가 200을 반환하는지 확인합니다.
- 서로 다른 브라우저로 같은 방에서 이동·채팅이 보이는지 확인합니다.
- 다른 방에서는 채팅이 전달되지 않는지 확인합니다.
- 좌석 가까이 이동하여 동시 점유가 거절되는지 확인합니다.
- 서버를 재시작했을 때 클라이언트가 재접속하는지 확인합니다.
- Supabase 로그인 링크로 복귀하고 프로필을 저장한 뒤 다른 기기에서 다시 읽히는지 확인합니다.

## 운영 범위

현재 방 정원은 30명, 서버 총 연결 상한은 180개이며 이는 설정 상한이지 부하 테스트로 입증한 수용량이 아닙니다. 채팅은 최근 150개만 브라우저에 보관하며 서버/DB에 기록하지 않습니다. 개인 채팅 숨기기는 현재 접속 ID 기준으로만 동작합니다. 음성 채팅·합주·관리자 대시보드·신고 영속화는 포함되지 않습니다.
