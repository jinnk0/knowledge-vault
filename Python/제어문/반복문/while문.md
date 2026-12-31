---
created: 2026-08-07
tags: [python, 제어문, 반복문]
publish: true
---

while문은 조건이 참인 동안 코드를 반복 실행하는 [[Python/제어문/반복문/반복문.md|반복문]]이다. 조건이 거짓이 되면 반복을 멈춘다.

```python
# 0, 1, 2, 3, 4 출력
count = 0
while count < 5:
    print(count)
    count += 1  # count = count + 1 과 동일하다.
```

반복 안에서 조건에 쓰이는 값(`count`)을 바꾸지 않으면 조건이 계속 참으로 남아 반복이 끝나지 않는다.
