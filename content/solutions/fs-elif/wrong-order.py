# should fail: merit, merit-top
score = int(input("Score out of 100: "))
if score >= 70:
    print("Distinction")
elif score >= 40:
    print("Pass")
elif score >= 50:
    print("Merit")
else:
    print("Fail")
