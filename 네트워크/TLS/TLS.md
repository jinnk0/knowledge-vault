---
created: 2026-12-31
tags: [네트워크, security]
publish: true
---

TLS(Transport Layer Security)는 [[네트워크/HTTP/HTTPS.md|HTTPS]]의 암호화를 맡는 [[네트워크/네트워크.md|네트워크]] 프로토콜로, 실제 데이터를 전송하기 전에 클라이언트와 서버 사이에 안전한 연결을 만든다. 과거에는 SSL이라고 불렸다.

안전한 연결은 [[네트워크/TLS/TLS 협상.md|TLS 협상]]으로 만들어진다. 협상에서 통신에 쓸 암호를 정하고, [[네트워크/TLS/CA.md|CA]]가 서명한 인증서로 서버의 신원을 확인한다.

> 이름이 비슷한 [[네트워크/SSH.md|SSH]]는 서버 원격 접속에 쓰는 별개의 프로토콜이다.
