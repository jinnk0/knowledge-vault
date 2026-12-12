---
created: 2026-12-12
tags: [python, 함수형프로그래밍, 함수]
publish: true
---

`filter(func, iterable)`은 `map()`과 달리 불리언 값(참 또는 거짓)을 반환하는 함수를 받아, 반복 가능한 객체의 요소 중 함수가 참을 반환하는 항목만 걸러낸다. [[Python/함수/함수형 프로그래밍/함수형 프로그래밍.md|함수형 프로그래밍]]의 도구 중 하나다.

다음은 시험을 본 학생 10명의 점수 리스트에서, `filter`로 75점을 초과한 학생만 걸러내는 예시다.

```python
scores = [66, 90, 68, 59, 76, 60, 88, 74, 81, 65]

def is_A_student(score):
    return score > 75

over_75 = list(filter(is_A_student, scores))
print(over_75)
```
