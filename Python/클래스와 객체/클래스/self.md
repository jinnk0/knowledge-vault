---
created: 2026-12-31
tags: [python, 클래스와객체, 클래스, oop]
publish: true
---

`self`는 [[Python/클래스와 객체/클래스/클래스.md|클래스]]의 현재 인스턴스를 참조하는 매개변수로, 클래스에 속한 변수에 접근할 때 쓴다. 클래스 안에 정의하는 메서드는 `self`를 첫 매개변수로 받는다.

```python
class my_class:
    my_var = "InterviewBit"

    def my_function(self):
        # self로 이 인스턴스의 my_var에 접근한다
        print("Welcome to " + self.my_var)
```
