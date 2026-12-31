---
created: 2026-12-31
tags: [네트워크, protocol]
publish: true
---

TCP(Transmission Control Protocol, 전송 제어 규약)는 전송 계층(4계층)에서 클라이언트와 서버 사이의 연결을 맺고 끊는 [[네트워크/네트워크.md|네트워크]] 프로토콜이다. IP(Internet Protocol, 인터넷 규약)와 함께 TCP/IP로 불리며, 데이터가 웹을 건너 어떻게 이동해야 하는지 정의한다.

연결을 맺을 때와 끊을 때 주고받는 메시지는 다음과 같다.

| 구분 | 이름 | 메시지 순서 |
|---|---|---|
| 연결 수립 | 3-way handshake | `SYN` → `SYN-ACK` → `ACK` |
| 연결 종료 | 4-way handshake | `FIN` → `ACK` → `FIN` → `ACK` |

## 3-way handshake

연결을 맺을 때는 메시지를 세 번 주고받는다. 클라이언트가 `SYN`을 보내면 서버가 `SYN-ACK`로 답하고, 클라이언트가 다시 `ACK`를 보내면 연결이 성립한다.

## 4-way handshake

연결을 끊을 때는 메시지를 네 번 주고받는다. 한쪽이 `FIN`을 보내면 상대가 `ACK`로 답하고, 이어서 상대도 `FIN`을 보내면 처음 쪽이 `ACK`로 답해 연결이 종료된다.
