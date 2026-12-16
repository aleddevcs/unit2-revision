Section B often starts with a program that's been given to you: parts are missing, or parts are broken. The skill is reading someone else's code carefully, finding the problem, and changing only what needs changing.

### Three kinds of error

| Kind | What happens | Example |
| --- | --- | --- |
| Syntax error | Python can't read the code, so nothing runs | a missing `:` after `if`, or `prnt` instead of `print` |
| Runtime error | it starts, then crashes on a line | `int("abc")`, or dividing by 0 |
| Logic error | it runs, but gives the wrong answer | `<` instead of `>`, or dividing by the wrong number |

### Reading an error message

Read it from the **bottom up**. The last line says what went wrong, and the line above points at where:

```text
  File "program.py", line 7
    if age < 16
               ^
SyntaxError: expected ':'
```

Line 7 needs a colon. Sometimes the real mistake is on the line **before** the one Python points at, such as a missing bracket.

### Finding logic errors

Logic errors give no message, so you have to test:

1. Pick some input and work out the right answer on paper first.
2. Run the program with that input and compare.
3. Where the answers differ, follow the values through the code by hand (a trace table helps). Then look for the line where they go wrong.

Test the **boundaries**. If 16 is the cut-off, try 15, 16 and 17.

### Completing given code

- Read the whole program before changing anything. Work out what each function is for and where it's called.
- Gaps (`...`) and comments like `# BROKEN` tell you where to work. Leave the other lines alone. Exams give marks for the parts asked for, not for rewriting the rest.
- Match the style that's there: the same variable names, the same file name and the same way of splitting records.

### Window (tkinter) programs

Recent exams give the program as a window. The parts you need to know:

- `txtName.get()` reads what's typed in a box.
- `Button(window, text="Save", command=save_item)` runs `save_item()` when the button is pressed (no brackets after the name).
- `messagebox.showinfo("Title", "Message")` and `messagebox.showerror(...)` show a message box.
- `txtName.delete(0, END)` clears a box.

The routines the buttons run are ordinary functions: the same validation, files and loops as in a text program.
