# should fail: keeps-old-results
def save_result(name, score):
    with open("results.txt", "w") as results_file:
        results_file.write(name + "," + str(score) + "\n")

player = input("Player: ")
points = int(input("Score: "))
save_result(player, points)
print("Result saved.")
