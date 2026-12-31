---
created: 2026-12-31
tags: [네트워크, http, web]
publish: true
---

HTTP(Hypertext Transfer Protocol, 하이퍼텍스트 전송 규약)는 클라이언트와 서버가 서로 통신할 수 있도록 메시지의 언어를 정의하는 [[네트워크/네트워크.md|네트워크]] 프로토콜이다. OSI 7계층 중 애플리케이션 계층에서 동작한다.

## 요청과 응답

HTTP 통신은 요청과 응답 한 쌍으로 이루어진다.

| 메시지 | 만드는 쪽 | 내용 |
|---|---|---|
| [[네트워크/HTTP/HTTP 요청.md\|HTTP 요청]](Request) | 클라이언트 | 서버에 보내는 요청 |
| [[네트워크/HTTP/HTTP 응답.md\|HTTP 응답]](Response) | 서버 | 요청 처리 결과. 성공하면 [[네트워크/HTTP/200 OK.md\|200 OK]]와 페이지 데이터 |

## 포트

HTTP 메시지는 [[네트워크/TCP/TCP.md|TCP]]를 통해 전송되며, 방식에 따라 쓰는 포트가 다르다.

| 방식 | 포트 | 암호화 |
|---|---|---|
| HTTP | 80 | 없음 |
| [[네트워크/HTTP/HTTPS.md\|HTTPS]] | 443 | [[네트워크/TLS/TLS.md\|TLS]] |
