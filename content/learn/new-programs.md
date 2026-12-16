The "write a new program" question is usually worth the most marks in Section B. It gives you a short description, and you write the whole program in IDLE. Nearly every one follows the same shape: **input, validate, store, confirm, retrieve**.

### Plan before you type

Spend a few minutes turning the description into a list:

| Ask yourself | Example (a sports day entry program) |
| --- | --- |
| What's typed in? | student's form, event name, time in seconds |
| What rules does each input have? | form is 3 characters; event is from a list; time is a number from 5 to 600 |
| Where is it stored, and how? | `entries.txt`, one record per line: `form,event,time` |
| What does the user see after saving? | "Entry saved for 100m" |
| What's read back, and how is it shown? | every entry for one event, one per line |

Every row of that table is worth marks. Each one usually becomes a **function**.

### Build it a piece at a time

```python
def get_form():
    ...   # validation loop: exactly 3 characters

def get_event():
    ...   # validation loop: must be one of the events

def get_time():
    ...   # validation loop: a whole number from 5 to 600

def save_entry(form, event, time):
    ...   # append form,event,time to entries.txt, then confirm

def show_entries(event):
    ...   # read entries.txt and show the entries for this event

form = get_form()
event = get_event()
time = get_time()
save_entry(form, event, time)
show_entries(event)
```

Write one function, run it, test it with good and bad input, then move on to the next. A program that works for four parts earns more than one that crashes in all five.

### HCI: make it clear to use

Marks go to an interface that's **fit for purpose**. A text program in IDLE or a tkinter window can both get full marks, so pick the one you're fastest at.

- Prompts say what's allowed: `"Time in seconds (5 to 600): "`, not `"Enter: "`.
- Error messages say what was wrong and what to do.
- Confirm when something's saved.
- Show retrieved data neatly, not as raw lines with commas.

### Common mistakes

- Starting to type without a plan, then running out of time with half of each part done.
- Validating some inputs but not others. Check them all.
- Storing data but never reading it back. "Retrieve" is a separate mark.
- Opening the file with `"w"`, so only the last record survives.
