# Running club sign-up
# get_name() is done for you. Write get_team() and get_phone() the same way:
# one validation loop each, with an if/elif chain.

CLUB_FILE = "members.txt"


def get_name():
    valid = False
    while valid == False:
        name = input("Name: ")
        if len(name) == 0:
            print("Type a name.")
        elif len(name) > 20:
            print("The name can't be more than 20 characters.")
        else:
            valid = True
    return name


def get_team():
    ...  # Team name: from 3 to 15 characters


def get_phone():
    ...  # Phone number: exactly 11 characters


def save_member(name, team, phone):
    with open(CLUB_FILE, "a") as members:
        members.write(name + "," + team + "," + phone + "\n")


name = get_name()
team = get_team()
phone = get_phone()
save_member(name, team, phone)
print("Saved", name, "to", CLUB_FILE)
