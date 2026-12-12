---
created: 2026-12-12
tags: [python, 함수형프로그래밍, 함수]
publish: true
---

`map(function, iterables)`은 반복 가능한 객체(iterable)의 각 항목에 지정된 함수를 실행하고, 그 결과를 모아 반환한다. [[Python/함수/함수형 프로그래밍/함수형 프로그래밍.md|함수형 프로그래밍]]의 도구 중 하나다. 각 항목은 함수의 인자로 전달된다.

예를 들어 이름 목록이 주어졌을 때 각 이름의 길이를 담은 리스트를 만들려면 다음과 같이 작성한다.

```python
print(list(map(len, ['Tina', 'Raj', 'Tom'])))
# [4, 3, 3] 출력
```
