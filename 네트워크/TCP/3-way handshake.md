---
created: 2026-12-31
tags: [네트워크, tcp]
publish: true
---

3-way handshake는 [[네트워크/TCP/TCP.md|TCP]] 연결을 맺을 때 클라이언트와 서버가 메시지를 세 번 주고받는 과정으로, 전송 계층(4계층)에서 이루어진다.

클라이언트가 `SYN`을 보내면 서버가 `SYN-ACK`로 답하고, 클라이언트가 다시 `ACK`를 보내면 연결이 성립한다.
