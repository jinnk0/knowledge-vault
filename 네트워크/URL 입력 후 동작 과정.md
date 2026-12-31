---
created: 2026-12-31
tags: [네트워크, web, http]
publish: true
---

브라우저 주소창에 URL을 입력하면, 브라우저는 도메인의 IP 주소를 알아내고 서버와 연결을 맺은 뒤 페이지 데이터를 요청해 받아 화면에 그린다. 이 과정은 [[네트워크/네트워크.md|네트워크]]의 여러 프로토콜이 차례로 동작하는 흐름으로, DNS 질의 → TCP 연결 → TLS 협상(HTTPS) → HTTP 요청 → HTTP 응답 → 렌더링 → 연결 종료의 7단계로 나뉜다.

## 전체 흐름

브라우저와 DNS 서버, 웹 서버 사이에서 메시지가 오가는 순서는 다음과 같다.

```mermaid
sequenceDiagram
    participant B as 브라우저
    participant D as DNS 서버
    participant S as 웹 서버
    B->>D: ① 도메인의 IP 주소 질의
    D-->>B: IP 주소 반환
    B->>S: ② SYN
    S-->>B: SYN-ACK
    B->>S: ACK
    B->>S: ③ TLS 협상 - HTTPS일 때
    S-->>B: 인증서, 암호화 방식 합의
    B->>S: ④ HTTP Request
    S-->>B: ⑤ HTTP Response 200 OK
    Note over B: ⑥ 렌더링
    B->>S: ⑦ FIN
    S-->>B: ACK
    S->>B: FIN
    B-->>S: ACK
```

## 단계별 과정

### DNS 질의

브라우저는 요청한 도메인 이름(예: `www.google.com`)의 IP 주소를 알아내기 위해 [[네트워크/DNS.md|DNS]] 서버에 질의한다. DNS 서버가 해당 도메인의 IP 주소를 반환하면 다음 단계로 넘어간다. 이미 방문한 도메인이면 캐시에 남은 IP 주소를 써서 이 단계를 생략할 수 있다.

### TCP 연결

브라우저는 알아낸 IP 주소의 서버와 [[네트워크/TCP/TCP.md|TCP]] 연결을 맺는다. 연결은 전송 계층(4계층)에서 [[네트워크/TCP/3-way handshake.md|3-way handshake]](`SYN` → `SYN-ACK` → `ACK`)로 이루어진다.

### TLS 협상

[[네트워크/HTTP/HTTPS.md|HTTPS]]로 접속하면, 실제 데이터를 보내기 전에 [[네트워크/TLS/TLS.md|TLS]] [[네트워크/TLS/협상.md|협상]]을 거친다. 브라우저와 서버는 통신을 암호화할 암호를 정하고, 브라우저는 [[네트워크/TLS/CA.md|CA]]가 서명한 인증서로 서버의 신원을 확인한다. 이 과정이 끝나면 안전한 연결이 만들어진다.

### HTTP 요청

브라우저는 [[네트워크/HTTP/HTTP.md|HTTP]] [[네트워크/HTTP/요청.md|요청]](Request) 메시지를 만들어 서버에 보낸다. 요청은 TCP를 통해 HTTP는 80번, HTTPS는 443번 포트로 전송된다. 데이터는 패킷(Packet) 형태로 네트워크를 건너가며, 이때 네트워크 계층(3계층)에서는 [[네트워크/IP.md|IP]] 주소를, 데이터 링크 계층(2계층)에서는 MAC 주소를 사용한다.

### HTTP 응답

서버는 요청을 처리한 뒤 HTTP [[네트워크/HTTP/응답.md|응답]](Response) 메시지를 만들어 돌려준다. 요청이 성공하면 [[네트워크/HTTP/200 OK.md|200 OK]] 상태 코드와 함께 웹 페이지 데이터를 보낸다.

### 렌더링

브라우저는 응답에 담긴 HTML, CSS, JavaScript 등을 해석해 화면에 페이지를 그린다. 구문 분석, 스타일, 레이아웃, 페인트, 컴포지팅 순서로 진행되며, 자세한 과정은 [[네트워크/브라우저 렌더링/브라우저 렌더링.md|브라우저 렌더링]]에서 다룬다.

### 연결 종료

페이지를 다 주고받으면 브라우저와 서버는 [[네트워크/TCP/4-way handshake.md|4-way handshake]](`FIN` → `ACK` → `FIN` → `ACK`)를 거쳐 TCP 연결을 끊는다.

## 단계와 계층

각 단계에서 쓰는 프로토콜과 주소가 OSI 7계층 중 어디에 속하는지 정리하면 다음과 같다.

| 계층 | 사용하는 것 | 쓰이는 단계 |
|---|---|---|
| 애플리케이션 계층 | DNS, HTTP | DNS 질의, HTTP 요청·응답 |
| 전송 계층(4계층) | TCP | TCP 연결·종료 |
| 네트워크 계층(3계층) | IP 주소 | 패킷 전달 |
| 데이터 링크 계층(2계층) | MAC 주소 | 패킷 전달 |
