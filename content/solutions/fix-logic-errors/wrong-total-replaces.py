# should fail: total-right, average-right


def total_of(scores):
    total = 0
    for score in scores:
        total = score
    return total


def average_of(scores):
    return total_of(scores) / len(scores)


def top_of(scores):
    top = 0
    for score in scores:
        if score > top:
            top = score
    return top


scores = []
for count in range(4):
    scores.append(int(input("Score: ")))
print("Total:", total_of(scores))
print("Average:", average_of(scores))
print("Top score:", top_of(scores))
