# Running club sign-up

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
    valid = False
    while valid == False:
        team = input("Team: ")
        if len(team) < 3:
            print("The team name must be at least 3 characters.")
        elif len(team) > 15:
            print("The team name can't be more than 15 characters.")
        else:
            valid = True
    return team


def get_phone():
    valid = False
    while valid == False:
        phone = input("Phone number: ")
        if len(phone) != 11:
            print("A phone number has 11 digits, like 01234567890.")
        elif not phone.isdigit():
            print("A phone number can only have digits in it.")
        else:
            valid = True
    return phone


def save_member(name, team, phone):
    with open(CLUB_FILE, "a") as members:
        members.write(name + "," + team + "," + phone + "\n")


name = get_name()
team = get_team()
phone = get_phone()
save_member(name, team, phone)
print("Saved", name, "to", CLUB_FILE)
