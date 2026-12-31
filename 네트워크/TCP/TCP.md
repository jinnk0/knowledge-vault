---
created: 2026-12-31
tags: [네트워크, protocol]
publish: true
---

TCP(Transmission Control Protocol, 전송 제어 규약)는 전송 계층(4계층)에서 클라이언트와 서버 사이의 연결을 맺고 끊는 [[네트워크/네트워크.md|네트워크]] 프로토콜이다. [[네트워크/IP.md|IP]]와 함께 TCP/IP로 불리며, TCP/IP는 데이터가 웹을 건너 어떻게 이동해야 하는지 정의하는 통신 규약이다.

연결을 맺을 때와 끊을 때 주고받는 메시지는 다음과 같다.

| 과정 | 쓰임 | 메시지 순서 |
|---|---|---|
| [[네트워크/TCP/3-way handshake.md\|3-way handshake]] | 연결 수립 | `SYN` → `SYN-ACK` → `ACK` |
| [[네트워크/TCP/4-way handshake.md\|4-way handshake]] | 연결 종료 | `FIN` → `ACK` → `FIN` → `ACK` |
