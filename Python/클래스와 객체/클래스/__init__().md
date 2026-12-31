---
created: 2026-08-07
tags: [python, 클래스와객체, 클래스, oop]
publish: true
---

`__init__()`은 [[Python/클래스와 객체/클래스/클래스.md|클래스]]가 인스턴스화될 때 항상 실행되는 내장 함수로, 객체의 속성에 초기값을 할당하거나 객체 생성 시 필요한 작업을 수행할 때 쓴다.

```python
class Student:
    def __init__(self, name, branch):
        self.name = name
        self.branch = branch

obj = Student("Robin", "CSE")
print(obj.name)    # Robin
print(obj.branch)  # CSE
```

`Student("Robin", "CSE")`로 객체를 만들면 `__init__()`이 실행되어, 전달한 값이 [[Python/클래스와 객체/클래스/self.md|self]]를 통해 객체의 속성으로 저장된다.
