# should fail: shows-best
SCORES_FILE = "scores.txt"


def save_score(name, score):
    with open(SCORES_FILE, "a") as scores:
        scores.write(name + "," + str(score) + "\n")


def best_score():
    best = 0
    with open(SCORES_FILE, "r") as scores:
        for line in scores:
            fields = line.strip().split(",")
            if int(fields[1]) > best:
                best = int(fields[1])
    return best


name = input("Name: ")
score = int(input("Score: "))
best = best_score()
save_score(name, score)
print("Saved.")
print("Best score:", best)
