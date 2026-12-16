# should fail: best-is-number
SCORES_FILE = "scores.txt"


def save_score(name, score):
    with open(SCORES_FILE, "a") as scores:
        scores.write(name + "," + str(score) + "\n")


def best_score():
    best = ""
    with open(SCORES_FILE, "r") as scores:
        for line in scores:
            fields = line.strip().split(",")
            if fields[1] > best:
                best = fields[1]
    return best


name = input("Name: ")
score = int(input("Score: "))
save_score(name, score)
print("Saved.")
print("Best score:", best_score())
