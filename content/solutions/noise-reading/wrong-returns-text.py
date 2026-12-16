# should fail: accepts, accepts-stop
# Noise levels, part 2: get_reading()
# Write get_reading() so it keeps asking until the reading is valid.
# The line at the bottom is done for you, so you can try it.


def get_reading():
    valid = False
    while valid == False:
        text = input("Reading (0 to 140, or -1 to stop): ")
        if text == "-1":
            valid = True
        elif not text.isdigit():
            print("Type a whole number from 0 to 140, or -1 to stop.")
        elif int(text) > 140:
            print("The highest reading is 140.")
        else:
            valid = True
    return text


print("You typed", get_reading())
