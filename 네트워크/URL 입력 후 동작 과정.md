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

각 단계에서 일어나는 일과, 그 단계를 맡는 개념은 다음과 같다.

| 단계 | 일어나는 일 | 개념 |
|---|---|---|
| DNS 질의 | 도메인 이름의 IP 주소를 알아낸다. | [[네트워크/DNS.md\|DNS]] |
| TCP 연결 | 3-way handshake로 연결을 맺는다. | [[네트워크/TCP.md\|TCP]] |
| TLS 협상 | HTTPS일 때 암호를 정하고 서버 신원을 확인한다. | [[네트워크/TLS.md\|TLS]] |
| HTTP 요청 | Request 메시지를 서버에 보낸다. | [[네트워크/HTTP.md\|HTTP]] |
| HTTP 응답 | `200 OK`와 페이지 데이터를 받는다. | [[네트워크/HTTP.md\|HTTP]] |
| 렌더링 | 받은 HTML, CSS, JS로 화면을 그린다. | [[네트워크/브라우저 렌더링.md\|브라우저 렌더링]] |
| 연결 종료 | 4-way handshake로 연결을 끊는다. | [[네트워크/TCP.md\|TCP]] |

## 패킷과 계층

HTTP 요청이 서버까지 가는 동안 데이터는 패킷(Packet) 형태로 쪼개져 네트워크를 건너간다. 패킷이 전달될 때 계층마다 쓰는 주소가 다르다.

| 계층 | 사용하는 것 |
|---|---|
| 애플리케이션 계층 | DNS, HTTP |
| 전송 계층(4계층) | TCP |
| 네트워크 계층(3계층) | IP 주소 |
| 데이터 링크 계층(2계층) | MAC 주소 |
