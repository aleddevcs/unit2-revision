# should fail: every-function
# This program hires bikes.
# It saves hires to a file.
# It works out the cost.
# It asks for the hours.
# Bike hire
# Add comments to explain this program.

HIRE_FILE = "hires.txt"


def get_hours():
    valid = False
    while valid == False:
        hours = input("Hours (1 to 8): ")
        if not hours.isdigit():
            print("Type a whole number of hours.")
        elif int(hours) < 1 or int(hours) > 8:
            print("You can hire a bike for 1 to 8 hours.")
        else:
            valid = True
    return int(hours)


def hire_cost(hours):
    if hours <= 2:
        cost = hours * 6
    else:
        cost = 12 + (hours - 2) * 4
    return cost


def save_hire(bike_id, hours, cost):
    with open(HIRE_FILE, "a") as hires:
        hires.write(bike_id + "," + str(hours) + "," + str(cost) + "\n")


bike_id = input("Bike ID: ")
hours = get_hours()
cost = hire_cost(hours)
save_hire(bike_id, hours, cost)
print("Hire saved. Cost: £" + str(cost))
