**Validation** checks that input is sensible before your program uses it. If it isn't, the program says what's wrong and asks again. Almost every Section B question has validation in it.

### The kinds of check

| Check | What it makes sure | Example |
| --- | --- | --- |
| Presence | something was typed | the name isn't blank |
| Length | it has the right number of characters | a postcode is 6 to 8 characters |
| Type | it's the right kind of data | the age is a whole number |
| Range | a number is between two limits | the age is from 11 to 18 |
| Format | it follows a pattern | a code is a letter then 3 digits |

Learn the names. Exam questions often say "use a length check" or ask you to name the check you used.

### The pattern we use

One loop per input. Before the loop, `valid = False`. Inside, an `if`/`elif` chain checks each rule in turn, with its own message. The final `else` sets `valid = True`, which ends the loop.

```python
def get_shoe_size():
    valid = False
    while valid == False:
        size = input("Shoe size (1 to 15): ")
        if size == "":
            print("Type your shoe size.")
        elif not size.isdigit():
            print("Type a whole number, like 7.")
        elif int(size) < 1 or int(size) > 15:
            print("Shoe sizes go from 1 to 15.")
        else:
            valid = True
    return int(size)
```

Read it as a list of questions, asked in order. Is it blank? Is it a number? Is it in range? The first "yes" shows its message, and the loop goes round again. Only an answer that passes every check reaches the `else`.

**The order matters.** `int(size)` would crash on `"seven"`, so the type check (`isdigit()`) comes **before** the range check. Because of `elif`, the range check only runs once the type check has passed.

In pseudocode, the same idea looks like this:

```text
01 set valid = false
02 repeat
03     output "Shoe size (1 to 15): "
04     input size
05     if size is not a whole number then
06         output "Type a whole number"
07     else if size < 1 or size > 15 then
08         output "Shoe sizes go from 1 to 15"
09     else
10         set valid = true
11     end if
12 until valid = true
```

### Useful tools

- `len(text)` gives the number of characters, for length checks.
- `text.isdigit()` is True if every character is a digit, for type checks on whole numbers. It's False for `""`, `"-3"` and `"2.5"`.
- `text[0]` is the first character and `text[1:]` is everything after it, for format checks.
- `"ABC"` with `in`: `letter in "ABC"` checks a letter is one of A, B or C. Careful: `"" in "ABC"` is True, so check for blank first.

### Common mistakes

- Using `while True:` with `break`. It works, but it isn't the structure the course teaches, and it hides where the loop ends.
- Converting with `int()` before checking it's a number, so bad input crashes the program.
- Getting the boundaries wrong. "From 1 to 15" means 1 and 15 are allowed, so reject `< 1` and `> 15`.
- One message for every mistake. Say what's wrong and what's allowed.
- Converting a phone number to `int`, which loses the leading 0. Keep codes and phone numbers as text.
