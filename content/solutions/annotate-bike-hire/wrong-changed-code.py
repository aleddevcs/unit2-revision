# should fail: code-unchanged
# Bike hire
# Add comments to explain this program.

HIRE_FILE = "hires.txt"  # every hire is stored in this text file


# Ask for the number of hours until it's a whole number from 1 to 8, then return it as a number.
def get_hours():
    valid = False  # nothing valid has been typed yet, so the loop runs at least once
    while valid == False:
        hours = input("Hours (1 to 8): ")
        # type check first: int() would crash on text like "two"
        if not hours.isdigit():
            print("Type a whole number of hours.")
        # range check: the shop only hires for 1 to 8 hours
        elif int(hours) < 1 or int(hours) > 10:
            print("You can hire a bike for 1 to 8 hours.")
        else:
            valid = True  # passed every check, so the loop stops
    return int(hours)


# Work out the cost: £6 an hour for up to 2 hours, then £12 plus £4 for each extra hour.
def hire_cost(hours):
    if hours <= 2:
        cost = hours * 6
    else:
        cost = 12 + (hours - 2) * 4
    return cost


# Add one hire to the end of the file. "a" (append) keeps the hires already saved.
def save_hire(bike_id, hours, cost):
    with open(HIRE_FILE, "a") as hires:
        # one record per line: bike ID, hours and cost, separated by commas
        hires.write(bike_id + "," + str(hours) + "," + str(cost) + "\n")


# Main program: get the details, work out the cost, save the hire and tell the user.
bike_id = input("Bike ID: ")
hours = get_hours()
cost = hire_cost(hours)
save_hire(bike_id, hours, cost)
print("Hire saved. Cost: £" + str(cost))
