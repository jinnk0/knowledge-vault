---
created: 2026-12-31
tags: [네트워크, tcp]
publish: true
---

4-way handshake는 [[네트워크/TCP/TCP.md|TCP]] 연결을 끊을 때 클라이언트와 서버가 메시지를 네 번 주고받는 과정이다.

한쪽이 `FIN`을 보내면 상대가 `ACK`로 답하고, 이어서 상대도 `FIN`을 보내면 처음 쪽이 `ACK`로 답해 연결이 종료된다.
