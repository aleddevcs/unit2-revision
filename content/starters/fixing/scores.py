# Test scores
# This program runs, but its answers are wrong: each function has one logic error.
# Find and fix them, so it works out the total, the average and the top score.


def total_of(scores):
    total = 0
    for score in scores:
        total = score
    return total


def average_of(scores):
    return total_of(scores) / 3


def top_of(scores):
    top = 0
    for score in scores:
        if score < top:
            top = score
    return top


scores = []
for count in range(4):
    scores.append(int(input("Score: ")))
print("Total:", total_of(scores))
print("Average:", average_of(scores))
print("Top score:", top_of(scores))
