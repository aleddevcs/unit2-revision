# should fail: keeps-scores
SCORES_FILE = "scores.txt"


def save_score(name, score):
    scores = open(SCORES_FILE, "w")
    scores.write(name + "," + str(score) + "\n")
    scores.close()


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
save_score(name, score)
print("Saved.")
print("Best score:", best_score())
