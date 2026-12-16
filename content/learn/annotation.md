**Annotation** means adding comments that explain what code does and why. Exam questions ask you to annotate a program you've been given, usually its routines (functions). Marks go to comments that explain the **purpose** of each part, so someone else could understand and maintain it.

### What, or why?

| Weak comment | Better comment |
| --- | --- |
| `# loop` | `# keep asking until the price is a number from 1 to 100` |
| `# open file` | `# "a" adds the order to the end, keeping earlier orders` |
| `# if statement` | `# type check first, so int() can't crash on letters` |
| `# return total` | `# give the total back to the main program to display` |

A weak comment repeats the code in words. A good one says what the code is **for**, or why it's done that way.

### What to explain

- Each **function**: what it's for, what it's given, and what it gives back. Put this just above the `def` line.
- **Validation**: which check each `if`/`elif` is (presence, length, type, range or format), and why the loop repeats.
- **Files**: the file name, the mode and why it's used, and what's in each record.
- **Searching and counting**: what's being compared and what's being counted.
- **Anything surprising**: `strip()`, `split(",")`, `str()`, `int()` and `lower()` are all worth a few words.

### An example

```python
# Ask for the number of tickets until it's a whole number from 1 to 6, then return it.
def get_tickets():
    valid = False  # no valid answer yet, so the loop runs at least once
    while valid == False:
        tickets = input("Tickets (1 to 6): ")
        # type check: isdigit() comes first so int() can't crash
        if not tickets.isdigit():
            print("Type a whole number.")
        # range check: one booking can't be more than 6 tickets
        elif int(tickets) < 1 or int(tickets) > 6:
            print("You can book 1 to 6 tickets.")
        else:
            valid = True  # passed every check, so the loop ends
    return int(tickets)
```

### Tips

- Don't change the code while you annotate. One changed line can stop it working.
- In Word, which the exam uses for Section A, you might annotate with labels or arrows. In IDLE, use `#` comments.
- Aim for one comment for each step of each routine, not one per line.
